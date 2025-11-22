const { Schema, model } = require("mongoose");

/**
 * QuizResult Model
 * @description Stores quiz results for each user
 */
const quizResultSchema = new Schema(
    {
        quiz_id: {
            type: Schema.Types.ObjectId,
            ref: 'Quiz',
            required: true
        },
        user_id: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        username: {
            type: String,
            required: true
        },
        score: {
            correct: {
                type: Number,
                required: true,
                default: 0
            },
            total: {
                type: Number,
                required: true
            },
            percentage: {
                type: Number,
                required: true
            }
        },
        // Детальные результаты по каждому вопросу (опционально)
        answers: [{
            question_id: {
                type: Schema.Types.ObjectId,
                ref: 'Questions'
            },
            user_answer_id: {
                type: Schema.Types.ObjectId,
                ref: 'Answer'
            },
            is_correct: {
                type: Boolean,
                required: true
            }
        }],
        completed_at: {
            type: Date,
            default: Date.now
        }
    },
    {
        timestamps: true
    }
);

// Индекс для быстрого поиска результатов по quiz
quizResultSchema.index({ quiz_id: 1, created_at: -1 });

// Индекс для поиска результатов пользователя
quizResultSchema.index({ user_id: 1, quiz_id: 1 });

const QuizResult = model("QuizResult", quizResultSchema);

module.exports = QuizResult;









