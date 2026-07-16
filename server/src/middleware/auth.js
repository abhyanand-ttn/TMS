const mongoose = require('mongoose');
const ApiError = require('../utils/ApiError');
const { userRepository } = require('../repositories');
const asyncHandler = require('./asyncHandler');

/**
 * Demo authentication via x-user-id header.
 * Production would replace this with JWT/session validation.
 */
const authenticate = asyncHandler(async (req, res, next) => {
  const userId = req.headers['x-user-id'];

  if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
    return next(new ApiError(401, 'Authentication required'));
  }

  const user = await userRepository.findById(userId);

  if (!user) {
    return next(new ApiError(401, 'Invalid user credentials'));
  }

  req.user = user;
  return next();
});

const authorize = (...roles) => (req, res, next) => {
  if (!req.user) {
    return next(new ApiError(401, 'Authentication required'));
  }

  if (!roles.includes(req.user.role)) {
    return next(new ApiError(403, 'Insufficient permissions'));
  }

  return next();
};

module.exports = { authenticate, authorize };
