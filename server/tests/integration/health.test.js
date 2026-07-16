const request = require('supertest');
const { app } = require('../../src/server');

describe('Health Check', () => {
  it('GET /api/health should return 200', async () => {
    const response = await request(app).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe('API is running');
    expect(response.body.timestamp).toBeDefined();
  });
});

describe('Error Handling', () => {
  it('GET /api/unknown should return 404', async () => {
    const response = await request(app).get('/api/unknown');

    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
  });
});
