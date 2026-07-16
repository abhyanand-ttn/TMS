const mongoose = require('mongoose');
const request = require('supertest');
const { app } = require('../../src/server');
const { connectTestDB, disconnectTestDB } = require('../helpers/db');
const { withAuth, createTestUser, createTicketPayload } = require('../helpers/request');
const { User, Ticket, Comment } = require('../../src/models');

jest.setTimeout(30000);

describe('Ticket Integration Tests', () => {
  let customer;
  let agent;

  beforeAll(async () => {
    await connectTestDB();

    customer = await createTestUser({
      name: 'Integration Customer',
      email: `integration-customer-${Date.now()}@test.com`,
      role: 'customer',
    });

    agent = await createTestUser({
      name: 'Integration Agent',
      email: `integration-agent-${Date.now()}@test.com`,
      role: 'agent',
    });
  });

  afterEach(async () => {
    await Promise.all([
      Ticket.deleteMany({}),
      Comment.deleteMany({}),
    ]);
  });

  afterAll(async () => {
    await User.deleteMany({});
    await disconnectTestDB();
  });

  describe('Create Ticket', () => {
    it('should create a ticket with valid payload and return 201', async () => {
      const payload = createTicketPayload({
        title: 'Cannot access dashboard',
        description: 'Dashboard page shows blank screen after login attempt.',
        priority: 'high',
      });

      const response = await withAuth(customer._id)
        .post('/api/tickets')
        .send(payload);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toMatchObject({
        title: payload.title,
        description: payload.description,
        priority: payload.priority,
        status: 'open',
      });
      expect(response.body.data.createdBy.email).toBe(customer.email);
      expect(response.body.data._id).toBeDefined();
    });

    it('should return 400 when create payload is invalid', async () => {
      const response = await withAuth(customer._id)
        .post('/api/tickets')
        .send({ title: 'ab', description: 'short' });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should return 401 when user is not authenticated', async () => {
      const response = await request(app)
        .post('/api/tickets')
        .send(createTicketPayload());

      expect(response.status).toBe(401);
    });
  });

  describe('Update Ticket', () => {
    let ticket;

    beforeEach(async () => {
      const created = await withAuth(customer._id)
        .post('/api/tickets')
        .send(createTicketPayload({ title: 'Ticket to update' }));

      ticket = created.body.data;
    });

    it('should update ticket fields and return 200', async () => {
      const response = await withAuth(customer._id)
        .put(`/api/tickets/${ticket._id}`)
        .send({
          title: 'Updated ticket title',
          description: 'Updated ticket description with sufficient length.',
          priority: 'urgent',
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe('Updated ticket title');
      expect(response.body.data.description).toBe(
        'Updated ticket description with sufficient length.'
      );
      expect(response.body.data.priority).toBe('urgent');
    });

    it('should return 404 when updating a non-existent ticket', async () => {
      const fakeId = new mongoose.Types.ObjectId();

      const response = await withAuth(customer._id)
        .put(`/api/tickets/${fakeId}`)
        .send({
          title: 'Missing ticket title',
          description: 'This update targets a ticket that does not exist.',
          priority: 'low',
        });

      expect(response.status).toBe(404);
    });
  });

  describe('Valid Status Change', () => {
    let ticket;

    beforeEach(async () => {
      const created = await withAuth(customer._id)
        .post('/api/tickets')
        .send(createTicketPayload({ title: 'Status workflow ticket' }));

      ticket = created.body.data;
    });

    it('should allow open -> in_progress', async () => {
      const response = await withAuth(agent._id)
        .patch(`/api/tickets/${ticket._id}/status`)
        .send({ status: 'in_progress' });

      expect(response.status).toBe(200);
      expect(response.body.data.status).toBe('in_progress');
    });

    it('should allow in_progress -> resolved -> closed', async () => {
      await withAuth(agent._id)
        .patch(`/api/tickets/${ticket._id}/status`)
        .send({ status: 'in_progress' });

      const resolved = await withAuth(agent._id)
        .patch(`/api/tickets/${ticket._id}/status`)
        .send({ status: 'resolved' });

      expect(resolved.status).toBe(200);
      expect(resolved.body.data.status).toBe('resolved');

      const closed = await withAuth(agent._id)
        .patch(`/api/tickets/${ticket._id}/status`)
        .send({ status: 'closed' });

      expect(closed.status).toBe(200);
      expect(closed.body.data.status).toBe('closed');
    });

    it('should allow open -> cancelled', async () => {
      const response = await withAuth(agent._id)
        .patch(`/api/tickets/${ticket._id}/status`)
        .send({ status: 'cancelled' });

      expect(response.status).toBe(200);
      expect(response.body.data.status).toBe('cancelled');
    });
  });

  describe('Invalid Status Change', () => {
    let ticket;

    beforeEach(async () => {
      const created = await withAuth(customer._id)
        .post('/api/tickets')
        .send(createTicketPayload({ title: 'Invalid transition ticket' }));

      ticket = created.body.data;

      await withAuth(agent._id)
        .patch(`/api/tickets/${ticket._id}/status`)
        .send({ status: 'in_progress' });
    });

    it('should return 409 for an invalid status transition', async () => {
      const response = await withAuth(agent._id)
        .patch(`/api/tickets/${ticket._id}/status`)
        .send({ status: 'open' });

      expect(response.status).toBe(409);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe(
        "Invalid status transition from 'In Progress' to 'Open'. Allowed transitions: Resolved, Cancelled"
      );
    });

    it('should return 403 when customer attempts status change', async () => {
      const response = await withAuth(customer._id)
        .patch(`/api/tickets/${ticket._id}/status`)
        .send({ status: 'resolved' });

      expect(response.status).toBe(403);
      expect(response.body.message).toBe('Insufficient permissions');
    });
  });

  describe('Add Comment', () => {
    let ticket;

    beforeEach(async () => {
      const created = await withAuth(customer._id)
        .post('/api/tickets')
        .send(createTicketPayload({ title: 'Ticket with comments' }));

      ticket = created.body.data;
    });

    it('should add a comment to a ticket and return 201', async () => {
      const response = await withAuth(customer._id)
        .post(`/api/tickets/${ticket._id}/comments`)
        .send({ message: 'Please provide an update on this issue.' });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.message).toBe('Please provide an update on this issue.');
      expect(response.body.data.createdBy.email).toBe(customer.email);
      expect(response.body.data.ticketId).toBe(ticket._id);
    });

    it('should return 400 when comment message is empty', async () => {
      const response = await withAuth(customer._id)
        .post(`/api/tickets/${ticket._id}/comments`)
        .send({ message: '' });

      expect(response.status).toBe(400);
    });

    it('should return 404 when commenting on a non-existent ticket', async () => {
      const fakeId = new mongoose.Types.ObjectId();

      const response = await withAuth(customer._id)
        .post(`/api/tickets/${fakeId}/comments`)
        .send({ message: 'Comment on missing ticket.' });

      expect(response.status).toBe(404);
    });
  });

  describe('Search Ticket', () => {
    beforeEach(async () => {
      await withAuth(customer._id)
        .post('/api/tickets')
        .send(createTicketPayload({
          title: 'Billing invoice mismatch',
          description: 'Invoice total does not match subscription plan amount.',
        }));

      await withAuth(customer._id)
        .post('/api/tickets')
        .send(createTicketPayload({
          title: 'Password reset failure',
          description: 'Reset email never arrives after multiple attempts.',
        }));
    });

    it('should find tickets by keyword in title', async () => {
      const response = await withAuth(customer._id)
        .get('/api/tickets')
        .query({ search: 'Billing' });

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].title).toBe('Billing invoice mismatch');
    });

    it('should find tickets by keyword in description', async () => {
      const response = await withAuth(customer._id)
        .get('/api/tickets')
        .query({ search: 'subscription' });

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].title).toBe('Billing invoice mismatch');
    });

    it('should return empty results when search keyword does not match', async () => {
      const response = await withAuth(customer._id)
        .get('/api/tickets')
        .query({ search: 'nonexistent-keyword' });

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(0);
    });
  });

  describe('Filter Ticket', () => {
    let openTicketId;

    beforeEach(async () => {
      const openTicket = await withAuth(customer._id)
        .post('/api/tickets')
        .send(createTicketPayload({ title: 'Open filter ticket' }));

      openTicketId = openTicket.body.data._id;

      const inProgressTicket = await withAuth(customer._id)
        .post('/api/tickets')
        .send(createTicketPayload({ title: 'Progress filter ticket' }));

      await withAuth(agent._id)
        .patch(`/api/tickets/${inProgressTicket.body.data._id}/status`)
        .send({ status: 'in_progress' });
    });

    it('should filter tickets by open status', async () => {
      const response = await withAuth(agent._id)
        .get('/api/tickets')
        .query({ status: 'open' });

      expect(response.status).toBe(200);
      expect(response.body.data.length).toBeGreaterThanOrEqual(1);
      expect(response.body.data.every((ticket) => ticket.status === 'open')).toBe(true);
      expect(response.body.data.some((ticket) => ticket._id === openTicketId)).toBe(true);
    });

    it('should filter tickets by in_progress status', async () => {
      const response = await withAuth(agent._id)
        .get('/api/tickets')
        .query({ status: 'in_progress' });

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].status).toBe('in_progress');
      expect(response.body.data[0].title).toBe('Progress filter ticket');
    });

    it('should combine search and status filters', async () => {
      const response = await withAuth(agent._id)
        .get('/api/tickets')
        .query({ search: 'Open filter', status: 'open' });

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0]._id).toBe(openTicketId);
    });
  });
});
