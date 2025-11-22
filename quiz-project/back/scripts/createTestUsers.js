const mongoose = require('mongoose');
const { User } = require('../models');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/quiz_app';

/**
 * Script to create test users
 */
async function createTestUsers() {
    try {
        // Connect to MongoDB
        await mongoose.connect(MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        // Clean old test users (optional)
        await User.deleteMany({ username: { $in: ['admin', 'user', 'testuser'] } });
        console.log('🧹 Old test users deleted');

        // Create Admin
        const admin = await User.create({
            username: 'admin',
            password: 'admin123',
            role: 'admin',
            email: 'admin@quiz.com'
        });
        console.log(`✅ Admin created: ${admin.username}`);

        // Create regular users
        const user1 = await User.create({
            username: 'user',
            password: 'user123',
            role: 'user',
            email: 'user@quiz.com'
        });
        console.log(`✅ User created: ${user1.username}`);

        const user2 = await User.create({
            username: 'testuser',
            password: 'test123',
            role: 'user',
            email: 'test@quiz.com'
        });
        console.log(`✅ User created: ${user2.username}`);

        console.log('\n🎉 All test users created!');
        console.log('\n📋 Login credentials:');
        console.log('┌──────────┬──────────┬─────────┐');
        console.log('│ Username │ Password │ Role    │');
        console.log('├──────────┼──────────┼─────────┤');
        console.log('│ admin    │ admin123 │ admin   │');
        console.log('│ user     │ user123  │ user    │');
        console.log('│ testuser │ test123  │ user    │');
        console.log('└──────────┴──────────┴─────────┘');

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await mongoose.connection.close();
        console.log('\n🔴 Connection closed');
        process.exit(0);
    }
}

createTestUsers();
