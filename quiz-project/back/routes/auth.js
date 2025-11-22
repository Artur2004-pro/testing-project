const express = require('express');
const authRouter = express.Router();
const { User } = require('../models');
const { generateToken, authenticateToken, requireAdmin } = require('../middleware/auth');

/**
 * POST /auth/register
 * @description Register new user
 */
authRouter.post('/register', async (req, res) => {
    try {
        console.log('📝 Registration request:', req.body.username);

        const { username, password, email } = req.body;

        // Validation
        if (!username || !password) {
            return res.status(400).send({ message: 'Username and password are required' });
        }

        if (username.length < 3) {
            return res.status(400).send({ message: 'Username must be at least 3 characters' });
        }

        if (password.length < 6) {
            return res.status(400).send({ message: 'Password must be at least 6 characters' });
        }

        // Check if user exists
        const existingUser = await User.findOne({ username });
        if (existingUser) {
            console.log('⚠️ User already exists:', username);
            return res.status(400).send({ message: 'Username already exists' });
        }

        // Create user
        const user = await User.create({
            username,
            password,
            email,
            role: 'user' // Default role
        });

        // Generate token
        const token = generateToken(user);

        console.log(`✅ User registered: ${user.username} (${user.role})`);

        res.status(201).send({
            message: 'User registered successfully',
            token,
            user: {
                id: user._id,
                username: user.username,
                role: user.role,
                email: user.email
            }
        });
    } catch (error) {
        console.error('❌ Registration error:', error);
        res.status(500).send({ message: 'Server error', error: error.message });
    }
});

/**
 * POST /auth/login
 * @description User login
 */
authRouter.post('/login', async (req, res) => {
    try {
        console.log('🔑 Login request:', req.body.username);

        const { username, password } = req.body;

        // Validation
        if (!username || !password) {
            return res.status(400).send({ message: 'Username and password are required' });
        }

        // Find user
        const user = await User.findOne({ username });
        if (!user) {
            console.log('⚠️ User not found:', username);
            return res.status(401).send({ message: 'Invalid username or password' });
        }

        // Check password
        const isPasswordValid = await user.comparePassword(password);
        if (!isPasswordValid) {
            console.log('⚠️ Invalid password for user:', username);
            return res.status(401).send({ message: 'Invalid username or password' });
        }

        // Generate token
        const token = generateToken(user);

        console.log(`✅ Login successful: ${user.username} (${user.role})`);

        res.send({
            message: 'Login successful',
            token,
            user: {
                id: user._id,
                username: user.username,
                role: user.role,
                email: user.email
            }
        });
    } catch (error) {
        console.error('❌ Login error:', error);
        res.status(500).send({ message: 'Server error', error: error.message });
    }
});

/**
 * GET /auth/me
 * @description Get current user information
 */
authRouter.get('/me', authenticateToken, async (req, res) => {
    try {
        res.send({
            user: {
                id: req.user._id,
                username: req.user.username,
                role: req.user.role,
                email: req.user.email
            }
        });
    } catch (error) {
        console.error('❌ Error getting user:', error);
        res.status(500).send({ message: 'Server error', error: error.message });
    }
});

/**
 * POST /auth/create-admin
 * @description Create admin user (development only!)
 */
authRouter.post('/create-admin', async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).send({ message: 'Username and password are required' });
        }

        // Check if exists
        const existingUser = await User.findOne({ username });
        if (existingUser) {
            return res.status(400).send({ message: 'Username already exists' });
        }

        // Create admin
        const admin = await User.createAdmin(username, password);
        const token = generateToken(admin);

        console.log(`✅ Admin created: ${admin.username}`);

        res.status(201).send({
            message: 'Admin created successfully',
            token,
            user: {
                id: admin._id,
                username: admin.username,
                role: admin.role
            }
        });
    } catch (error) {
        console.error('❌ Error creating admin:', error);
        res.status(500).send({ message: 'Server error', error: error.message });
    }
});

/**
 * GET /auth/users
 * @description Get all users (admin only)
 */
authRouter.get('/users', authenticateToken, requireAdmin, async (req, res) => {
    try {
        console.log('📋 Fetching all users');

        // Get all users, exclude password field
        const users = await User.find({})
            .select('-password')
            .sort({ createdAt: -1 });

        console.log(`✅ Found ${users.length} users`);

        res.send({
            message: 'Users fetched successfully',
            users: users.map(user => ({
                id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
                createdAt: user.createdAt,
                updatedAt: user.updatedAt
            }))
        });
    } catch (error) {
        console.error('❌ Error fetching users:', error);
        res.status(500).send({ message: 'Server error', error: error.message });
    }
});

/**
 * DELETE /auth/user/:id
 * @description Delete user by ID (admin only)
 */
authRouter.delete('/user/:id', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        console.log(`🗑️ Attempting to delete user with ID: ${id}`);

        // Validation: Check if ID is provided
        if (!id) {
            return res.status(400).send({ message: 'User ID is required' });
        }

        // Find user to delete
        const userToDelete = await User.findById(id);
        if (!userToDelete) {
            console.log(`⚠️ User not found: ${id}`);
            return res.status(404).send({ message: 'User not found' });
        }

        // Validation: Cannot delete yourself
        if (userToDelete._id.toString() === req.user._id.toString()) {
            console.log(`⚠️ Admin ${req.user.username} tried to delete themselves`);
            return res.status(400).send({ message: 'You cannot delete yourself' });
        }

        // Validation: Check if this is the last admin
        if (userToDelete.role === 'admin') {
            const adminCount = await User.countDocuments({ role: 'admin' });
            if (adminCount <= 1) {
                console.log('⚠️ Cannot delete the last admin');
                return res.status(400).send({ message: 'Cannot delete the last admin user' });
            }
        }

        // Delete user
        await User.findByIdAndDelete(id);

        console.log(`✅ User deleted: ${userToDelete.username} (${userToDelete.role})`);

        res.send({
            message: 'User deleted successfully',
            deletedUser: {
                id: userToDelete._id,
                username: userToDelete.username,
                role: userToDelete.role
            }
        });
    } catch (error) {
        console.error('❌ Error deleting user:', error);
        res.status(500).send({ message: 'Server error', error: error.message });
    }
});

module.exports = authRouter;
