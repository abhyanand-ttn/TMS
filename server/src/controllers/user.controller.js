const asyncHandler = require('../middleware/asyncHandler');
const authService = require('../services/auth.service');

const getAgents = asyncHandler(async (req, res) => {
  const result = await authService.listAgents();
  res.status(200).json({ success: true, data: result });
});

module.exports = { getAgents };
