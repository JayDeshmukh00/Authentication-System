const express = require('express');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// ── GET /api/user/profile ─────────────────────────────────────────────────────
// Private route — requires valid JWT
// The `protect` middleware runs first and attaches req.user
router.get('/profile', protect, (req, res) => {
  // req.user is set by the protect middleware
  const { _id, name, email, createdAt } = req.user;

  res.status(200).json({
    user: {
      id: _id,
      name,
      email,
      createdAt,
      memberSince: new Date(createdAt).getFullYear(),
    },
  });
});

// ── PUT /api/user/profile ─────────────────────────────────────────────────────
// Private route — update user name
router.put('/profile', protect, async (req, res) => {
  const { name } = req.body;

  if (!name || name.trim().length < 2) {
    return res.status(400).json({ message: 'Name must be at least 2 characters' });
  }

  try {
    req.user.name = name.trim();
    await req.user.save();

    res.status(200).json({
      message: 'Profile updated',
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        createdAt: req.user.createdAt,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update profile' });
  }
});

module.exports = router;
