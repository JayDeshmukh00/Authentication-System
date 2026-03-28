const jwt = require('jsonwebtoken');
const User = require('../models/User');

// ── protect middleware ────────────────────────────────────────────────────────
// Attach this to any route that requires authentication.
// Reads the Bearer token from Authorization header, verifies it,
// and attaches the user document to req.user.

const protect = async (req, res, next) => {
  let token;

  // Check for Bearer token in Authorization header
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer ')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized — no token provided' });
  }

  try {
    // Verify token signature and expiry
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach user to request (exclude password field)
    req.user = await User.findById(decoded.id).select('-password');

    if (!req.user) {
      return res.status(401).json({ message: 'User belonging to this token no longer exists' });
    }

    next(); // Proceed to the protected route handler
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token expired — please log in again' });
    }
    return res.status(401).json({ message: 'Not authorized — invalid token' });
  }
};

module.exports = { protect };
