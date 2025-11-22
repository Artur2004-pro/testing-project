# 🗄️ Структура базы данных MongoDB

## 📊 База данных: `quiz_app`

```
quiz_app/
│
├── 📁 quizzes (3 документа)
│   ├── JavaScript Basics
│   ├── HTML & CSS
│   └── Python Programming
│
├── 📁 questions (9 документов)
│   ├── 3 вопроса → JavaScript Basics
│   ├── 3 вопроса → HTML & CSS
│   └── 3 вопроса → Python Programming
│
└── 📁 answers (36 документов)
    ├── 12 ответов → JavaScript вопросы
    ├── 12 ответов → HTML & CSS вопросы
    └── 12 ответов → Python вопросы
```

---

## 🔗 Связи между коллекциями:

```
┌─────────────────┐
│     QUIZ        │
│  _id: ObjectId  │
│  name           │
│  description    │
└────────┬────────┘
         │ 1
         │
         │ N
┌────────▼────────┐
│   QUESTIONS     │
│  _id: ObjectId  │
│  text           │
│  quiz_id ───────┼──> ссылка на Quiz
└────────┬────────┘
         │ 1
         │
         │ N
┌────────▼────────┐
│    ANSWERS      │
│  _id: ObjectId  │
│  text           │
│  is_correct     │
│  question_id ───┼──> ссылка на Question
└─────────────────┘
```

---

## 📝 Примеры документов:

### Quiz Document:
```json
{
  "_id": "690f4ba9bc29c40ff8c7a77c",
  "name": "JavaScript Basics",
  "description": "Основы JavaScript",
  "createdAt": "2025-11-08T13:54:49.441Z",
  "updatedAt": "2025-11-08T13:54:49.441Z",
  "__v": 0
}
```

### Question Document:
```json
{
  "_id": "690f4bb2bc29c40ff8c7a77f",
  "text": "Что выведет console.log(typeof null)?",
  "quiz_id": "690f4ba9bc29c40ff8c7a77c",
  "createdAt": "2025-11-08T13:54:58.549Z",
  "updatedAt": "2025-11-08T13:54:58.549Z",
  "__v": 0
}
```

### Answer Document:
```json
{
  "_id": "690f4bb2bc29c40ff8c7a781",
  "text": "object",
  "is_correct": true,
  "question_id": "690f4bb2bc29c40ff8c7a77f",
  "createdAt": "2025-11-08T13:54:58.553Z",
  "updatedAt": "2025-11-08T13:54:58.553Z",
  "__v": 0
}
```

---

## 🔍 Индексы для оптимизации:

### Коллекция `quizzes`:
- **name** (unique, ascending)
- **createdAt** (descending)

### Коллекция `questions`:
- **quiz_id** (ascending)
- **createdAt** (descending)

### Коллекция `answers`:
- **question_id** (ascending)
- **is_correct** (ascending)

---

## 📊 Текущая статистика:

| Коллекция  | Документов | Средний размер |
|-----------|-----------|---------------|
| quizzes   | 3         | ~150 bytes    |
| questions | 9         | ~120 bytes    |
| answers   | 36        | ~100 bytes    |

**Общий размер БД:** ~10 KB

---

## 🚀 Работа с данными через Mongoose:

### Получить викторину с вопросами:
```javascript
const quiz = await Quiz.findById(id);
const questions = await Questions.find({ quiz_id: id });
```

### Получить вопрос с ответами:
```javascript
const question = await Questions.findById(questionId);
const answers = await Answer.find({ question_id: questionId });
```

### Создать викторину с вопросами:
```javascript
// 1. Создать викторину
const quiz = await Quiz.create({ 
  name: "New Quiz", 
  description: "Description" 
});

// 2. Добавить вопрос
const question = await Questions.create({ 
  text: "Question?", 
  quiz_id: quiz._id 
});

// 3. Добавить ответы
await Answer.create({ 
  text: "Answer", 
  is_correct: true, 
  question_id: question._id 
});
```

---

## 🔐 Безопасность:

- ✅ Поле `is_correct` скрывается при GET запросе викторины
- ✅ Валидация данных на уровне Mongoose схем
- ✅ Обработка всех ошибок через try/catch
- ✅ Индексы для быстрого поиска

---

## 📈 Преимущества MongoDB:

1. **Гибкая схема** - легко добавлять новые поля
2. **Быстрые запросы** - индексы на всех ключевых полях
3. **Масштабируемость** - sharding и replication
4. **JSON-подобная структура** - удобно для фронтенда

---

**Обновлено:** 2025-11-08  
**База данных:** MongoDB v7.0+  
**ODM:** Mongoose v8.19.3









