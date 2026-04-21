import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { connectDatabase } from './services/db.js';
import itemRouter from './routes/items.js';
import userRouter from './routes/users.js';
import exchangeRouter from './routes/exchanges.js';
import { seedDatabase } from './utils/seed.js';

export const app = express();

app.use(helmet());
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

app.use('/api/items', itemRouter);
app.use('/api/users', userRouter);
app.use('/api/exchanges', exchangeRouter);

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

connectDatabase()
  .then(async () => {
    await seedDatabase();
  })
  .catch((error) => {
    console.error('Database connection failed:', error);
    process.exit(1);
  });
