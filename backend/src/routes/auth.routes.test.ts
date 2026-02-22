import request from 'supertest';
import app from '../server';
import User from '../models/User';
import bcrypt from 'bcryptjs';

describe('Auth Routes', () => {
  beforeEach(async () => {
    // Seed admin user
    const hashedPassword = await bcrypt.hash('password', 10);
    const user = new User({
      username: 'admin',
      password: hashedPassword
    });
    await user.save();
  });

  describe('POST /auth/login', () => {
    it('should login with valid credentials', async () => {
      const response = await request(app)
        .post('/auth/login')
        .send({
          username: 'admin',
          password: 'password'
        })
        .expect(200);

      expect(response.body).toHaveProperty('message', 'Login successful');
      expect(response.body).toHaveProperty('token');
      expect(response.body).toHaveProperty('user');
      expect(response.body.user).toHaveProperty('username', 'admin');
    });

    it('should reject invalid username', async () => {
      const response = await request(app)
        .post('/auth/login')
        .send({
          username: 'wronguser',
          password: 'password'
        })
        .expect(401);

      expect(response.body).toHaveProperty('message', 'Invalid credentials');
    });

    it('should reject invalid password', async () => {
      const response = await request(app)
        .post('/auth/login')
        .send({
          username: 'admin',
          password: 'wrongpassword'
        })
        .expect(401);

      expect(response.body).toHaveProperty('message', 'Invalid credentials');
    });

    it('should handle empty credentials', async () => {
      const response = await request(app)
        .post('/auth/login')
        .send({
          username: '',
          password: ''
        })
        .expect(400);

      expect(response.body).toHaveProperty('message', 'Username and password are required');
    });

    it('should handle missing credentials', async () => {
      const response = await request(app)
        .post('/auth/login')
        .send({})
        .expect(400);

      expect(response.body).toHaveProperty('message', 'Username and password are required');
    });

    it('should handle database errors', async () => {
      jest.spyOn(User, 'findOne').mockImplementationOnce((() => Promise.reject(new Error('Database error'))) as any);

      await request(app)
        .post('/auth/login')
        .send({
          username: 'admin',
          password: 'password'
        })
        .expect(500);
    });
  });

  describe('POST /auth/setup', () => {
    it('should create a new admin user', async () => {
      const response = await request(app)
        .post('/auth/setup')
        .send({
          username: 'newadmin',
          password: 'password123'
        })
        .expect(201);

      expect(response.body).toHaveProperty('message', 'Admin user created successfully');
      expect(response.body.user).toHaveProperty('username', 'newadmin');
    });

    it('should prevent duplicate admin users', async () => {
      // 'admin' is already created in beforeEach
      const response = await request(app)
        .post('/auth/setup')
        .send({
          username: 'admin',
          password: 'password123'
        })
        .expect(400);

      expect(response.body).toHaveProperty('message', 'Admin user already exists');
    });

    it('should handle database errors', async () => {
      jest.spyOn(User, 'findOne').mockImplementationOnce((() => Promise.reject(new Error('Database error'))) as any);

      await request(app)
        .post('/auth/setup')
        .send({
          username: 'erroruser',
          password: 'password123'
        })
        .expect(500);
    });
  });

  describe('GET /auth/verify', () => {
    let token: string;

    beforeEach(async () => {
      const response = await request(app)
        .post('/auth/login')
        .send({
          username: 'admin',
          password: 'password'
        });
      token = response.body.token;
    });

    it('should verify valid token', async () => {
      const response = await request(app)
        .get('/auth/verify')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(response.body).toHaveProperty('message', 'Token is valid');
      expect(response.body).toHaveProperty('user');
      expect(response.body.user).toHaveProperty('username', 'admin');
    });

    it('should reject missing token', async () => {
      await request(app)
        .get('/auth/verify')
        .expect(401);
    });

    it('should reject invalid token', async () => {
      await request(app)
        .get('/auth/verify')
        .set('Authorization', 'Bearer invalid-token')
        .expect(403);
    });

    it('should reject malformed Authorization header', async () => {
      await request(app)
        .get('/auth/verify')
        .set('Authorization', 'invalid-header-format')
        .expect(401);
    });
  });

  describe('POST /auth/setup', () => {
    it('should create new admin user', async () => {
      const response = await request(app)
        .post('/auth/setup')
        .send({
          username: 'newadmin',
          password: 'password'
        })
        .expect(201);

      expect(response.body).toHaveProperty('message', 'Admin user created successfully');
    });

    it('should fail if user already exists', async () => {
      // 'admin' is created in beforeEach
      const response = await request(app)
        .post('/auth/setup')
        .send({
          username: 'admin',
          password: 'password'
        })
        .expect(400);

      expect(response.body).toHaveProperty('message', 'Admin user already exists');
    });
  });
});
