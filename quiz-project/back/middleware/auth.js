const jwt = require('jsonwebtoken');
const { User } = require('../models');

// Secret key for JWT (should be in .env for production)
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

/**
 * Middleware to verify JWT token
 * @description Checks token presence and validity, adds user to req
 */
const authenticateToken = async (req, res, next) => {
    try {
        // Get token from header
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

        if (!token) {
            console.log('⚠️ Token not provided');
            return res.status(401).send({ message: 'Access denied. No token provided.' });
        }

        // Verify token
        const decoded = jwt.verify(token, JWT_SECRET);
        
        // Get user from DB
        const user = await User.findById(decoded.userId);
        
        if (!user) {
            console.log('⚠️ User not found');
            return res.status(401).send({ message: 'Invalid token. User not found.' });
        }

        // Add user to request
        req.user = user;
        console.log(`✅ Authentication successful: ${user.username} (${user.role})`);
        next();
    } catch (error) {
        console.error('❌ Authentication error:', error.message);
        
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).send({ message: 'Invalid token.' });
        }
        
        if (error.name === 'TokenExpiredError') {
            return res.status(401).send({ message: 'Token expired.' });
        }
        
        return res.status(500).send({ message: 'Server error during authentication.' });
    }
};

/**
 * Middleware to check admin role
 * @description Checks if user is admin
 */
const requireAdmin = (req, res, next) => {
    if (!req.user) {
        console.log('⚠️ User not authenticated');
        return res.status(401).send({ message: 'Authentication required.' });
    }

    if (!req.user.isAdmin()) {
        console.log(`⚠️ Access denied: ${req.user.username} is not admin`);
        return res.status(403).send({ message: 'Access denied. Admin role required.' });
    }

    console.log(`✅ Access granted for admin: ${req.user.username}`);
    next();
};

/**
 * Function to generate JWT token
 * @param {Object} user - user object
 * @returns {string} JWT token
 */
const generateToken = (user) => {
    const payload = {
        userId: user._id,
        username: user.username,
        role: user.role
    };

    // Token valid for 7 days
    return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
};

module.exports = {
    authenticateToken,
    requireAdmin,
    generateToken,
    JWT_SECRET
};
