const ApiError = require('../utils/ApiError');

const getStats = async () => {
  throw new ApiError(501, 'Not implemented');
};

module.exports = { getStats };
