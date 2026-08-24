const { auth } = require('../config/firebaseAdmin');
const User = require('../models/User');

/**
 * Verify Firebase ID Token and attach MongoDB user to req.user
 */
const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  let token;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token provided' });
  }

  try {
    let decodedToken;
    try {
      decodedToken = await auth.verifyIdToken(token);
    } catch (fbErr) {
      // Development fallback: allow mock tokens when not in production
      if (process.env.NODE_ENV !== 'production' && token.startsWith('mock_token_')) {
        const uid = token.replace('mock_token_', '');
        decodedToken = { uid, email: `${uid}@example.com` };
      } else {
        console.error('[Auth] Token verification failed:', fbErr.code || fbErr.message);
        throw fbErr;
      }
    }

    // Look up MongoDB user by firebaseUid
    const user = await User.findOne({ firebaseUid: decodedToken.uid });

    if (!user) {
      return res.status(401).json({ message: 'User account not found in database' });
    }

    if (user.status === 'banned') {
      return res.status(403).json({ message: 'Account is banned' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Not authorized, token invalid or expired' });
  }
};

/**
 * Owner Mode authorization check per system rules:
 * - authenticated user
 * - req.user.isOwnerModeEnabled === true
 */
const requireOwnerMode = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Authentication required' });
  }
  if (!req.user.isOwnerModeEnabled) {
    return res.status(403).json({ message: 'Owner Mode is disabled. Enable Owner Mode in your profile to access owner tools.' });
  }
  next();
};

/**
 * Admin role authorization check per system rules:
 * - req.user.role === 'admin'
 */
const requireAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Authentication required' });
  }
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
};

module.exports = { protect, requireOwnerMode, requireAdmin };
