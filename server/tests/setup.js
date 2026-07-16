process.env.NODE_ENV = 'test';
process.env.PORT = '5001';
process.env.MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ticket-management-test';
process.env.LOG_LEVEL = 'error';
process.env.CORS_ORIGIN = 'http://localhost:5173';
