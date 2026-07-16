const asyncHandler = require('../middleware/asyncHandler');
const authService = require('../services/auth.service');

const register = asyncHandler(async (req, res) => {
  const result = await authService.register(req.body);
  res.status(201).json({ success: true, data: result });
});

const login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body);
  res.status(200).json({ success: true, data: result });
});

const getMe = asyncHandler(async (req, res) => {
  const result = await authService.getProfile(req.user);
  res.status(200).json({ success: true, data: result });
});

module.exports = { register, login, getMe };
