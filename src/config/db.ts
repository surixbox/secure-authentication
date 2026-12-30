import mongoose from 'mongoose';
import { env } from './env.js';

const connectDB = async (): Promise<typeof mongoose> => {
  try {
    const conn = await mongoose.connect(env.DB_URI);
    console.log(
      `MongoDB connected: ${conn.connection.host}/${conn.connection.name}`
    );
    return conn;
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`MongoDB connection error: ${message}`);
    throw error;
  }
};

export default connectDB;
