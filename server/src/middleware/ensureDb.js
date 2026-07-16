const mongoose = require('mongoose');
const ApiError = require('../utils/ApiError');

const ensureDatabase = (req, res, next) => {
  if (mongoose.connection.readyState === 1) {
    return next();
  }

  return next(new ApiError(503, 'Database is not connected'));
};

module.exports = ensureDatabase;
