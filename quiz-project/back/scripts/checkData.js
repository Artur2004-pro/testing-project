const mongoose = require('mongoose');
const Quiz = require('../models/quiz');
require('dotenv').config();

async function checkData() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB\n');

        const quizCount = await Quiz.countDocuments();
        console.log(`📊 Total quizzes: ${quizCount}\n`);

        if (quizCount > 0) {
            const quizzes = await Quiz.find().limit(5);
            console.log('📝 Quizzes:');
            quizzes.forEach((q, i) => {
                console.log(`  ${i + 1}. ${q.name} (${q.questions?.length || 0} questions)`);
            });
        } else {
            console.log('⚠️ No quizzes found in database!');
            console.log('💡 You need to create quizzes through the admin panel.');
        }

        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    }
}

checkData();




