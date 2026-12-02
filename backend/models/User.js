const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

const savedAnswerSchema = new mongoose.Schema({
  questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question' },
  answerText: String,
  grade: { type: Number, min: 0, max: 100 },
  rating: { type: Number, min: 1, max: 5 },
  savedAt: { type: Date, default: Date.now }
});

const userSchema = new mongoose.Schema({
  id: { type: String, default: uuidv4 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6 },
  // Existing accounts store their bcrypt hash under passwordHash.
  passwordHash: { type: String, select: false },
  name: { type: String, required: true, trim: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  tier: { type: String, enum: ['free', 'members', 'pro'], default: 'free' },
  tierExpiry: { type: Date },
  bonusQuestions: { type: Number, default: 0 },
  stripeCustomerId: { type: String },
  paypalCaptureIds: { type: [String], default: [] },
  paypalSubscriptionId: { type: String },
  resetPasswordToken: { type: String },
  resetPasswordExpire: { type: Date },
  createdAt: { type: Date, default: Date.now },
  savedAnswers: [savedAnswerSchema],
  averageGrade: { type: Number, default: 0 },
  averageRating: { type: Number, default: 0 }
});

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  const hash = this.password || this.passwordHash;
  if (typeof candidatePassword !== 'string' || typeof hash !== 'string') return false;
  return bcrypt.compare(candidatePassword, hash);
};

module.exports = mongoose.model('User', userSchema);
