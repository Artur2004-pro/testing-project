const express = require("express");
const quizRouter = express.Router();
const { Quiz, Questions, Answer, QuizResult } = require("../models");
const { authenticateToken, requireAdmin } = require("../middleware/auth");
const upload = require("../middleware/upload");

/**
 * POST /quiz/upload-image
 * @description Upload quiz image (admin only)
 */
quizRouter.post("/upload-image", authenticateToken, requireAdmin, upload.single('image'), async (req, res) => {
    try {
        console.log("🖼️ Upload image request received");
        console.log("📁 File info:", req.file ? req.file.filename : 'NO FILE');

        if (!req.file) {
            console.log("❌ No file in request");
            return res.status(400).send({ message: "No image file provided" });
        }

        const imageUrl = `/uploads/quiz-images/${req.file.filename}`;
        console.log("✅ Image uploaded successfully!");
        console.log("📍 Image URL:", imageUrl);
        console.log("📂 Saved to:", req.file.path);

        res.status(200).send({ 
            message: "Image uploaded successfully", 
            imageUrl: imageUrl 
        });
    } catch (error) {
        console.error("❌ Error uploading image:", error);
        res.status(500).send({ message: "Image upload failed", error: error.message });
    }
});

quizRouter.post("/", authenticateToken, requireAdmin, async (req, res) => {
    try {
        console.log("📝 Create quiz request:", req.body);

        if (!req.body) {
            return res.status(400).send({ message: "Missing fields..." });
        }

        const { name, description, difficulty, imageUrl } = req.body;

        if (!name || !name.trim() || !description || !description.trim()) {
            return res.status(400).send({ message: "Please fill all the fields" });
        }

        // Validate difficulty
        const validDifficulties = ['easy', 'medium', 'hard', 'legend'];
        if (difficulty && !validDifficulties.includes(difficulty.toLowerCase())) {
            return res.status(400).send({ message: "Invalid difficulty level" });
        }

        // Check if quiz with this name exists
        const found = await Quiz.findOne({ name });
        if (found) {
            console.log("⚠️ Quiz with this name already exists");
            return res.status(400).send({ message: "Please use another name for the quiz" });
        }

        // Create quiz
        const quiz = await Quiz.create({ 
            name, 
            description,
            difficulty: difficulty || 'medium',
            imageUrl: imageUrl || null
        });
        console.log("✅ Quiz created successfully!");
        console.log("📋 Quiz ID:", quiz._id);
        console.log("🎯 Difficulty:", quiz.difficulty);
        console.log("🖼️ Image URL:", imageUrl || 'No image');
        console.log("📊 Full quiz object:", JSON.stringify(quiz, null, 2));
        
        res.status(201).send({ message: "created", quiz });
    } catch (error) {
        console.error("❌ Error creating quiz:", error);
        res.status(500).send({ message: "Server error", error: error.message });
    }
});

/**
 * POST /quiz/:id/question
 * @description Add question with answers to quiz (admin only)
 */
quizRouter.post("/:id/question", authenticateToken, requireAdmin, async (req, res) => {
    try {
        console.log("📝 Add question to quiz request:", req.params.id);

        if (!req.body) {
            return res.status(400).send({ message: "Missing Fields..." });
        }

        const { id } = req.params;
        const { text, answers = [], imageUrl } = req.body;

        // Check if quiz exists
        const found = await Quiz.findById(id);
        if (!found) {
            console.log("⚠️ Quiz not found:", id);
            return res.status(404).send({ message: "Quiz not found" });
        }

        if (!text || !text.trim()) {
            return res.status(400).send({ message: "Please fill the content of the question" });
        }

        // Create question
        const question = await Questions.create({ 
            text, 
            quiz_id: id,
            imageUrl: imageUrl || null
        });
        console.log("✅ Question created:", question._id);
        console.log("🖼️ Question image:", imageUrl || 'No image');

        // Create answers
        for (let answer of answers) {
            await Answer.create({
                text: answer.text,
                is_correct: Boolean(answer.is_correct),
                question_id: question._id
            });
        }
        console.log(`✅ Created ${answers.length} answers for question`);

        res.status(201).send({ message: "Question has been added successfully" });
    } catch (error) {
        console.error("❌ Error adding question:", error);
        res.status(500).send({ message: "Server error", error: error.message });
    }
});

/**
 * GET /quiz/:id
 * @description Get quiz with all questions and answers
 */
quizRouter.get("/:id", async (req, res) => {
    try {
        console.log("🔍 Get quiz request:", req.params.id);

        const { id } = req.params;

        // Get quiz with questions and answers
        const quiz = await Quiz.findById(id);
        
        if (!quiz) {
            console.log("⚠️ Quiz not found:", id);
            return res.status(404).send({ message: "Quiz not found" });
        }

        // Get questions with answers
        const questions = await Questions.find({ quiz_id: id });
        
        // For each question get answers (without is_correct field)
        const questionsWithAnswers = await Promise.all(
            questions.map(async (question) => {
                const answers = await Answer.find({ question_id: question._id })
                    .select('-is_correct'); // Exclude is_correct field
                
                return {
                    _id: question._id,
                    text: question.text,
                    quiz_id: question.quiz_id,
                    imageUrl: question.imageUrl,
                    createdAt: question.createdAt,
                    updatedAt: question.updatedAt,
                    answers: answers
                };
            })
        );

        const quizData = {
            _id: quiz._id,
            name: quiz.name,
            description: quiz.description,
            difficulty: quiz.difficulty,
            imageUrl: quiz.imageUrl,
            createdAt: quiz.createdAt,
            updatedAt: quiz.updatedAt,
            questions: questionsWithAnswers
        };

        console.log(`✅ Quiz found: ${quiz.name} (${questionsWithAnswers.length} questions)`);
        console.log(`🖼️ Quiz Image: ${quiz.imageUrl || 'No image'}`);
        console.log(`🖼️ Questions with images: ${questionsWithAnswers.filter(q => q.imageUrl).length}`);
        if (questionsWithAnswers.length > 0 && questionsWithAnswers[0].imageUrl) {
            console.log(`📸 Sample question image: ${questionsWithAnswers[0].imageUrl}`);
        }
        return res.send({ quiz: quizData });
    } catch (error) {
        console.error("❌ Error getting quiz:", error);
        res.status(500).send({ message: "Server error", error: error.message });
    }
});

/**
 * GET /quiz
 * @description Get all quizzes with questions count
 */
quizRouter.get("/", async (req, res) => {
    try {
        console.log("🔍 Get all quizzes request");

        const quizzes = await Quiz.find().sort({ createdAt: -1 });
        
        // Add questions count for each quiz
        const quizzesWithCount = await Promise.all(
            quizzes.map(async (quiz) => {
                const questionsCount = await Questions.countDocuments({ quiz_id: quiz._id });
                
                return {
                    _id: quiz._id,
                    name: quiz.name,
                    description: quiz.description,
                    difficulty: quiz.difficulty,
                    imageUrl: quiz.imageUrl,
                    createdAt: quiz.createdAt,
                    updatedAt: quiz.updatedAt,
                    questions: [], // Empty array to maintain type consistency
                    questionsCount: questionsCount // Add count field
                };
            })
        );
        
        console.log(`✅ Found ${quizzesWithCount.length} quizzes`);
        console.log(`📊 Sample quiz:`, quizzesWithCount[0] || 'No quizzes');
        return res.send({ quizzes: quizzesWithCount });
    } catch (error) {
        console.error("❌ Error getting quizzes:", error);
        res.status(500).send({ message: "Server error", error: error.message });
    }
});

/**
 * DELETE /quiz/:id
 * @description Delete quiz with all questions and answers (admin only)
 */
quizRouter.delete("/:id", authenticateToken, requireAdmin, async (req, res) => {
    try {
        console.log("🗑️ Delete quiz request:", req.params.id);

        const { id } = req.params;

        // Check if quiz exists
        const quiz = await Quiz.findById(id);
        if (!quiz) {
            console.log("⚠️ Quiz not found:", id);
            return res.status(404).send({ message: "Quiz not found" });
        }

        // Get all questions of quiz
        const questions = await Questions.find({ quiz_id: id });
        console.log(`📝 Found ${questions.length} questions to delete`);

        // Delete all answers for each question
        for (let question of questions) {
            const deletedAnswers = await Answer.deleteMany({ question_id: question._id });
            console.log(`🗑️ Deleted ${deletedAnswers.deletedCount} answers for question ${question._id}`);
        }

        // Delete all questions of quiz
        const deletedQuestions = await Questions.deleteMany({ quiz_id: id });
        console.log(`🗑️ Deleted ${deletedQuestions.deletedCount} questions`);

        // Delete quiz itself
        await Quiz.findByIdAndDelete(id);
        console.log(`✅ Quiz "${quiz.name}" successfully deleted`);

        res.send({ 
            message: "Quiz deleted successfully", 
            deleted: {
                quiz: quiz.name,
                questions: deletedQuestions.deletedCount,
                answers: questions.length
            }
        });
    } catch (error) {
        console.error("❌ Error deleting quiz:", error);
        res.status(500).send({ message: "Server error", error: error.message });
    }
});

/**
 * PUT /quiz/:id
 * @description Update quiz information (name, description, difficulty, imageUrl) (admin only)
 */
quizRouter.put("/:id", authenticateToken, requireAdmin, async (req, res) => {
    try {
        console.log("✏️ Update quiz request:", req.params.id);

        const { id } = req.params;
        const { name, description, difficulty, imageUrl } = req.body;

        // Check if quiz exists
        const quiz = await Quiz.findById(id);
        if (!quiz) {
            console.log("⚠️ Quiz not found:", id);
            return res.status(404).send({ message: "Quiz not found" });
        }

        // Validate input
        if (name !== undefined) {
            if (!name || !name.trim()) {
                return res.status(400).send({ message: "Quiz name cannot be empty" });
            }
            // Check if another quiz with this name exists
            const existingQuiz = await Quiz.findOne({ name: name.trim(), _id: { $ne: id } });
            if (existingQuiz) {
                return res.status(400).send({ message: "A quiz with this name already exists" });
            }
            quiz.name = name.trim();
        }

        if (description !== undefined) {
            if (!description || !description.trim()) {
                return res.status(400).send({ message: "Quiz description cannot be empty" });
            }
            quiz.description = description.trim();
        }

        if (difficulty !== undefined) {
            const validDifficulties = ['easy', 'medium', 'hard', 'legend'];
            if (!validDifficulties.includes(difficulty.toLowerCase())) {
                return res.status(400).send({ message: "Invalid difficulty level" });
            }
            quiz.difficulty = difficulty.toLowerCase();
        }

        if (imageUrl !== undefined) {
            quiz.imageUrl = imageUrl || null;
        }

        await quiz.save();
        console.log("✅ Quiz updated successfully");
        console.log("🖼️ Quiz image:", quiz.imageUrl || 'No image');

        res.send({
            message: "Quiz updated successfully",
            quiz: {
                _id: quiz._id,
                name: quiz.name,
                description: quiz.description,
                difficulty: quiz.difficulty,
                imageUrl: quiz.imageUrl,
                updatedAt: quiz.updatedAt
            }
        });
    } catch (error) {
        console.error("❌ Error updating quiz:", error);
        res.status(500).send({ message: "Server error", error: error.message });
    }
});

/**
 * PUT /quiz/:quizId/question/:questionId
 * @description Update question and its answers (admin only)
 */
quizRouter.put("/:quizId/question/:questionId", authenticateToken, requireAdmin, async (req, res) => {
    try {
        console.log("✏️ Update question request:", req.params.questionId);

        const { quizId, questionId } = req.params;
        const { text, answers, imageUrl } = req.body;

        // Validate input
        if (!text || !text.trim()) {
            return res.status(400).send({ message: "Question text is required" });
        }

        if (!answers || !Array.isArray(answers) || answers.length < 2) {
            return res.status(400).send({ message: "At least 2 answers are required" });
        }

        // Check if at least one answer is correct
        const hasCorrectAnswer = answers.some(a => a.is_correct);
        if (!hasCorrectAnswer) {
            return res.status(400).send({ message: "At least one answer must be correct" });
        }

        // Check if quiz exists
        const quiz = await Quiz.findById(quizId);
        if (!quiz) {
            console.log("⚠️ Quiz not found:", quizId);
            return res.status(404).send({ message: "Quiz not found" });
        }

        // Check if question exists
        const question = await Questions.findById(questionId);
        if (!question) {
            console.log("⚠️ Question not found:", questionId);
            return res.status(404).send({ message: "Question not found" });
        }

        // Update question text and image
        question.text = text;
        question.imageUrl = imageUrl || null;
        await question.save();
        console.log("✅ Question updated");
        console.log("🖼️ Question image:", imageUrl || 'No image');

        // Delete old answers
        await Answer.deleteMany({ question_id: questionId });
        console.log("🗑️ Old answers deleted");

        // Create new answers
        for (let answer of answers) {
            await Answer.create({
                text: answer.text,
                is_correct: Boolean(answer.is_correct),
                question_id: questionId
            });
        }
        console.log(`✅ Created ${answers.length} new answers`);

        res.send({ 
            message: "Question updated successfully",
            question: {
                _id: question._id,
                text: question.text,
                quiz_id: question.quiz_id
            }
        });
    } catch (error) {
        console.error("❌ Error updating question:", error);
        res.status(500).send({ message: "Server error", error: error.message });
    }
});

/**
 * DELETE /quiz/:quizId/question/:questionId
 * @description Delete specific question with all answers (admin only)
 */
quizRouter.delete("/:quizId/question/:questionId", authenticateToken, requireAdmin, async (req, res) => {
    try {
        console.log("🗑️ Delete question request:", req.params.questionId);

        const { quizId, questionId } = req.params;

        // Check if quiz exists
        const quiz = await Quiz.findById(quizId);
        if (!quiz) {
            console.log("⚠️ Quiz not found:", quizId);
            return res.status(404).send({ message: "Quiz not found" });
        }

        // Check if question exists
        const question = await Questions.findById(questionId);
        if (!question) {
            console.log("⚠️ Question not found:", questionId);
            return res.status(404).send({ message: "Question not found" });
        }

        // Delete all answers for this question
        const deletedAnswers = await Answer.deleteMany({ question_id: questionId });
        console.log(`🗑️ Deleted ${deletedAnswers.deletedCount} answers`);

        // Delete the question
        await Questions.findByIdAndDelete(questionId);
        console.log(`✅ Question deleted successfully`);

        res.send({ 
            message: "Question deleted successfully",
            deleted: {
                question: question.text,
                answers: deletedAnswers.deletedCount
            }
        });
    } catch (error) {
        console.error("❌ Error deleting question:", error);
        res.status(500).send({ message: "Server error", error: error.message });
    }
});

/**
 * GET /quiz/:id/results
 * @description Get all results for a quiz (admin only)
 */
quizRouter.get("/:id/results", authenticateToken, requireAdmin, async (req, res) => {
    try {
        console.log("📊 Get quiz results request:", req.params.id);

        const { id } = req.params;

        // Check if quiz exists
        const quiz = await Quiz.findById(id);
        if (!quiz) {
            console.log("⚠️ Quiz not found:", id);
            return res.status(404).send({ message: "Quiz not found" });
        }

        // Get all results for this quiz, sorted by score (descending)
        const results = await QuizResult.find({ quiz_id: id })
            .sort({ 'score.percentage': -1, completed_at: -1 })
            .select('-answers'); // Exclude detailed answers for list view

        console.log(`✅ Found ${results.length} results for quiz: ${quiz.name}`);

        res.send({
            quiz: {
                _id: quiz._id,
                name: quiz.name,
                description: quiz.description
            },
            results: results,
            stats: {
                totalAttempts: results.length,
                averageScore: results.length > 0 
                    ? Math.round(results.reduce((sum, r) => sum + r.score.percentage, 0) / results.length)
                    : 0,
                highestScore: results.length > 0 ? results[0].score.percentage : 0
            }
        });
    } catch (error) {
        console.error("❌ Error getting quiz results:", error);
        res.status(500).send({ message: "Server error", error: error.message });
    }
});

/**
 * POST /quiz/:id/submit
 * @description Check answers, save results and return score
 */
quizRouter.post("/:id/submit", authenticateToken, async (req, res) => {
    try {
        console.log("🎯 Submit quiz request:", req.params.id, "by user:", req.user.id);

        const { id } = req.params;
        const { answers: userAnswers } = req.body; // { questionId: answerId, ... }

        if (!userAnswers || typeof userAnswers !== 'object') {
            return res.status(400).send({ message: "Invalid answers format" });
        }

        // Get quiz
        const quiz = await Quiz.findById(id);
        if (!quiz) {
            console.log("⚠️ Quiz not found:", id);
            return res.status(404).send({ message: "Quiz not found" });
        }

        // Get all questions
        const questions = await Questions.find({ quiz_id: id });
        
        // Check each answer
        const results = await Promise.all(
            questions.map(async (question) => {
                const userAnswerId = userAnswers[question._id.toString()];
                
                // Get all answers for this question
                const allAnswers = await Answer.find({ question_id: question._id });
                
                // Find correct answer
                const correctAnswer = allAnswers.find(a => a.is_correct);
                
                // Check if user's answer is correct
                const isCorrect = userAnswerId === correctAnswer?._id.toString();
                
                return {
                    questionId: question._id,
                    questionText: question.text,
                    userAnswerId: userAnswerId,
                    correctAnswerId: correctAnswer?._id,
                    isCorrect: isCorrect,
                    answers: allAnswers.map(a => ({
                        _id: a._id,
                        text: a.text,
                        is_correct: a.is_correct
                    }))
                };
            })
        );

        const correctCount = results.filter(r => r.isCorrect).length;
        const totalQuestions = results.length;
        const percentage = Math.round((correctCount / totalQuestions) * 100);

        // Save result to database
        const quizResult = await QuizResult.create({
            quiz_id: id,
            user_id: req.user.id,
            username: req.user.username,
            score: {
                correct: correctCount,
                total: totalQuestions,
                percentage: percentage
            },
            answers: results.map(r => ({
                question_id: r.questionId,
                user_answer_id: r.userAnswerId,
                is_correct: r.isCorrect
            })),
            completed_at: new Date()
        });

        console.log(`✅ Quiz result saved: ${correctCount}/${totalQuestions} correct (${percentage}%)`);

        res.send({
            message: "Quiz submitted successfully",
            resultId: quizResult._id,
            score: {
                correct: correctCount,
                total: totalQuestions,
                percentage: percentage
            },
            results: results
        });
    } catch (error) {
        console.error("❌ Error submitting quiz:", error);
        res.status(500).send({ message: "Server error", error: error.message });
    }
});

module.exports = quizRouter;
