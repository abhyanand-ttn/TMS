const mongoose = require('mongoose');
const User = require('../models/User');
const logger = require('./logger');

const DEMO_USERS = [
  {
    _id: new mongoose.Types.ObjectId('6a5080905f5d14bb9d26cee6'),
    name: 'Demo Customer',
    email: 'customer@demo.com',
    role: 'customer',
  },
  {
    _id: new mongoose.Types.ObjectId('6a5080905f5d14bb9d26cee7'),
    name: 'Demo Agent',
    email: 'agent@demo.com',
    role: 'agent',
  },
];

const seedDevUsers = async () => {
  if (process.env.NODE_ENV !== 'development') {
    return;
  }

  await Promise.all(
    DEMO_USERS.map((userData) =>
      User.findOneAndUpdate({ _id: userData._id }, userData, {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
      })
    )
  );

  DEMO_USERS.forEach((userData) => {
    logger.info(`Demo user ready: ${userData.role} | ${userData.name} | id=${userData._id}`);
  });
};

module.exports = { seedDevUsers, DEMO_USERS };
