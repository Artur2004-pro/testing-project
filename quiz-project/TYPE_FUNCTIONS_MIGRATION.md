# 🔧 Миграция на функциональный подход типов

## ✅ Что изменено:

### **1. `interface` → `type`**

**Было:**
```typescript
export interface IQuiz {
    _id: string;
    name: string;
}
```

**Стало:**
```typescript
export type Quiz = {
    readonly _id: string;
    name: string;
}
```

**Преимущества:**
- ✅ Более гибкий (можно использовать union, intersection)
- ✅ Современный подход TypeScript
- ✅ Лучше для композиции типов
- ✅ Поддержка mapped types

---

### **2. Добавлены Enums**

```typescript
export enum UserRole {
    USER = 'user',
    ADMIN = 'admin'
}

export enum QuizStatus {
    DRAFT = 'draft',
    PUBLISHED = 'published',
    ARCHIVED = 'archived'
}
```

**Использование:**
```typescript
const user: User = {
    role: UserRole.ADMIN  // Автокомплит!
};
```

---

### **3. Композиция типов через `&`**

```typescript
export type BaseEntity = {
    readonly _id: string;
    readonly createdAt?: string;
    readonly updatedAt?: string;
}

export type Quiz = BaseEntity & {
    name: string;
    description: string;
}
```

---

### **4. Utility Types**

#### **CreateQuizDto** - для создания:
```typescript
export type CreateQuizDto = Omit<Quiz, '_id' | 'createdAt' | 'updatedAt'>;

const newQuiz: CreateQuizDto = {
    name: 'New Quiz',
    description: 'Description'
};
```

#### **UpdateQuizDto** - для обновления:
```typescript
export type UpdateQuizDto = Partial<CreateQuizDto>;

const update: UpdateQuizDto = {
    name: 'New Name'  // Только то, что нужно обновить
};
```

#### **QuizPreview** - для списка:
```typescript
export type QuizPreview = Omit<Quiz, 'questions'> & {
    questionsCount?: number;
};
```

---

### **5. Type Guards (функции проверки типов)**

```typescript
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
```

**Использование:**
```typescript
if (isUser(data)) {
    // TypeScript знает, что data это User
    console.log(data.username);
}

if (isAdmin(user)) {
    // Показать admin функции
}
```

---

### **6. Helper Functions (вспомогательные)**

#### **Создание пустых объектов:**
```typescript
export const createEmptyQuiz = (): CreateQuizDto => ({
    name: '',
    description: ''
});

export const createEmptyQuestion = () => ({
    text: '',
    answers: []
});

export const createEmptyAnswer = () => ({
    text: '',
    is_correct: false
});
```

**Использование:**
```typescript
const [quiz, setQuiz] = useState(createEmptyQuiz());
const [question, setQuestion] = useState(createEmptyQuestion());
```

#### **Валидация:**
```typescript
export const isValidQuiz = (quiz: Partial<Quiz>): quiz is Quiz => {
    return !!(
        quiz._id &&
        quiz.name &&
        quiz.name.trim().length > 0 &&
        quiz.description &&
        quiz.description.trim().length > 0
    );
};
```

**Использование:**
```typescript
if (isValidQuiz(quiz)) {
    await submitQuiz(quiz);  // TypeScript знает, что quiz валиден
}
```

#### **Работа с ответами:**
```typescript
export const countCorrectAnswers = (answers: Answer[]): number => {
    return answers.filter(a => normalizeIsCorrect(a.is_correct)).length;
};

export const getCorrectAnswers = (answers: Answer[]): Answer[] => {
    return answers.filter(a => normalizeIsCorrect(a.is_correct));
};
```

**Использование:**
```typescript
const correctCount = countCorrectAnswers(question.answers);
const correctOnes = getCorrectAnswers(question.answers);
```

#### **Форматирование:**
```typescript
export const formatDate = (dateString?: string): string => {
    if (!dateString) return 'N/A';
    
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
};
```

**Использование:**
```typescript
<p>{formatDate(quiz.createdAt)}</p>  // "8 ноя 2025"
```

---

### **7. Validation Functions**

```typescript
export const validateUsername = (username: string): string | null => {
    if (!username || username.trim().length < 3) {
        return 'Username must be at least 3 characters';
    }
    if (username.length > 30) {
        return 'Username must not exceed 30 characters';
    }
    return null;
};
```

**Использование:**
```typescript
const error = validateUsername(username);
if (error) {
    setError(error);
    return;
}
```

---

## 📦 Полный список функций:

### **Type Guards:**
- ✅ `isUser(obj)` - проверка User
- ✅ `isAdmin(user)` - проверка admin роли
- ✅ `isQuiz(obj)` - проверка Quiz
- ✅ `isQuestion(obj)` - проверка Question

### **Helpers:**
- ✅ `createEmptyQuiz()` - пустая викторина
- ✅ `createEmptyQuestion()` - пустой вопрос
- ✅ `createEmptyAnswer()` - пустой ответ
- ✅ `isValidQuiz(quiz)` - валидация викторины
- ✅ `isValidQuestion(question)` - валидация вопроса
- ✅ `countCorrectAnswers(answers)` - подсчет правильных
- ✅ `getCorrectAnswers(answers)` - получить правильные
- ✅ `formatDate(date)` - форматирование даты
- ✅ `getQuizPreview(quiz)` - превью без вопросов
- ✅ `normalizeIsCorrect(value)` - нормализация boolean

### **Validation:**
- ✅ `validateUsername(username)` - валидация username
- ✅ `validatePassword(password)` - валидация пароля
- ✅ `validateEmail(email)` - валидация email

---

## 🎯 Примеры использования:

### **1. Создание викторины:**
```typescript
import { createEmptyQuiz, CreateQuizDto } from '@/api';

const [quiz, setQuiz] = useState<CreateQuizDto>(createEmptyQuiz());

const handleSubmit = async () => {
    const nameError = quiz.name.trim() ? null : 'Name is required';
    if (nameError) {
        setError(nameError);
        return;
    }
    
    await Axios.post('/quiz', quiz);
};
```

### **2. Проверка роли:**
```typescript
import { isAdmin, UserRole } from '@/api';

const MyComponent = () => {
    const { user } = useAuth();
    
    return (
        <div>
            {isAdmin(user) && (
                <button>Admin Only Button</button>
            )}
            
            {user?.role === UserRole.ADMIN && (
                <AdminPanel />
            )}
        </div>
    );
};
```

### **3. Валидация формы:**
```typescript
import { validateUsername, validatePassword, validateEmail } from '@/api';

const handleRegister = () => {
    const usernameError = validateUsername(username);
    const passwordError = validatePassword(password);
    const emailError = validateEmail(email);
    
    if (usernameError) {
        setError(usernameError);
        return;
    }
    
    if (passwordError) {
        setError(passwordError);
        return;
    }
    
    // Регистрация
    await register(username, password, email);
};
```

### **4. Работа с ответами:**
```typescript
import { countCorrectAnswers, getCorrectAnswers } from '@/api';

const QuizStats = ({ question }: { question: Question }) => {
    const correctCount = countCorrectAnswers(question.answers);
    const correctAnswers = getCorrectAnswers(question.answers);
    
    return (
        <div>
            <p>Правильных ответов: {correctCount}</p>
            <ul>
                {correctAnswers.map(answer => (
                    <li key={answer._id}>{answer.text}</li>
                ))}
            </ul>
        </div>
    );
};
```

### **5. Форматирование даты:**
```typescript
import { formatDate } from '@/api';

const QuizCard = ({ quiz }: { quiz: Quiz }) => {
    return (
        <div>
            <h3>{quiz.name}</h3>
            <p>Created: {formatDate(quiz.createdAt)}</p>
        </div>
    );
};
```

---

## 📊 Сравнение:

| Аспект | Было (interface) | Стало (type + functions) |
|--------|------------------|--------------------------|
| Гибкость | ⭐⭐ | ⭐⭐⭐⭐⭐ |
| Композиция | ⭐⭐ | ⭐⭐⭐⭐⭐ |
| Type Guards | ❌ | ✅ 4 функции |
| Helpers | ❌ | ✅ 10 функций |
| Validation | ❌ | ✅ 3 функции |
| Enums | ❌ | ✅ 2 enum |
| Utility Types | ❌ | ✅ 5 типов |

---

## ✅ Преимущества:

1. **Type Safety** - больше проверок на этапе компиляции
2. **Reusability** - переиспользуемые функции
3. **DRY** - не повторяем код валидации
4. **Maintainability** - легче поддерживать
5. **Developer Experience** - автокомплит везде
6. **Consistency** - единообразный подход

---

## 🚀 Готово!

**Типы теперь функциональные!**

**Используйте:**
```typescript
import {
    Quiz,
    UserRole,
    isAdmin,
    createEmptyQuiz,
    validateUsername,
    formatDate
} from '@/api';
```

**Дата обновления:** 2025-11-08









