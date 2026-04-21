import { Router } from 'express';
import Exchange from '../models/exchange.js';
import Item from '../models/item.js';
import User from '../models/user.js';
import { signPayload } from '../utils/crypto.js';

const router = Router();

router.post('/', async (req, res) => {
  const { itemId, borrowerId, requestMessage } = req.body;
  const item = await Item.findById(itemId);
  if (!item || !item.isAvailable) {
    return res.status(404).json({ error: 'Item unavailable' });
  }

  const borrower = await User.findById(borrowerId);
  const lender = await User.findById(item.ownerId);
  if (!borrower || !lender) {
    return res.status(404).json({ error: 'Participants not found' });
  }

  const verificationPayload = `${itemId}:${borrowerId}:${Date.now()}`;
  const exchange = await Exchange.create({
    itemId,
    borrowerId,
    lenderId: lender._id,
    requestMessage,
    verification: {
      signature: signPayload(verificationPayload),
      signedAt: new Date()
    }
  });

  return res.status(201).json(exchange);
});

router.patch('/:id/complete', async (req, res) => {
  const exchange = await Exchange.findById(req.params.id);
  if (!exchange) {
    return res.status(404).json({ error: 'Exchange not found' });
  }

  if (exchange.status === 'completed') {
    return res.status(400).json({ error: 'Already completed' });
  }

  exchange.status = 'completed';
  exchange.completedAt = new Date();
  await exchange.save();

  await Promise.all([
    User.findByIdAndUpdate(exchange.borrowerId, {
      $inc: { 'reputation.score': 5, 'reputation.completedExchanges': 1 }
    }),
    User.findByIdAndUpdate(exchange.lenderId, {
      $inc: { 'reputation.score': 5, 'reputation.completedExchanges': 1 }
    }),
    Item.findByIdAndUpdate(exchange.itemId, { isAvailable: false })
  ]);

  return res.json({ success: true, exchange });
});

router.get('/', async (req, res) => {
  const exchanges = await Exchange.find().populate('itemId borrowerId lenderId').limit(80).lean();
  res.json(exchanges);
});

export default router;
