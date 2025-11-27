import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const testConnection = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/part_time_job_portal', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('MongoDB Connection Test:');
    console.log(`Connected to MongoDB at: ${conn.connection.host}`);
    console.log(`Database name: ${conn.connection.name}`);
    console.log('Connection successful!');

    // Test creating a collection
    await conn.connection.db.createCollection('test_collection');
    console.log('Successfully created test collection');

    // Clean up
    await conn.connection.db.dropCollection('test_collection');
    console.log('Test collection cleaned up');

    await mongoose.connection.close();
    console.log('Connection closed successfully');
  } catch (error) {
    console.error('MongoDB Connection Error:', error);
  }
};

testConnection(); 