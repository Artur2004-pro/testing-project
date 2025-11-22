const express = require("express");
const connectDB = require("./config/database");
const quizRouter = require("./routes/quiz");
const authRouter = require("./routes/auth");
require('dotenv').config();
const app = express();

const cors = require("cors");

// CORS - must be FIRST middleware!
app.use(cors({
    origin: [
        'http://localhost:5173',      // Development
        'http://localhost:3000',      // Development
        'http://91.98.224.24',        // Production (ваш IP)
        'http://91.98.224.24:5173'    // Если frontend на порту 5173
    ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files - serve uploaded images
app.use('/uploads', express.static('uploads'));

// Request logging
app.use((req, res, next) => {
    console.log(`📨 ${req.method} ${req.url}`);
    next();
});

// Routes
app.use("/auth", authRouter);
app.use("/quiz", quizRouter);

// Base route
app.get("/", (req, res) => {
    res.send({ 
        message: "🎯 Quiz API Server", 
        status: "running",
        database: "MongoDB",
        endpoints: {
            createQuiz: "POST /quiz",
            getQuiz: "GET /quiz/:id",
            getAllQuizzes: "GET /quiz",
            addQuestion: "POST /quiz/:id/question"
        }
    });
});

// Handle non-existent routes
app.use((req, res) => {
    res.status(404).send({ message: "❌ Route not found" });
});

// Error handling
app.use((err, req, res, next) => {
    console.error("💥 Server Error:", err);
    res.status(500).send({ message: "Internal Server Error", error: err.message });
});

// Connect to DB and start server
const PORT = process.env.PORT || 4002;

const startServer = async () => {
    try {
        // Connect to MongoDB
        await connectDB();
        
        // Start server on all network interfaces (0.0.0.0)
        app.listen(PORT, '0.0.0.0', () => {
            console.log(`\n🚀 Server started successfully!`);
            console.log(`📍 Local: http://localhost:${PORT}`);
            console.log(`📍 Network: http://91.98.224.24:${PORT}`);
            console.log(`📚 API available at: /quiz`);
            console.log(`🔐 Auth available at: /auth`);
            console.log(`🗄️ Database: MongoDB`);
            console.log(`✅ CORS enabled for production IP\n`);
        });
    } catch (error) {
        console.error("❌ Server start error:", error);
        process.exit(1);
    }
};

startServer();
