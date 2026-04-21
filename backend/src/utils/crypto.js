import crypto from 'crypto';

const secret = process.env.APP_SECRET || 'hyperlocal-secret';

export function signPayload(payload) {
  return crypto.createHmac('sha256', secret).update(payload).digest('hex');
}

export function verifySignature(payload, signature) {
  const expected = signPayload(payload);
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}
