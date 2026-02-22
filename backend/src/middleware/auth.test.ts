import request from 'supertest';
import app from '../server';
import jwt from 'jsonwebtoken';
import Contact from '../models/Contact';

describe('Auth Middleware', () => {
  let token: string;

  beforeEach(() => {
    token = jwt.sign(
      { userId: 'test-user-id', username: 'admin' },
      process.env.JWT_SECRET || 'test-secret-key',
      { expiresIn: '1h' }
    );
  });

  describe('Token Validation', () => {
    it('should allow access with valid token', async () => {
      const response = await request(app)
        .get('/contact')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
    });

    it('should reject access without token', async () => {
      const response = await request(app)
        .get('/contact')
        .expect(401);

      expect(response.body).toHaveProperty('message', 'Access token required');
    });

    it('should reject access with invalid token', async () => {
      const response = await request(app)
        .get('/contact')
        .set('Authorization', 'Bearer invalid-token')
        .expect(403);

      expect(response.body).toHaveProperty('message', 'Invalid or expired token');
    });

    it('should reject access with malformed Authorization header', async () => {
      const response = await request(app)
        .get('/contact')
        .set('Authorization', 'invalid-format')
        .expect(401);

      expect(response.body).toHaveProperty('message', 'Access token required');
    });

    it('should handle missing Authorization header', async () => {
      const response = await request(app)
        .get('/contact')
        .expect(401);

      expect(response.body).toHaveProperty('message', 'Access token required');
    });
  });

  describe('Message Deletion', () => {
    it('should require authentication to delete messages', async () => {
      const response = await request(app)
        .delete('/contact/123')
        .expect(401);

      expect(response.body).toHaveProperty('message', 'Access token required');
    });

    it('should allow deletion with valid token', async () => {
      // First create a message
      const contact = await Contact.create({
        name: 'Delete Test',
        email: 'delete@example.com',
        message: 'Message to be deleted'
      });

      const messageId = contact._id;

      // Then delete it
      const deleteResponse = await request(app)
        .delete(`/contact/${messageId}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(deleteResponse.body).toHaveProperty('message', 'Message deleted successfully');
    });
  });
});