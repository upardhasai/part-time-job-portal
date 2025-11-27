import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const testDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/part_time_job_portal';
    console.log('Attempting to connect to MongoDB at:', mongoURI);

    const conn = await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000,
    });

    console.log('MongoDB Connection Test:');
    console.log('Connected:', conn.connection.readyState === 1);
    console.log('Host:', conn.connection.host);
    console.log('Database:', conn.connection.name);
    
    // Test creating a document
    const TestModel = mongoose.model('Test', new mongoose.Schema({ name: String }));
    const testDoc = new TestModel({ name: 'test' });
    await testDoc.save();
    console.log('Successfully created test document');
    
    // Clean up
    await TestModel.deleteMany({});
    console.log('Cleaned up test documents');
    
    await mongoose.connection.close();
    console.log('Connection closed successfully');
  } catch (error) {
    console.error('Database connection error:', error);
  }
};

testDB(); 