import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    console.log('Starting MongoDB connection...');
    
    // MongoDB connection options
    const options = {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000,
      autoIndex: true,
      maxPoolSize: 10,
      socketTimeoutMS: 45000,
      family: 4
    };

    // MongoDB Community Edition connection string
    const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/part_time_job_portal';
    console.log('Connecting to MongoDB at:', mongoURI);

    const conn = await mongoose.connect(mongoURI, options);
    
    console.log('=== MongoDB Connection Status ===');
    console.log(`Connected: ${conn.connection.readyState === 1}`);
    console.log(`Host: ${conn.connection.host}`);
    console.log(`Database: ${conn.connection.name}`);
    console.log(`Port: ${conn.connection.port}`);
    
    // Test the connection by performing a simple operation
    await mongoose.connection.db.admin().ping();
    console.log('Database ping successful');

    // Monitor connection events
    mongoose.connection.on('error', (err) => {
      console.error('MongoDB connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.log('MongoDB disconnected');
    });

    mongoose.connection.on('reconnected', () => {
      console.log('MongoDB reconnected');
    });

  } catch (error) {
    console.error('MongoDB connection error:', error);
    console.error('Error details:', {
      name: error.name,
      message: error.message,
      stack: error.stack
    });
    process.exit(1);
  }
};

export default connectDB; 