import mongoose from 'mongoose';

const inventorySchema = new mongoose.Schema(
  {
    type: { type: String, required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    quantity: { type: Number, default: 1 },
    tags: { type: [String], default: [] },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} }
  },
  { _id: false }
);

const itemSchema = new mongoose.Schema(
  {
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    ownerName: { type: String, required: true },
    ownerPhoto: { type: String },
    isAvailable: { type: Boolean, default: true },
    verified: { type: Boolean, default: false },
    availabilitySignature: { type: String },
    lastVerifiedAt: { type: Date, default: Date.now },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true }
    },
    radiusMeters: { type: Number, default: 1500 },
    inventory: { type: inventorySchema, required: true },
    expiresAt: { type: Date },
    category: { type: String, index: true },
    visibility: { type: String, enum: ['public', 'neighbourhood', 'private'], default: 'neighbourhood' }
  },
  { timestamps: true }
);

itemSchema.index({ location: '2dsphere' });

export default mongoose.models.Item || mongoose.model('Item', itemSchema);
