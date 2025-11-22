/**
 * API Module
 * @description Централизованный экспорт API компонентов
 */

// Axios instance
export { Axios, API_BASE_URL } from './api';

// Enums
export { UserRole, QuizStatus } from './types';

// Types
export type {
    BaseEntity,
    Quiz,
    Question,
    Answer,
    User,
    AuthResponse,
    LoginRequest,
    RegisterRequest,
    ApiResponse,
    QuizzesResponse,
    QuizResponse,
    DeleteResponse,
    ApiError,
    CreateQuizDto,
    UpdateQuizDto,
    CreateQuestionDto,
    CreateUserDto,
    QuizPreview,
    UsersResponse,
    DeleteUserResponse
} from './types';

// Type Guards
export {
    isUser,
    isAdmin,
    isQuiz,
    isQuestion
} from './types';

// Helper Functions
export {
    createEmptyQuiz,
    createEmptyQuestion,
    createEmptyAnswer,
    isValidQuiz,
    isValidQuestion,
    countCorrectAnswers,
    getCorrectAnswers,
    formatDate,
    getQuizPreview,
    normalizeIsCorrect
} from './types';

// Validation Functions
export {
    validateUsername,
    validatePassword,
    validateEmail
} from './types';

// User API
export {
    getAllUsers,
    deleteUser
} from './userApi';
