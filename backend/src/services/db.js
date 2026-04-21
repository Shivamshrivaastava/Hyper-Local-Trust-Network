import mongoose from 'mongoose';

export async function connectDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI must be defined');
  }

  await mongoose.connect(uri, {
    dbName: 'hyperlocal',
  });

  console.log('Connected to MongoDB');
}
