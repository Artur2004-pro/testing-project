const mongoose = require('mongoose');
require('dotenv').config();

/**
 * Connect to MongoDB
 * @returns {Promise<void>}
 */
const connectDB = async () => {
    try {
        // Проверка наличия URI
        if (!process.env.MONGODB_URI) {
            throw new Error('MONGODB_URI не найден в переменных окружения. Проверьте файл .env');
        }

        const conn = await mongoose.connect(process.env.MONGODB_URI, {
            // Опции подключения для стабильности
            serverSelectionTimeoutMS: 5000, // Таймаут выбора сервера (5 секунд)
            socketTimeoutMS: 45000, // Таймаут сокета (45 секунд)
        });

        console.log(`✅ MongoDB connected: ${conn.connection.host}`);
        console.log(`📊 Database: ${conn.connection.name}`);
        console.log(`🔌 Connection state: ${conn.connection.readyState === 1 ? 'Connected' : 'Disconnected'}`);
    } catch (error) {
        console.error('❌ MongoDB connection error:', error.message);
        console.error('💡 Убедитесь, что MongoDB запущен локально на порту 27017');
        console.error('💡 Или проверьте правильность MONGODB_URI в файле .env');
        process.exit(1);
    }
};

// Handle connection events
mongoose.connection.on('connected', () => {
    console.log('🔗 Mongoose connected to MongoDB');
});

mongoose.connection.on('error', (err) => {
    console.error('❌ Mongoose connection error:', err);
});

mongoose.connection.on('disconnected', () => {
    console.log('⚠️ Mongoose disconnected from MongoDB');
});

// Graceful shutdown
process.on('SIGINT', async () => {
    await mongoose.connection.close();
    console.log('🔴 MongoDB connection closed (app terminated)');
    process.exit(0);
});

module.exports = connectDB;
