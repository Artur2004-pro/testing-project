/**
 * Central file for exporting all models
 * @description Simplifies model imports in other parts of the app
 */

const Quiz = require('./quiz');
const Questions = require('./questions');
const Answer = require('./answers');
const User = require('./user');
const QuizResult = require('./quizResult');

module.exports = {
    Quiz,
    Questions,
    Answer,
    User,
    QuizResult
};
