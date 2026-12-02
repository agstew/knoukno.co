const express = require('express');
const router = express.Router();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const PRICES = [
  { id: 'members', name: 'Members', price: 3900, display: '$39.00', original: '$49.00', discount: '20% off', questions: 50 },
  { id: 'pro', name: 'Pro', price: 43600, display: '$436.00', original: '$675.00', discount: '35% off', questions: 75 },
  { id: 'bonus', name: 'Bonus Questions', price: 10000, display: '$100.00', original: null, discount: null, questions: 100 }
];

const PAYPAL_SUBSCRIPTION_PLANS = {
  'P-6PX161645D443102SNMELMCI': { tier: 'members', bonusQuestions: 100, name: 'Member Bonus' },
  'P-5DJ67472415165012NMELMCI': { tier: 'pro', bonusQuestions: 100, name: 'Pro Bonus' },
  'P-6DA35285H0821043LNMELMCI': { tier: 'pro', bonusQuestions: 0, name: 'Pro' },
  'P-7CN14756J9133010PNMELMCA': { tier: 'members', bonusQuestions: 0, name: 'Member' }
};

const PAYPAL_API_BASE = process.env.PAYPAL_ENVIRONMENT === 'sandbox'
  ? 'https://api-m.sandbox.paypal.com'
  : 'https://api-m.paypal.com';

let paypalTokenCache = null;

async function getPayPalAccessToken() {
  if (!process.env.PAYPAL_CLIENT_ID || !process.env.PAYPAL_CLIENT_SECRET) {
    throw new Error('PayPal is not configured.');
  }
  if (paypalTokenCache && paypalTokenCache.expiresAt > Date.now() + 60_000) {
    return paypalTokenCache.token;
  }

  const credentials = Buffer.from(
    `${process.env.PAYPAL_CLIENT_ID}:${process.env.PAYPAL_CLIENT_SECRET}`
  ).toString('base64');
  const response = await fetch(`${PAYPAL_API_BASE}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${credentials}`,
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: 'grant_type=client_credentials'
  });
  const data = await response.json();
  if (!response.ok) throw new Error('PayPal authentication failed.');

  paypalTokenCache = {
    token: data.access_token,
    expiresAt: Date.now() + (data.expires_in * 1000)
  };
  return data.access_token;
}

async function paypalRequest(path, options = {}) {
  const token = await getPayPalAccessToken();
  const response = await fetch(`${PAYPAL_API_BASE}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });
  const data = await response.json();
  if (!response.ok) {
    const error = new Error('PayPal request failed.');
    error.status = response.status;
    error.paypal = data;
    throw error;
  }
  return data;
}

// GET /api/payment/prices
router.get('/prices', (req, res) => {
  res.json(PRICES.map((price) => ({
    ...price,
    checkoutAvailable: Boolean(
      (process.env.PAYPAL_CLIENT_ID && process.env.PAYPAL_CLIENT_SECRET) ||
      process.env.STRIPE_SECRET_KEY
    )
  })));
});

// GET /api/payment/paypal-config
router.get('/paypal-config', (req, res) => {
  if (!process.env.PAYPAL_CLIENT_ID) {
    return res.status(503).json({ message: 'PayPal checkout is not configured.' });
  }
  res.json({
    clientId: process.env.PAYPAL_CLIENT_ID,
    environment: process.env.PAYPAL_ENVIRONMENT === 'sandbox' ? 'sandbox' : 'live',
    currency: 'USD',
    subscriptionPlans: PAYPAL_SUBSCRIPTION_PLANS
  });
});

// POST /api/payment/paypal/subscriptions
router.post('/paypal/subscriptions', protect, async (req, res) => {
  if (!process.env.PAYPAL_CLIENT_ID || !process.env.PAYPAL_CLIENT_SECRET) {
    return res.status(503).json({ message: 'PayPal checkout is not configured.' });
  }
  try {
    const { planId } = req.body;
    if (!Object.prototype.hasOwnProperty.call(PAYPAL_SUBSCRIPTION_PLANS, planId)) {
      return res.status(400).json({ message: 'Invalid PayPal subscription plan.' });
    }
    const clientUrl = process.env.CLIENT_URL ||
      (process.env.NODE_ENV === 'production' ? 'https://www.knoukno.co' : 'http://localhost:3000');
    const subscription = await paypalRequest('/v1/billing/subscriptions', {
      method: 'POST',
      body: JSON.stringify({
        plan_id: planId,
        custom_id: req.user.id.toString(),
        application_context: {
          brand_name: 'Kno U Kno',
          user_action: 'SUBSCRIBE_NOW',
          return_url: `${clientUrl}/dashboard?payment=success`,
          cancel_url: `${clientUrl}/price?payment=cancelled`
        }
      })
    });
    res.json({ id: subscription.id });
  } catch (err) {
    console.error('PayPal create subscription error:', err.message);
    res.status(500).json({ message: 'Could not create PayPal subscription.' });
  }
});

// POST /api/payment/paypal/subscriptions/:subscriptionId/activate
router.post('/paypal/subscriptions/:subscriptionId/activate', protect, async (req, res) => {
  if (!process.env.PAYPAL_CLIENT_ID || !process.env.PAYPAL_CLIENT_SECRET) {
    return res.status(503).json({ message: 'PayPal checkout is not configured.' });
  }
  try {
    const subscription = await paypalRequest(
      `/v1/billing/subscriptions/${encodeURIComponent(req.params.subscriptionId)}`,
      { method: 'GET' }
    );
    if (subscription.status !== 'ACTIVE') {
      return res.status(402).json({ message: 'Subscription is not active.' });
    }
    if (subscription.custom_id !== req.user.id.toString()) {
      return res.status(403).json({ message: 'Subscription does not belong to this account.' });
    }
    const plan = PAYPAL_SUBSCRIPTION_PLANS[subscription.plan_id];
    if (!plan) {
      return res.status(400).json({ message: 'Subscription plan is not recognized.' });
    }

    await User.findByIdAndUpdate(req.user.id, {
      $set: {
        tier: plan.tier,
        tierExpiry: null,
        paypalSubscriptionId: subscription.id
      },
      ...(plan.bonusQuestions
        ? { $inc: { bonusQuestions: plan.bonusQuestions } }
        : {})
    });
    res.json({
      status: 'ACTIVE',
      subscriptionId: subscription.id,
      tier: plan.tier,
      plan: plan.name
    });
  } catch (err) {
    console.error('PayPal subscription activation error:', err.message);
    res.status(500).json({ message: 'Could not activate PayPal subscription.' });
  }
});

// POST /api/payment/paypal/orders
router.post('/paypal/orders', protect, async (req, res) => {
  if (!process.env.PAYPAL_CLIENT_ID || !process.env.PAYPAL_CLIENT_SECRET) {
    return res.status(503).json({ message: 'PayPal checkout is not configured.' });
  }
  try {
    const { tier } = req.body;
    const priceInfo = PRICES.find(p => p.id === tier);
    if (!priceInfo || tier === 'bonus') {
      return res.status(400).json({ message: 'Invalid tier' });
    }

    const clientUrl = process.env.CLIENT_URL ||
      (process.env.NODE_ENV === 'production' ? 'https://www.knoukno.co' : 'http://localhost:3000');
    const order = await paypalRequest('/v2/checkout/orders', {
      method: 'POST',
      body: JSON.stringify({
        intent: 'CAPTURE',
        purchase_units: [{
          reference_id: tier,
          description: `Kno U Kno - ${priceInfo.name} Plan`,
          custom_id: req.user.id.toString(),
          invoice_id: `knoukno-${tier}-${req.user.id}-${Date.now()}`,
          amount: {
            currency_code: 'USD',
            value: (priceInfo.price / 100).toFixed(2)
          }
        }],
        application_context: {
          brand_name: 'Kno U Kno',
          landing_page: 'LOGIN',
          user_action: 'PAY_NOW',
          return_url: `${clientUrl}/dashboard?payment=success`,
          cancel_url: `${clientUrl}/price?payment=cancelled`
        }
      })
    });
    res.json({ id: order.id });
  } catch (err) {
    console.error('PayPal create order error:', err.message);
    res.status(500).json({ message: 'Could not create PayPal order.' });
  }
});

// POST /api/payment/paypal/orders/:orderId/capture
router.post('/paypal/orders/:orderId/capture', protect, async (req, res) => {
  if (!process.env.PAYPAL_CLIENT_ID || !process.env.PAYPAL_CLIENT_SECRET) {
    return res.status(503).json({ message: 'PayPal checkout is not configured.' });
  }
  try {
    let order = await paypalRequest(`/v2/checkout/orders/${encodeURIComponent(req.params.orderId)}`, {
      method: 'GET'
    });
    if (order.status === 'APPROVED') {
      order = await paypalRequest(`/v2/checkout/orders/${encodeURIComponent(req.params.orderId)}/capture`, {
        method: 'POST'
      });
    }
    if (order.status !== 'COMPLETED') {
      return res.status(402).json({ message: 'Payment has not completed.' });
    }

    const purchaseUnit = order.purchase_units?.[0];
    const capture = purchaseUnit?.payments?.captures?.[0];
    if (!capture || capture.status !== 'COMPLETED') {
      return res.status(402).json({ message: 'Payment capture was not completed.' });
    }
    if (purchaseUnit.custom_id !== req.user.id.toString()) {
      return res.status(403).json({ message: 'Payment does not belong to this account.' });
    }

    const tier = purchaseUnit.reference_id;
    const priceInfo = PRICES.find(p => p.id === tier);
    if (!priceInfo || tier === 'bonus') {
      return res.status(400).json({ message: 'Invalid payment tier.' });
    }
    const paidAmount = capture.amount?.value;
    if (capture.amount?.currency_code !== 'USD' ||
        Number(paidAmount) !== priceInfo.price / 100) {
      return res.status(400).json({ message: 'Payment amount did not match the selected plan.' });
    }

    await User.findByIdAndUpdate(req.user.id, {
      $set: { tier, tierExpiry: null },
      $addToSet: { paypalCaptureIds: capture.id }
    });
    res.json({
      status: 'COMPLETED',
      captureId: capture.id,
      tier
    });
  } catch (err) {
    console.error('PayPal capture error:', err.message);
    if (err.status === 422) return res.status(409).json({ message: 'This PayPal order could not be captured.' });
    res.status(500).json({ message: 'Could not capture PayPal payment.' });
  }
});

// POST /api/payment/create-checkout-session
router.post('/create-checkout-session', protect, async (req, res) => {
  if (!process.env.STRIPE_SECRET_KEY) return res.status(503).json({ message: 'Checkout is not configured yet.' });
  try {
    const { tier } = req.body;
    const priceInfo = PRICES.find(p => p.id === tier);
    if (!priceInfo) return res.status(400).json({ message: 'Invalid tier' });

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{
        price_data: {
          currency: 'usd',
          product_data: { name: `Kno U Kno - ${priceInfo.name} Plan` },
          unit_amount: priceInfo.price
        },
        quantity: 1
      }],
      mode: 'payment',
      success_url: `${process.env.CLIENT_URL || (process.env.NODE_ENV === 'production' ? 'https://www.knoukno.co' : 'http://localhost:3000')}/dashboard?payment=success`,
      cancel_url: `${process.env.CLIENT_URL || (process.env.NODE_ENV === 'production' ? 'https://www.knoukno.co' : 'http://localhost:3000')}/price?payment=cancelled`,
      metadata: { userId: req.user.id.toString(), tier }
    });

    res.json({ url: session.url });
  } catch (err) {
    console.error('Stripe error:', err);
    res.status(500).json({ message: 'Payment error: ' + err.message });
  }
});

// POST /api/payment/webhook
router.post('/webhook', async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET || 'whsec_placeholder');
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const { userId, tier } = session.metadata;
    try {
      if (tier === 'bonus') {
        await User.findByIdAndUpdate(userId, { $inc: { bonusQuestions: 100 } });
      } else {
        await User.findByIdAndUpdate(userId, { tier, tierExpiry: null });
      }
    } catch (err) {
      console.error('Webhook DB error:', err);
    }
  }

  res.json({ received: true });
});

module.exports = router;
