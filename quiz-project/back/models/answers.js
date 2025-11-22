const mongoose = require('mongoose');

/**
 * Answer Schema
 * @description Model for storing answer options for questions
 */
const answerSchema = new mongoose.Schema({
    text: {
        type: String,
        required: [true, 'Answer text is required'],
        trim: true,
        maxlength: [300, 'Answer must not exceed 300 characters']
    },
    is_correct: {
        type: Boolean,
        default: false,
        required: true
    },
    question_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Questions',
        required: [true, 'Question ID is required']
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Indexes
answerSchema.index({ question_id: 1 });
answerSchema.index({ is_correct: 1 });

// Method to check if answer is correct
answerSchema.methods.checkCorrect = function() {
    return this.is_correct;
};

// Static method to get all correct answers for a question
answerSchema.statics.getCorrectAnswers = function(questionId) {
    return this.find({ question_id: questionId, is_correct: true });
};

const Answer = mongoose.model('Answer', answerSchema);

module.exports = Answer;
