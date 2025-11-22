const mongoose = require('mongoose');

/**
 * Questions Schema
 * @description Model for storing quiz questions
 */
const questionsSchema = new mongoose.Schema({
    text: {
        type: String,
        required: [true, 'Question text is required'],
        trim: true,
        maxlength: [500, 'Question must not exceed 500 characters']
    },
    quiz_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Quiz',
        required: [true, 'Quiz ID is required']
    },
    imageUrl: {
        type: String,
        trim: true,
        default: null
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Virtual field for getting answers
questionsSchema.virtual('answers', {
    ref: 'Answer',
    localField: '_id',
    foreignField: 'question_id'
});

// Indexes
questionsSchema.index({ quiz_id: 1 });
questionsSchema.index({ createdAt: -1 });

// Middleware: delete related answers when deleting question
questionsSchema.pre('remove', async function(next) {
    console.log(`🗑️ Deleting answers for question: ${this.text}`);
    await this.model('Answer').deleteMany({ question_id: this._id });
    next();
});

const Questions = mongoose.model('Questions', questionsSchema);

module.exports = Questions;
