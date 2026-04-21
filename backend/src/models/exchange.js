import mongoose from 'mongoose';

const exchangeSchema = new mongoose.Schema(
  {
    itemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
    borrowerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    lenderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: ['requested', 'accepted', 'completed', 'cancelled'], default: 'requested' },
    requestedAt: { type: Date, default: Date.now },
    acceptedAt: { type: Date },
    completedAt: { type: Date },
    requestMessage: { type: String, default: '' },
    verification: {
      signature: { type: String },
      signedAt: { type: Date }
    }
  },
  { timestamps: true }
);

export default mongoose.models.Exchange || mongoose.model('Exchange', exchangeSchema);
