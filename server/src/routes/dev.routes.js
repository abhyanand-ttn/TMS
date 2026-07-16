const express = require('express');
const User = require('../models/User');
const asyncHandler = require('../middleware/asyncHandler');

const router = express.Router();

router.get(
  '/users',
  asyncHandler(async (req, res) => {
    const users = await User.find().select('name email role').sort({ role: 1, name: 1 });

    res.status(200).json({
      success: true,
      data: users,
    });
  })
);

module.exports = router;
