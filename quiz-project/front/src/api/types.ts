
export enum UserRole {
    USER = 'user',
    ADMIN = 'admin'
}

export enum QuizStatus {
    DRAFT = 'draft',
    PUBLISHED = 'published',
    ARCHIVED = 'archived'
}

export enum QuizDifficulty {
    EASY = 'easy',
    MEDIUM = 'medium',
    HARD = 'hard',
    LEGEND = 'legend'
}

// ============================================
// Base Types
// ============================================

export type BaseEntity = {
    readonly _id: string;
    readonly createdAt?: string;
    readonly updatedAt?: string;
}

// ============================================
// Quiz Types
// ============================================

export type Quiz = BaseEntity & {
    name: string;
    description: string;
    questions?: Question[];
    questionsCount?: number;
    status?: QuizStatus;
    difficulty?: QuizDifficulty | string;
    imageUrl?: string | null;
}

export type Question = BaseEntity & {
    text: string;
    quiz_id?: string;
    answers: Answer[];
    imageUrl?: string | null;
}

export type Answer = Partial<BaseEntity> & {
    text: string;
    is_correct: boolean | number;
    question_id?: string;
}

// ============================================
// Quiz Result Types
// ============================================

export type QuizResultScore = {
    correct: number;
    total: number;
    percentage: number;
}

export type QuizResult = BaseEntity & {
    quiz_id: string;
    user_id: string;
    username: string;
    score: QuizResultScore;
    completed_at: string;
}

export type QuizResultsStats = {
    totalAttempts: number;
    averageScore: number;
    highestScore: number;
}

export type QuizResultsResponse = {
    quiz: {
        _id: string;
        name: string;
        description: string;
    };
    results: QuizResult[];
    stats: QuizResultsStats;
}

// ============================================
// Auth Types
// ============================================

export type User = {
    readonly id: string;
    username: string;
    role: UserRole;
    email?: string;
    readonly createdAt?: string;
    readonly updatedAt?: string;
}

export type AuthResponse = {
    message: string;
    token: string;
    user: User;
}

export type LoginRequest = {
    username: string;
    password: string;
}

export type RegisterRequest = LoginRequest & {
    email?: string;
}

export type UsersResponse = {
    message: string;
    users: User[];
}

export type DeleteUserResponse = {
    message: string;
    deletedUser: {
        id: string;
        username: string;
        role: string;
    };
}

// ============================================
// API Response Types
// ============================================

export type ApiResponse<T> = {
    message?: string;
    data?: T;
    error?: string;
}

export type QuizzesResponse = {
    quizzes: Quiz[];
}

export type QuizResponse = {
    quiz: Quiz;
}

export type DeleteResponse = {
    message: string;
    deleted: {
        quiz: string;
        questions: number;
        answers: number;
    };
}

// ============================================
// Error Types
// ============================================

export type ApiError = {
    message: string;
    error?: string;
    statusCode?: number;
}

// ============================================
// Utility Types
// ============================================

// Для создания новой викторины (без _id, timestamps)
export type CreateQuizDto = Omit<Quiz, '_id' | 'createdAt' | 'updatedAt' | 'questions'>;

// Для обновления викторины (все поля опциональны)
export type UpdateQuizDto = Partial<CreateQuizDto>;

// Для создания нового вопроса
export type CreateQuestionDto = Omit<Question, '_id' | 'createdAt' | 'updatedAt' | 'answers'> & {
    answers: Omit<Answer, '_id' | 'question_id' | 'createdAt' | 'updatedAt'>[];
};

// Для создания нового пользователя
export type CreateUserDto = Omit<User, 'id'>;

// Викторина без вопросов (для списка)
export type QuizPreview = Omit<Quiz, 'questions'> & {
    questionsCount?: number;
};

// ============================================
// Type Guards (функции для проверки типов)
// ============================================

export const isUser = (obj: any): obj is User => {
    return (
        typeof obj === 'object' &&
        obj !== null &&
        typeof obj.id === 'string' &&
        typeof obj.username === 'string' &&
        (obj.role === UserRole.USER || obj.role === UserRole.ADMIN)
    );
};

export const isAdmin = (user: User | null): boolean => {
    return user?.role === UserRole.ADMIN;
};

export const isQuiz = (obj: any): obj is Quiz => {
    return (
        typeof obj === 'object' &&
        obj !== null &&
        typeof obj._id === 'string' &&
        typeof obj.name === 'string' &&
        typeof obj.description === 'string'
    );
};

export const isQuestion = (obj: any): obj is Question => {
    return (
        typeof obj === 'object' &&
        obj !== null &&
        typeof obj._id === 'string' &&
        typeof obj.text === 'string' &&
        Array.isArray(obj.answers)
    );
};

// ============================================
// Helper Functions (вспомогательные функции)
// ============================================

/**
 * Создает пустую викторину
 */
export const createEmptyQuiz = (): CreateQuizDto => ({
    name: '',
    description: ''
});

/**
 * Создает пустой вопрос
 */
export const createEmptyQuestion = (): Omit<Question, '_id' | 'createdAt' | 'updatedAt'> => ({
    text: '',
    answers: []
});

/**
 * Создает пустой ответ
 */
export const createEmptyAnswer = (): Omit<Answer, '_id' | 'question_id' | 'createdAt' | 'updatedAt'> => ({
    text: '',
    is_correct: false
});

/**
 * Проверяет, является ли викторина валидной
 */
export const isValidQuiz = (quiz: Partial<Quiz>): quiz is Quiz => {
    return !!(
        quiz._id &&
        quiz.name &&
        quiz.name.trim().length > 0 &&
        quiz.description &&
        quiz.description.trim().length > 0
    );
};

/**
 * Проверяет, является ли вопрос валидным
 */
export const isValidQuestion = (question: Partial<Question>): boolean => {
    return !!(
        question.text &&
        question.text.trim().length > 0 &&
        question.answers &&
        question.answers.length >= 2
    );
};

/**
 * Подсчитывает количество правильных ответов
 */
export const countCorrectAnswers = (answers: Answer[]): number => {
    return answers.filter(answer => 
        typeof answer.is_correct === 'boolean' 
            ? answer.is_correct 
            : answer.is_correct === 1
    ).length;
};

/**
 * Получает правильные ответы
 */
export const getCorrectAnswers = (answers: Answer[]): Answer[] => {
    return answers.filter(answer => 
        typeof answer.is_correct === 'boolean' 
            ? answer.is_correct 
            : answer.is_correct === 1
    );
};

/**
 * Форматирует дату
 */
export const formatDate = (dateString?: string): string => {
    if (!dateString) return 'N/A';
    
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
};

/**
 * Получает превью викторины (без вопросов)
 */
export const getQuizPreview = (quiz: Quiz): QuizPreview => {
    const { questions, ...rest } = quiz;
    return {
        ...rest,
        questionsCount: questions?.length || 0
    };
};

/**
 * Конвертирует number в boolean для is_correct
 */
export const normalizeIsCorrect = (value: boolean | number): boolean => {
    return typeof value === 'boolean' ? value : value === 1;
};

// ============================================
// Validation Functions
// ============================================

export const validateUsername = (username: string): string | null => {
    if (!username || username.trim().length < 3) {
        return 'Username must be at least 3 characters';
    }
    if (username.length > 30) {
        return 'Username must not exceed 30 characters';
    }
    return null;
};

export const validatePassword = (password: string): string | null => {
    if (!password || password.length < 6) {
        return 'Password must be at least 6 characters';
    }
    return null;
};

export const validateEmail = (email: string): string | null => {
    if (!email) return null; // Email is optional
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return 'Invalid email format';
    }
    return null;
};
