const mongoose = require('mongoose');
const { User } = require('../models');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/quiz_app';

/**
 * Script to create a new admin user
 * Usage: node scripts/createAdmin.js [username] [password]
 */
async function createAdmin() {
    try {
        // Get username and password from command line arguments or use defaults
        const username = process.argv[2] || 'admin2';
        const password = process.argv[3] || 'admin123';

        // Connect to MongoDB
        await mongoose.connect(MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        // Check if user already exists
        const existingUser = await User.findOne({ username });
        if (existingUser) {
            console.log(`⚠️ User "${username}" already exists!`);
            console.log(`💡 Try with a different username or delete the existing user first.`);
            await mongoose.connection.close();
            process.exit(1);
        }

        // Create admin user
        const admin = await User.create({
            username,
            password,
            role: 'admin',
            email: `${username}@quiz.com`
        });

        console.log('\n✅ Admin user created successfully!');
        console.log('\n📋 Admin credentials:');
        console.log('┌──────────┬──────────┬─────────┐');
        console.log('│ Username │ Password │ Role    │');
        console.log('├──────────┼──────────┼─────────┤');
        console.log(`│ ${username.padEnd(8)} │ ${password.padEnd(8)} │ admin   │`);
        console.log('└──────────┴──────────┴─────────┘');
        console.log(`\n📧 Email: ${admin.email}`);
        console.log(`🆔 ID: ${admin._id}`);

    } catch (error) {
        console.error('❌ Error creating admin:', error.message);
        if (error.code === 11000) {
            console.error('💡 This username already exists. Try a different username.');
        }
    } finally {
        await mongoose.connection.close();
        console.log('\n🔴 Connection closed');
        process.exit(0);
    }
}

createAdmin();

