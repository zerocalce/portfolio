import request from 'supertest';
import app from '../server';
import jwt from 'jsonwebtoken';
import Contact from '../models/Contact';

describe('Admin Routes', () => {
  let token: string;

  beforeEach(() => {
    token = jwt.sign(
      { userId: 'test-user-id', username: 'admin' },
      process.env.JWT_SECRET || 'test-secret-key',
      { expiresIn: '1h' }
    );
  });

  describe('GET /admin', () => {
    it('should require authentication', async () => {
      await request(app)
        .get('/admin')
        .expect(401);
    });

    it('should return all messages', async () => {
      // Create some messages
      await Contact.create([
        { name: 'User 1', email: 'u1@e.com', message: 'This is message 1' },
        { name: 'User 2', email: 'u2@e.com', message: 'This is message 2' }
      ]);

      const response = await request(app)
        .get('/admin')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body).toHaveLength(2);
    });

    it('should handle database errors', async () => {
      const mockSort = jest.fn().mockImplementation(() => Promise.reject(new Error('Database Failure')));
      jest.spyOn(Contact, 'find').mockReturnValue({
        sort: mockSort
      } as any);

      await request(app)
        .get('/admin')
        .set('Authorization', `Bearer ${token}`)
        .expect(500);
    });
  });

  describe('DELETE /admin/:id', () => {
    it('should require authentication', async () => {
      const contact = await Contact.create({
        name: 'User', email: 'u@e.com', message: 'This is a test message'
      });
      await request(app)
        .delete(`/admin/${contact._id}`)
        .expect(401);
    });

    it('should delete a message', async () => {
      const contact = await Contact.create({
        name: 'User', email: 'u@e.com', message: 'This is a test message'
      });

      await request(app)
        .delete(`/admin/${contact._id}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      const found = await Contact.findById(contact._id);
      expect(found).toBeNull();
    });

    it('should return 404 for non-existent message', async () => {
      const randomId = '507f1f77bcf86cd799439011';
      await request(app)
        .delete(`/admin/${randomId}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(404);
    });

    it('should handle database errors', async () => {
      jest.spyOn(Contact, 'findByIdAndDelete').mockImplementation((() => Promise.reject(new Error('Database Failure'))) as any);

      const randomId = '507f1f77bcf86cd799439011';
      await request(app)
        .delete(`/admin/${randomId}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(500);
    });
  });
});
