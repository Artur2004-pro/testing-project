# 📁 API Module (Функциональный подход)

## 📋 Структура:

```
api/
├── api.ts          # Настроенный Axios instance
├── types.ts        # Types + Enums + Helper Functions
├── index.ts        # Централизованный экспорт
└── README.md       # Эта документация
```

---

## 🎯 Использование:

### **Импорт Axios:**
```typescript
import { Axios } from '@/api';

// Примеры запросов
const response = await Axios.get('/quiz');
const quiz = await Axios.get(`/quiz/${id}`);
await Axios.post('/quiz', data);
```

### **Импорт типов:**
```typescript
import { Quiz, Question, Answer, User } from '@/api/types';

// Использование
const quiz: Quiz = { ... };
const user: User = { ... };
```

### **Импорт функций:**
```typescript
import { 
    isAdmin, 
    createEmptyQuiz,
    validateUsername,
    formatDate 
} from '@/api';
```

### **Импорт всего сразу:**
```typescript
import { 
    Axios, 
    Quiz, 
    User,
    UserRole,
    isAdmin,
    createEmptyQuiz
} from '@/api';
```

---

## 📦 Типы данных:

### **Quiz Types:**

#### `IQuiz`
Основная модель викторины
```typescript
interface IQuiz {
    _id: string;              // MongoDB ObjectId
    name: string;             // Название викторины
    description: string;      // Описание
    createdAt?: string;       // Дата создания
    updatedAt?: string;       // Дата обновления
    questions?: IQuestion[];  // Массив вопросов (опционально)
}
```

#### `IQuestion`
Модель вопроса
```typescript
interface IQuestion {
    _id: string;              // MongoDB ObjectId
    text: string;             // Текст вопроса
    quiz_id?: string;         // ID викторины
    createdAt?: string;       // Дата создания
    updatedAt?: string;       // Дата обновления
    answers: IAnswer[];       // Массив ответов
}
```

#### `IAnswer`
Модель ответа
```typescript
interface IAnswer {
    _id?: string;             // MongoDB ObjectId (опционально)
    text: string;             // Текст ответа
    is_correct: boolean | number;  // Правильный ли ответ
    question_id?: string;     // ID вопроса
    createdAt?: string;       // Дата создания
    updatedAt?: string;       // Дата обновления
}
```

---

### **Auth Types:**

#### `IUser`
Модель пользователя
```typescript
interface IUser {
    id: string;               // ID пользователя
    username: string;         // Имя пользователя
    role: 'user' | 'admin';   // Роль
    email?: string;           // Email (опционально)
}
```

#### `IAuthResponse`
Ответ при аутентификации
```typescript
interface IAuthResponse {
    message: string;          // Сообщение от сервера
    token: string;            // JWT токен
    user: IUser;              // Данные пользователя
}
```

#### `ILoginRequest`
Запрос на вход
```typescript
interface ILoginRequest {
    username: string;
    password: string;
}
```

#### `IRegisterRequest`
Запрос на регистрацию
```typescript
interface IRegisterRequest {
    username: string;
    password: string;
    email?: string;
}
```

---

### **API Response Types:**

#### `IApiResponse<T>`
Общий формат ответа API
```typescript
interface IApiResponse<T> {
    message?: string;
    data?: T;
    error?: string;
}
```

#### `IQuizzesResponse`
Ответ со списком викторин
```typescript
interface IQuizzesResponse {
    quizzes: IQuiz[];
}
```

#### `IQuizResponse`
Ответ с одной викториной
```typescript
interface IQuizResponse {
    quiz: IQuiz;
}
```

#### `IDeleteResponse`
Ответ при удалении
```typescript
interface IDeleteResponse {
    message: string;
    deleted: {
        quiz: string;
        questions: number;
        answers: number;
    };
}
```

#### `IApiError`
Формат ошибки API
```typescript
interface IApiError {
    message: string;
    error?: string;
    statusCode?: number;
}
```

---

## 🔧 Примеры использования:

### **Получение списка викторин:**
```typescript
import { Axios, IQuizzesResponse } from '@/api';

const fetchQuizzes = async () => {
    const response = await Axios.get<IQuizzesResponse>('/quiz');
    return response.data.quizzes;
};
```

### **Получение одной викторины:**
```typescript
import { Axios, IQuizResponse } from '@/api';

const fetchQuiz = async (id: string) => {
    const response = await Axios.get<IQuizResponse>(`/quiz/${id}`);
    return response.data.quiz;
};
```

### **Создание викторины:**
```typescript
import { Axios, IQuiz } from '@/api';

const createQuiz = async (name: string, description: string) => {
    const response = await Axios.post<{ quiz: IQuiz }>('/quiz', {
        name,
        description
    });
    return response.data.quiz;
};
```

### **Вход в систему:**
```typescript
import { Axios, IAuthResponse } from '@/api';

const login = async (username: string, password: string) => {
    const response = await Axios.post<IAuthResponse>('/auth/login', {
        username,
        password
    });
    return response.data;
};
```

### **Удаление викторины:**
```typescript
import { Axios, IDeleteResponse } from '@/api';

const deleteQuiz = async (id: string) => {
    const response = await Axios.delete<IDeleteResponse>(`/quiz/${id}`);
    return response.data;
};
```

---

## 🌐 API Endpoints:

### **Auth:**
```
POST   /auth/register    - Регистрация
POST   /auth/login       - Вход
GET    /auth/me          - Текущий пользователь
```

### **Quiz:**
```
GET    /quiz             - Список викторин
GET    /quiz/:id         - Одна викторина
POST   /quiz             - Создать викторину (admin)
DELETE /quiz/:id         - Удалить викторину (admin)
```

### **Questions:**
```
POST   /quiz/:id/question - Добавить вопрос (admin)
```

---

## 🔐 Аутентификация:

Axios автоматически добавляет токен в header при запросах:

```typescript
// В AuthContext.tsx токен устанавливается так:
Axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

// После этого все запросы будут содержать токен
```

---

## ⚠️ Обработка ошибок:

Axios interceptor автоматически логирует ошибки:

```typescript
Axios.interceptors.response.use(
    (response) => response,
    (error) => {
        console.error('API Error:', error.response?.data?.message);
        return Promise.reject(error);
    }
);
```

Использование в компонентах:

```typescript
try {
    const data = await Axios.get('/quiz');
} catch (error: any) {
    console.error('Error:', error.response?.data?.message);
    // Обработка ошибки
}
```

---

## 📝 Добавление новых типов:

1. Добавьте интерфейс в `types.ts`
2. Экспортируйте его в `index.ts`
3. Используйте в компонентах

Пример:
```typescript
// types.ts
export interface INewType {
    field: string;
}

// index.ts
export type { INewType } from './types';

// component.tsx
import { INewType } from '@/api';
```

---

## ✅ Best Practices:

1. ✅ Всегда используйте типы при запросах
2. ✅ Обрабатывайте ошибки в try/catch
3. ✅ Используйте async/await для чистоты кода
4. ✅ Типизируйте response.data
5. ✅ Используйте централизованный импорт из @/api

---

**Обновлено:** 2025-11-08

