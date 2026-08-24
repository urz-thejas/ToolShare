const express = require('express');
const router = express.Router();
const { auth } = require('../config/firebaseAdmin');
const User = require('../models/User');
const { protect } = require('../middleware/authMiddleware');

/**
 * @route   POST /api/auth/register
 * @desc    Register / Sync Firebase user with MongoDB User model
 * @access  Public (Requires Bearer token from Firebase)
 */
router.post('/register', async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'No token provided' });

    let decodedToken;
    try {
      decodedToken = await auth.verifyIdToken(token);
    } catch {
      if (process.env.NODE_ENV !== 'production' && token.startsWith('mock_token_')) {
        const uid = token.replace('mock_token_', '');
        decodedToken = { uid, email: `${uid}@example.com` };
      } else {
        return res.status(401).json({ message: 'Invalid Firebase token' });
      }
    }

    const { name, phone } = req.body;
    let user = await User.findOne({ firebaseUid: decodedToken.uid });

    if (!user) {
      user = await User.create({
        firebaseUid: decodedToken.uid,
        email: decodedToken.email || `user_${Date.now()}@toolshare.in`,
        name: name || decodedToken.name || decodedToken.email?.split('@')[0] || 'ToolShare User',
        phone: phone || '',
        avatarUrl: decodedToken.picture || '',
      });
    }

    res.status(200).json({ user });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/auth/me
 * @desc    Get currently logged in user profile
 * @access  Private
 */
router.get('/me', protect, async (req, res) => {
  res.json({ user: req.user });
});

module.exports = router;
