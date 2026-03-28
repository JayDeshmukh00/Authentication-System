const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

// ── Helper: generate JWT token ────────────────────────────────────────────────
const generateToken = (id) => {
  return jwt.sign(
    { id },                          // Payload: only store the user id
    process.env.JWT_SECRET,          // Secret from .env
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// ── POST /api/auth/register ───────────────────────────────────────────────────
// Public route — create a new user account
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;

  // Basic validation
  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Please provide name, email, and password' });
  }

  try {
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    // Create user — password is hashed by the pre-save hook in User model
    const user = await User.create({ name, email, password });

    // Generate JWT and return user data
    const token = generateToken(user._id);

    res.status(201).json({
      message: 'Account created successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    // Handle Mongoose validation errors
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ message: messages.join('. ') });
    }
    console.error('Register error:', error);
    res.status(500).json({ message: 'Server error — please try again' });
  }
});

// ── POST /api/auth/login ──────────────────────────────────────────────────────
// Public route — authenticate and return JWT
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Please provide email and password' });
  }

  try {
    // Find user and explicitly include password (it's select: false in schema)
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      // Generic message — don't reveal whether email exists
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Compare entered password against hashed password in DB
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Generate token
    const token = generateToken(user._id);

    res.status(200).json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error — please try again' });
  }
});

module.exports = router;
