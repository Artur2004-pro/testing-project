# ✅ Фронтенд обновлен под MongoDB!

## 🔄 Что изменилось:

### **1. Типы данных (`types.ts`):**

**Было (SQL):**
```typescript
interface IQuiz {
    id: number        // ❌
    name: string
    description: string
}
```

**Стало (MongoDB):**
```typescript
interface IQuiz {
    _id: string       // ✅ ObjectId как строка
    name: string
    description: string
    createdAt?: string
    updatedAt?: string
}
```

---

### **2. API URL (`api.ts`):**

**Было:**
```typescript
baseURL: "http://localhost:3000"  // ❌ Старый порт
```

**Стало:**
```typescript
baseURL: "http://localhost:4002"  // ✅ Новый порт
```

---

### **3. Использование ID в компонентах:**

**Было:**
```typescript
quiz.id        // ❌
question.id    // ❌
answer.id      // ❌
```

**Стало:**
```typescript
quiz._id       // ✅
question._id   // ✅
answer._id     // ✅
```

---

## 📝 Обновленные файлы:

- ✅ `front/src/types.ts` - обновлены интерфейсы
- ✅ `front/src/api.ts` - изменен baseURL на 4002
- ✅ `front/src/pages/quizes.tsx` - использует `_id`
- ✅ `front/src/pages/pass-quiz.tsx` - использует `_id`
- ✅ `front/src/pages/edit-quiz.tsx` - использует `_id`

---

## 🚀 Как проверить:

### 1. Откройте браузер:
```
http://localhost:5173
```

### 2. Вы увидите список викторин:
- 📘 JavaScript Basics
- 🎨 HTML & CSS
- 🐍 Python Programming

### 3. Можете:
- Просмотреть список викторин
- Пройти викторину (Pass)
- Редактировать викторину (Edit)

---

## 🔍 Проверка работы:

### Список викторин:
```
GET http://localhost:4002/quiz
→ Вернет массив викторин с _id вместо id
```

### Конкретная викторина:
```
GET http://localhost:4002/quiz/690f4ba9bc29c40ff8c7a77c
→ Вернет викторину с вопросами и ответами
```

---

## ⚙️ Запуск проекта:

### Backend:
```bash
cd back
npm run dev
# Сервер: http://localhost:4002
```

### Frontend:
```bash
cd front
npm run dev
# Сервер: http://localhost:5173
```

---

## 📊 Текущее состояние:

✅ **Backend:** MongoDB + Mongoose (порт 4002)  
✅ **Frontend:** React + Vite (порт 5173)  
✅ **База данных:** MongoDB (quiz_app)  
✅ **Тестовые данные:** 3 викторины, 9 вопросов, 36 ответов  

---

## 🎯 Итог:

**Фронтенд теперь полностью совместим с MongoDB!**

Откройте http://localhost:5173 в браузере и увидите все викторины! 🚀

---

**Дата обновления:** 2025-11-08









