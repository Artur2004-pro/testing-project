const mongoose = require('mongoose');

/**
 * Quiz Schema
 * @description Main model for storing quiz information
 */
const quizSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Quiz name is required'],
        trim: true,
        unique: true,
        maxlength: [200, 'Name must not exceed 200 characters']
    },
    description: {
        type: String,
        required: [true, 'Quiz description is required'],
        trim: true,
        maxlength: [1000, 'Description must not exceed 1000 characters']
    },
    difficulty: {
        type: String,
        enum: ['easy', 'medium', 'hard', 'legend'],
        default: 'medium',
        lowercase: true
    },
    imageUrl: {
        type: String,
        trim: true,
        default: null
    }
}, {
    timestamps: true, // Automatically adds createdAt and updatedAt
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Virtual field for getting questions
quizSchema.virtual('questions', {
    ref: 'Questions',
    localField: '_id',
    foreignField: 'quiz_id'
});

// Indexes for search optimization
quizSchema.index({ name: 1 });
quizSchema.index({ createdAt: -1 });

// Middleware: delete related questions when deleting quiz
quizSchema.pre('remove', async function(next) {
    console.log(`🗑️ Deleting questions for quiz: ${this.name}`);
    await this.model('Questions').deleteMany({ quiz_id: this._id });
    next();
});

const Quiz = mongoose.model('Quiz', quizSchema);

module.exports = Quiz;
