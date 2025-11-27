import jwt from 'jsonwebtoken';
import asyncHandler from 'express-async-handler';
import User from '../models/userModel.js';

// Protect routes
export const protect = asyncHandler(async (req, res, next) => {
  try {
    let token;
    console.log('Auth Headers:', req.headers.authorization);

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      try {
        // Get token from header
        token = req.headers.authorization.split(' ')[1];
        console.log('Token received:', token ? 'Valid token' : 'No token');

        if (!token) {
          console.log('No token provided in Bearer header');
          res.status(401);
          throw new Error('Not authorized, no token');
        }

        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
        console.log('Token decoded successfully for user:', decoded.id);

        // Get user from token
        const user = await User.findById(decoded.id).select('-password');
        
        if (!user) {
          console.log('No user found for token');
          res.status(401);
          throw new Error('User not found');
        }

        req.user = user;
        console.log('User authenticated:', user._id);
        next();
      } catch (error) {
        console.error('Token verification error:', error);
        res.status(401);
        throw new Error('Not authorized, token failed');
      }
    } else {
      console.log('No authorization header or incorrect format');
      res.status(401);
      throw new Error('Not authorized, no token');
    }
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(error.status || 401);
    throw new Error(error.message || 'Authentication failed');
  }
});

// Role authorization
export const authorize = (...roles) => {
  return (req, res, next) => {
    console.log('Checking role authorization:', req.user.role);
    console.log('Allowed roles:', roles);
    
    if (!roles.includes(req.user.role)) {
      console.log('Role not authorized:', req.user.role);
      res.status(403);
      throw new Error(`User role ${req.user.role} is not authorized to access this route`);
    }
    
    console.log('Role authorized successfully');
    next();
  };
}; 