import express from 'express';
import Contact from '../models/Contact';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();

// GET all contact messages (admin only)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const messages = await Contact.find().sort({ createdAt: -1 });
    res.json(messages);
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({ message: 'Error fetching messages' });
  }
});

// POST new contact message (public)
router.post('/', async (req, res) => {
  try {
    const { name, email, message } = req.body;

    // Validation
    if (!name || !email || !message) {
      return res.status(400).json({
        message: 'Please provide name, email, and message'
      });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        message: 'Please provide a valid email address'
      });
    }

    // Message length validation
    if (message.length < 10) {
      return res.status(400).json({
        message: 'Message must be at least 10 characters long'
      });
    }

    if (message.length > 1000) {
      return res.status(400).json({
        message: 'Message must not exceed 1000 characters'
      });
    }

    // Name validation
    if (name.length < 2 || name.length > 50) {
      return res.status(400).json({
        message: 'Name must be between 2 and 50 characters'
      });
    }

    const newContact = new Contact({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      message: message.trim()
    });

    const savedContact = await newContact.save();

    res.status(201).json({
      message: 'Thank you for your message! I will get back to you soon.',
      contact: {
        id: savedContact._id,
        name: savedContact.name,
        email: savedContact.email,
        message: savedContact.message,
        createdAt: savedContact.createdAt
      }
    });
  } catch (error) {
    console.error('Error saving contact message:', error);
    res.status(500).json({
      message: 'Error sending message. Please try again later.'
    });
  }
});

// DELETE contact message (admin only)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const deletedMessage = await Contact.findByIdAndDelete(id);

    if (!deletedMessage) {
      return res.status(404).json({ message: 'Message not found' });
    }

    res.json({ message: 'Message deleted successfully' });
  } catch (error) {
    console.error('Error deleting message:', error);
    res.status(500).json({ message: 'Error deleting message' });
  }
});

export default router;