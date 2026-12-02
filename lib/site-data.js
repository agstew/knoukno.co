export const navItems = [
  { label: 'Home', href: '#home' },
  { label: 'Login', href: '/login' },
  { label: 'Register', href: '/register' },
  { label: 'Price', href: '#price' },
]

export const businessCards = [
  'Business setup',
  'Money strategy',
  'Leadership',
  'Risk control',
  'Cash flow',
  'Growth planning',
]

export const pricePlans = [
  {
    name: 'Free',
    price: '$0',
    questions: '5 Questions',
    period: '3 Days',
    discount: '3-day trial',
    features: ['5 examples', '5 answers', 'Save and print'],
    highlight: false,
  },
  {
    name: 'Member',
    price: '$39.00',
    questions: '50 Questions',
    period: 'Monthly',
    discount: '50 questions per subscription',
    features: ['50 examples and answers', '50 grades, ratings and averages', 'Save to MongoDB and print'],
    highlight: true,
  },
  {
    name: 'Member-Bonus',
    price: '$199.00',
    setupFee: '$0.00',
    firstPayment: '$199.00',
    questions: '150 Questions',
    period: 'Monthly',
    discount: '150 questions per subscription; no setup fee',
    features: ['150 examples and answers', '150 grades, ratings and averages', 'Save to MongoDB and print'],
    highlight: false,
  },
  {
    name: 'Pro',
    price: '$75.99',
    setupFee: '$0.00',
    firstPayment: '$75.99',
    questions: '75 Questions',
    period: 'Monthly',
    discount: '75 questions per subscription; no setup fee',
    features: ['75 examples and answers', '75 grades, ratings and averages', 'Save to MongoDB and print'],
    highlight: false,
  },
  {
    name: 'Pro-Bonus',
    price: '$299.00',
    setupFee: '$0.00',
    firstPayment: '$299.00',
    questions: '175 Questions',
    period: 'Monthly',
    discount: '175 questions per subscription; no setup fee',
    features: ['175 examples and answers', '175 grades, ratings and averages', 'Save to MongoDB and print'],
    highlight: false,
  },
]

export const aiQuestions = [
  'How do I validate a business idea before I spend my money?',
  'What is the first step toward creating a cash-flow-safe business model?',
  'How can I price my offer so I make profit without losing customers?',
  'Which legal steps should I take before I launch a business in my city?',
  'How do I build a simple management system for my daily operations?',
  'What is the best way to separate personal and business money?',
  'How do I decide whether my business should focus on service, product, or both?',
  'What signs tell me my business is growing in a healthy way?',
  'How can I improve customer retention without lowering quality?',
  'What systems help me manage time, sales, and admin more effectively?',
  'How do I measure whether my business is profitable each month?',
  'What is the smartest way to create a reserve for slow months?',
  'How do I recruit the right people without growing too fast?',
  'What keeps a new business from failing during the first year?',
  'How do I choose the right structure for my company and tax obligations?',
  'How do I create a customer journey that increases repeat buying?',
  'What should I track to know if my marketing is actually producing sales?',
  'How can I reduce business risk while still making bold moves?',
  'How do I choose which business problem to solve first?',
  'What does a realistic first 90-day business plan look like?',
]

export const aiExamples = [
  'Example: before renting a kitchen, how could a food seller test whether local customers will buy the proposed menu?',
  'Example: a freelancer expects customers to pay after projects are finished. What should they examine first to cover expenses while waiting for payment?',
  'Example: a bakery knows its ingredient costs and competitor prices. How could it set a price that covers costs and still appeals to customers?',
  'Example: before opening a salon, which local registrations, permits, and professional advice should the owner investigate?',
  'Example: a cleaning company receives bookings by phone and email. How could the owner organize scheduling, supplies, and follow-up each day?',
  'Example: a retailer pays some store expenses from a personal account. How could the owner make business transactions easier to track separately?',
  'Example: a designer can sell products, offer services, or do both. What customer demand, costs, and capabilities should guide the choice?',
  'Example: a shop has rising sales, but also rising refunds and expenses. Which signs would show whether its growth is healthy?',
  'Example: a service company wants more repeat customers without rushing its work. What could it learn from customer feedback and follow-up?',
  'Example: a consultant spends the day switching between sales calls, client work, and invoices. What systems could make that work more manageable?',
  'Example: a café records sales and expenses every month. How could its owner use those records to assess profit, including overlooked costs?',
  'Example: a seasonal landscaping business earns less in winter. How could the owner estimate and build a reserve for slower months?',
  'Example: a growing shop needs help but cannot predict demand. How could the owner decide whom to hire and when?',
  'Example: a new business faces uncertain sales, fixed rent, and supplier delays. Which risks should the owner monitor during its first year?',
  'Example: two people plan to start a company together. What questions about liability and taxes should they take to qualified advisers before choosing a structure?',
  'Example: a customer buys a product online and later needs help. How could the business improve each step so that customer may return?',
  'Example: a business advertises online and at local events. What information could connect each marketing effort to actual sales?',
  'Example: a retailer wants to enter a new market without risking all its cash. How could the owner test the opportunity and limit possible losses?',
  'Example: a company has late deliveries, weak sales, and staff turnover. What evidence could help its owner decide which problem to address first?',
  'Example: a new business owner has limited time and money. What milestones and measurements could make the first 90 days realistic?',
]

export const clientAnswers = [
  'I will test demand, set a basic plan, and keep spending low until the idea proves itself.',
  'I need to create a simple cash flow system and protect my personal money from business costs.',
  'I want a pricing model that covers my time, margin, and risk before I add more work.',
  'I will review local business requirements, licenses, accounting rules, and contracts before starting.',
  'I need regular weekly planning so I can manage sales, operations, and customer service without stress.',
  'I should create a clear system for tracking each invoice, payment, and expense in real time.',
  'I need to understand what the customer wants and what my business can deliver reliably each month.',
  'I want to grow only after sales, retention, and operations indicate the business can handle more demand.',
  'I need a simple scorecard to watch revenue, referrals, costs, and customer satisfaction together.',
  'I will build reserve funds and review monthly numbers before making large business choices.',
]

export const gradeList = [
  { label: 'Business idea', value: 92 },
  { label: 'Cash flow', value: 88 },
  { label: 'Management', value: 95 },
  { label: 'Pricing', value: 90 },
  { label: 'Risk', value: 86 },
]

export const ratedList = [
  { label: 'Clarity', value: 4.8 },
  { label: 'Usefulness', value: 4.9 },
  { label: 'Action steps', value: 4.7 },
  { label: 'Business value', value: 5.0 },
]

export const adminSummary = {
  title: 'AI generated business questions',
  description:
    'Each question is unique and focused on how to start, manage, and grow a business with strong money, leadership, and legal habits.',
}

export const adminEmails = ['admin@knoukno.co', 'hello@knoukno.co', 'support@knoukno.co']

export const galleryImages = [
  'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1559136555-9303baea8ebd?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1516321165247-4aa89a48be28?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1556157382-97eda2d62296?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1522204523234-8729aa6e3d5f?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80',
]
