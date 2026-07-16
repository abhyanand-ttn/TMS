const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const env = require('./env');
const logger = require('./logger');

mongoose.set('strictQuery', true);

let memoryServer = null;

const connectionOptions = {
  dbName: env.MONGODB_DB_NAME,
  serverSelectionTimeoutMS: 10000,
  socketTimeoutMS: 45000,
  bufferCommands: false,
};

const connectDB = async () => {
  try {
    const connection = await mongoose.connect(env.MONGODB_URI, connectionOptions);

    logger.info('MongoDB connected successfully', {
      host: connection.connection.host,
      database: connection.connection.name,
    });

    mongoose.connection.on('error', (error) => {
      logger.error('MongoDB connection error', {
        error: error.message,
        name: error.name,
      });
    });

    mongoose.connection.on('disconnected', () => {
      logger.warn('MongoDB disconnected');
    });

    return connection;
  } catch (error) {
    // In development, fall back to an in-memory DB so the API stays usable
    // when Atlas/local MongoDB is unreachable (network, auth, whitelist, etc.).
    if (env.NODE_ENV !== 'development') {
      logger.error('Failed to connect to MongoDB', {
        message: error.message,
        name: error.name,
        code: error.code,
        stack: error.stack,
      });
      throw error;
    }

    logger.warn(
      `MongoDB unavailable (${error.message}). Starting in-memory database for development.`
    );

    memoryServer = await MongoMemoryServer.create();
    const connection = await mongoose.connect(memoryServer.getUri(), {
      dbName: env.MONGODB_DB_NAME,
      bufferCommands: false,
    });

    logger.info('In-memory MongoDB connected for development');

    mongoose.connection.on('error', (dbError) => {
      logger.error('MongoDB connection error', {
        error: dbError.message,
        name: dbError.name,
      });
    });

    mongoose.connection.on('disconnected', () => {
      logger.warn('MongoDB disconnected');
    });

    return connection;
  }
};

const disconnectDB = async () => {
  await mongoose.disconnect();

  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }

  logger.info('MongoDB disconnected gracefully');
};

module.exports = { connectDB, disconnectDB };
