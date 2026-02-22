import request from 'supertest';
import app from '../server';
import jwt from 'jsonwebtoken';
import Contact from '../models/Contact';

describe('Contact Routes', () => {
  let token: string;

  beforeEach(() => {
    token = jwt.sign(
      { userId: 'test-user-id', username: 'admin' },
      process.env.JWT_SECRET || 'test-secret-key',
      { expiresIn: '1h' }
    );
  });

  describe('GET /contact', () => {
    it('should require authentication to get messages', async () => {
      const response = await request(app)
        .get('/contact')
        .expect(401);

      expect(response.body).toHaveProperty('message', 'Access token required');
    });

    it('should return messages with valid token', async () => {
      // First create a message
      await request(app)
        .post('/contact')
        .send({
          name: 'John Doe',
          email: 'john@example.com',
          message: 'Test message content'
        });

      // Then get messages with token
      const response = await request(app)
        .get('/contact')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
      expect(response.body[0]).toHaveProperty('message', 'Test message content');
    });

    it('should handle database errors', async () => {
      const mockSort = jest.fn().mockImplementation(() => Promise.reject(new Error('Database Failure')));
      jest.spyOn(Contact, 'find').mockReturnValue({
        sort: mockSort
      } as any);

      await request(app)
        .get('/contact')
        .set('Authorization', `Bearer ${token}`)
        .expect(500);
    });
  });

  describe('POST /contact', () => {
    it('should create a new contact message', async () => {
      const contactData = {
        name: 'Jane Smith',
        email: 'jane@example.com',
        message: 'This is a test message from Jane'
      };

      const response = await request(app)
        .post('/contact')
        .send(contactData)
        .expect(201);

      expect(response.body).toHaveProperty('message', 'Thank you for your message! I will get back to you soon.');
      expect(response.body.contact).toHaveProperty('id');
      expect(response.body.contact.name).toBe(contactData.name);
      expect(response.body.contact.email).toBe(contactData.email);
      expect(response.body.contact.message).toBe(contactData.message);
      expect(response.body.contact).toHaveProperty('createdAt');
    });

    it('should handle missing required fields', async () => {
      const invalidData = [
        { email: 'test@example.com', message: 'Message content' }, // missing name
        { name: 'John', message: 'Message content' }, // missing email
        { name: 'John', email: 'test@example.com' } // missing message
      ];

      for (const data of invalidData) {
        await request(app)
          .post('/contact')
          .send(data)
          .expect(400);
      }
    });

    it('should validate email format', async () => {
      const response = await request(app)
        .post('/contact')
        .send({
          name: 'John Doe',
          email: 'invalid-email',
          message: 'Test message content'
        })
        .expect(400);

      expect(response.body).toHaveProperty('message', 'Please provide a valid email address');
    });

    it('should validate message length', async () => {
      // Too short
      await request(app)
        .post('/contact')
        .send({
          name: 'John Doe',
          email: 'john@example.com',
          message: 'Short'
        })
        .expect(400);

      // Too long
      const longMessage = 'a'.repeat(1001);
      await request(app)
        .post('/contact')
        .send({
          name: 'John Doe',
          email: 'john@example.com',
          message: longMessage
        })
        .expect(400);
    });

    it('should validate name length', async () => {
      // Too short
      await request(app)
        .post('/contact')
        .send({
          name: 'J',
          email: 'john@example.com',
          message: 'Valid message content'
        })
        .expect(400);

      // Too long
      const longName = 'a'.repeat(51);
      await request(app)
        .post('/contact')
        .send({
          name: longName,
          email: 'john@example.com',
          message: 'Valid message content'
        })
        .expect(400);
    });

    it('should handle database errors', async () => {
      const response = await request(app)
        .post('/contact')
        .send({
          name: 'John Doe',
          email: 'john@example.com',
          message: 'short'
        })
        .expect(400);

      expect(response.body).toHaveProperty('message', 'Message must be at least 10 characters long');
    });

    it('should handle database errors', async () => {
      jest.spyOn(Contact.prototype, 'save').mockImplementation(() => Promise.reject(new Error('Database Failure')));

      await request(app)
        .post('/contact')
        .send({
          name: 'Jane Smith',
          email: 'jane@example.com',
          message: 'This is a test message from Jane'
        })
        .expect(500);
    });
  });

  describe('DELETE /contact/:id', () => {
    it('should delete a message', async () => {
      const contact = new Contact({
        name: 'To Delete',
        email: 'delete@example.com',
        message: 'This message will be deleted'
      });
      await contact.save();

      await request(app)
        .delete(`/contact/${contact._id}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      const found = await Contact.findById(contact._id);
      expect(found).toBeNull();
    });

    it('should return 404 for non-existent message', async () => {
      // Or generate random objectId
      const randomId = '507f1f77bcf86cd799439011';

      await request(app)
        .delete(`/contact/${randomId}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(404);
    });

    it('should handle database errors', async () => {
      jest.spyOn(Contact, 'findByIdAndDelete').mockImplementation((() => Promise.reject(new Error('Database Failure'))) as any);

      const randomId = '507f1f77bcf86cd799439011';
      await request(app)
        .delete(`/contact/${randomId}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(500);
    });
  });
});
