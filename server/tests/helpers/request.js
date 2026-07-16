const supertest = require('supertest');

const getApp = () => require('../../src/server').app;

const withAuth = (userId) => {
  const userHeader = userId.toString();

  return {
    get: (path) => supertest(getApp()).get(path).set('x-user-id', userHeader),
    post: (path) => supertest(getApp()).post(path).set('x-user-id', userHeader),
    put: (path) => supertest(getApp()).put(path).set('x-user-id', userHeader),
    patch: (path) => supertest(getApp()).patch(path).set('x-user-id', userHeader),
    delete: (path) => supertest(getApp()).delete(path).set('x-user-id', userHeader),
  };
};

const createTestUser = async ({ name, email, role }) => {
  const { User } = require('../../src/models');
  return User.create({ name, email, role });
};

const createTicketPayload = (overrides = {}) => ({
  title: 'Default test ticket title',
  description: 'Default test ticket description with enough characters.',
  priority: 'medium',
  ...overrides,
});

module.exports = {
  withAuth,
  createTestUser,
  createTicketPayload,
};
