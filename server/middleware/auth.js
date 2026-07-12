import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Protect routes - JWT verification
export const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized to access this route' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_jwt_secret_key_123');
    req.user = await User.findByPk(decoded.id, {
      attributes: { exclude: ['password'] }
    });
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'User not found' });
    }
    if (req.user.status !== 'Active') {
      return res.status(403).json({ success: false, message: `Your account is currently ${req.user.status}` });
    }
    next();
  } catch (error) {
    console.error('Auth protect error:', error.message);
    return res.status(401).json({ success: false, message: 'Token is invalid or expired' });
  }
};

// Role authorization checker
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `User role '${req.user?.role || 'None'}' is not authorized to access this action`
      });
    }
    next();
  };
};
