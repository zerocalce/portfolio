import request from 'supertest';
import app from './server';

describe('Server Configuration', () => {
  describe('CORS', () => {
    it('should allow requests from allowed origins', async () => {
      const allowedOrigins = [
        'http://localhost:5173',
        'http://localhost:5174'
      ];

      for (const origin of allowedOrigins) {
        const response = await request(app)
          .options('/contact')
          .set('Origin', origin)
          .set('Access-Control-Request-Method', 'POST')
          .set('Access-Control-Request-Headers', 'Content-Type');

        expect(response.status).toBe(204);
        expect(response.headers['access-control-allow-origin']).toBe(origin);
      }
    });

    it('should block requests from non-allowed origins', async () => {
      const response = await request(app)
        .options('/contact')
        .set('Origin', 'http://malicious-site.com')
        .set('Access-Control-Request-Method', 'POST');

      // The response might still be 204, but without CORS headers
      expect(response.headers['access-control-allow-origin']).toBeUndefined();
    });
  });

  describe('JSON Body Parser', () => {
    it('should parse JSON request bodies', async () => {
      const contactData = {
        name: 'John Doe',
        email: 'john@example.com',
        message: 'Test message'
      };

      const response = await request(app)
        .post('/contact')
        .send(contactData)
        .expect(201);

      expect(response.body.contact).toMatchObject({
        name: contactData.name,
        email: contactData.email,
        message: contactData.message
      });
    });

    it('should handle invalid JSON', async () => {
      const response = await request(app)
        .post('/contact')
        .set('Content-Type', 'application/json')
        .send('invalid json')
        .expect(500);

      expect(response.body).toHaveProperty('message', 'Something went wrong!');
    });
  });

  describe('404 Handler', () => {
    it('should return 404 for non-existent routes', async () => {
      const response = await request(app)
        .get('/non-existent-route')
        .expect(404);

      expect(response.body).toHaveProperty('message', 'Route not found');
    });

    it('should return 404 for non-existent API endpoints', async () => {
      const response = await request(app)
        .post('/unknown-endpoint')
        .send({ test: 'data' })
        .expect(404);

      expect(response.body).toHaveProperty('message', 'Route not found');
    });
  });

  describe('Error Handler', () => {
    it('should handle server errors gracefully', async () => {
      // Test with malformed data that causes validation error
      const response = await request(app)
        .post('/contact')
        .send({
          name: '',
          email: 'test@example.com',
          message: 'Test message'
        })
        .expect(400);

      expect(response.body).toHaveProperty('message');
    });
  });

  describe('Health Check', () => {
    it('should respond to health check requests', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body).toHaveProperty('status', 'OK');
      expect(response.body).toHaveProperty('timestamp');
      expect(response.body).toHaveProperty('database', 'Connected');
    });
  });

  describe('Request Validation', () => {
    it('should validate contact form data', async () => {
      const invalidData = [
        { name: '', email: 'test@example.com', message: 'Message' },
        { name: 'John', email: '', message: 'Message' },
        { name: 'John', email: 'test@example.com', message: '' },
        { name: 'John', email: 'test@example.com', message: 'short' }
      ];

      for (const data of invalidData) {
        const response = await request(app)
          .post('/contact')
          .send(data)
          .expect(400);

        expect(response.body).toHaveProperty('message');
      }
    });

    it('should validate email format', async () => {
      const invalidEmails = [
        'not-an-email',
        'test@',
        '@example.com',
        'test@.com',
        'test@example'
      ];

      for (const email of invalidEmails) {
        const response = await request(app)
          .post('/contact')
          .send({
            name: 'John Doe',
            email: email,
            message: 'Test message'
          })
          .expect(400);

        expect(response.body.message).toContain('Please provide a valid email address');
      }
    });
  });

  describe('Root Endpoint', () => {
    it('should return server information', async () => {
      const response = await request(app)
        .get('/')
        .expect(200);

      expect(response.body).toHaveProperty('message', 'Portfolio API Server');
      expect(response.body).toHaveProperty('version', '1.0.0');
      expect(response.body).toHaveProperty('endpoints');
    });
  });
});