const asyncHandler = require('../middleware/asyncHandler');
const dashboardService = require('../services/dashboard.service');

const getStats = asyncHandler(async (req, res) => {
  const result = await dashboardService.getStats(req.user);
  res.status(200).json({ success: true, data: result });
});

module.exports = { getStats };
