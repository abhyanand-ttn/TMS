const ApiError = require('../utils/ApiError');
const { userRepository } = require('../repositories');

const register = async () => {
  throw new ApiError(501, 'Not implemented');
};

const login = async () => {
  throw new ApiError(501, 'Not implemented');
};

const getProfile = async (user) => {
  if (!user) {
    throw new ApiError(401, 'Authentication required');
  }

  return {
    _id: user._id?.toString?.() || String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
  };
};

const listAgents = async () => {
  throw new ApiError(501, 'Not implemented');
};

module.exports = {
  register,
  login,
  getProfile,
  listAgents,
  userRepository,
};
