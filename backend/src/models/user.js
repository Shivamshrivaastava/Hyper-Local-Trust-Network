import mongoose from 'mongoose';

const reputationSchema = new mongoose.Schema({
  score: { type: Number, default: 0 },
  completedExchanges: { type: Number, default: 0 },
  verifiedLender: { type: Boolean, default: false }
});

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true },
    displayName: { type: String, required: true },
    photoUrl: { type: String },
    reputation: { type: reputationSchema, default: () => ({}) },
    publicKey: { type: String, required: true },
    role: { type: String, enum: ['borrower', 'lender'], default: 'borrower' }
  },
  { timestamps: true }
);

export default mongoose.models.User || mongoose.model('User', userSchema);
