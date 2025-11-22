# Quiz Application Backend (MongoDB + Mongoose)

## 📋 Описание
Backend для приложения викторин, полностью переписанный с MySQL/Sequelize на MongoDB/Mongoose.

## 🛠 Технологии
- **Node.js** + **Express** - основной фреймворк
- **MongoDB** - NoSQL база данных
- **Mongoose** - ODM для MongoDB
- **dotenv** - управление переменными окружения

## 📦 Структура проекта
```
back/
├── config/
│   └── database.js      # Подключение к MongoDB
├── models/
│   ├── index.js        # Экспорт всех моделей
│   ├── quiz.js         # Модель викторины
│   ├── questions.js    # Модель вопросов
│   └── answers.js      # Модель ответов
├── routes/
│   └── quiz.js         # API роуты
├── .env                # Переменные окружения
├── .gitignore          
├── index.js            # Точка входа
└── package.json
```

## 🗄️ Структура базы данных

### Quiz (Викторина)
```javascript
{
  _id: ObjectId,
  name: String (required, unique),
  description: String (required),
  createdAt: Date,
  updatedAt: Date
}
```

### Questions (Вопросы)
```javascript
{
  _id: ObjectId,
  text: String (required),
  quiz_id: ObjectId (ref: Quiz),
  createdAt: Date,
  updatedAt: Date
}
```

### Answer (Ответы)
```javascript
{
  _id: ObjectId,
  text: String (required),
  is_correct: Boolean,
  question_id: ObjectId (ref: Questions),
  createdAt: Date,
  updatedAt: Date
}
```

## 🚀 Установка и запуск

### 1. Установка зависимостей
```bash
npm install
```

### 2. Настройка .env файла
✅ **Файл `.env` уже создан** с настройками для локального MongoDB.

Если нужно изменить настройки, отредактируйте файл `.env`:
```env
MONGODB_URI=mongodb://localhost:27017/quiz_app
PORT=4002
JWT_SECRET=your-secret-key-change-in-production
NODE_ENV=development
```

**Важно:** Убедитесь, что MongoDB запущен локально перед запуском сервера!

### 3. Запуск MongoDB
Убедитесь, что MongoDB запущен локально:
```bash
# Windows
net start MongoDB
# или через службы Windows

# Mac/Linux
sudo systemctl start mongod
# или
brew services start mongodb-community  # для macOS с Homebrew
```

**Проверка подключения:**
```bash
# Проверить статус MongoDB
# Windows
sc query MongoDB

# Mac/Linux
sudo systemctl status mongod
```

### 4. Запуск сервера
```bash
# Development mode (с автоперезагрузкой)
npm run dev

# Production mode
npm start
```

Сервер запустится на `http://localhost:4002`

## 📡 API Endpoints

### 1. Создать викторину
**POST** `/quiz`

**Body:**
```json
{
  "name": "Название викторины",
  "description": "Описание викторины"
}
```

**Response:**
```json
{
  "message": "created",
  "quiz": {
    "_id": "...",
    "name": "Название викторины",
    "description": "Описание викторины",
    "createdAt": "...",
    "updatedAt": "..."
  }
}
```

---

### 2. Добавить вопрос к викторине
**POST** `/quiz/:id/question`

**Body:**
```json
{
  "text": "Текст вопроса?",
  "answers": [
    {
      "text": "Ответ 1",
      "is_correct": 1
    },
    {
      "text": "Ответ 2",
      "is_correct": 0
    }
  ]
}
```

**Response:**
```json
{
  "message": "question has been added successfully"
}
```

---

### 3. Получить викторину со всеми вопросами
**GET** `/quiz/:id`

**Response:**
```json
{
  "quiz": {
    "_id": "...",
    "name": "Название",
    "description": "Описание",
    "questions": [
      {
        "_id": "...",
        "text": "Вопрос?",
        "answers": [
          {
            "_id": "...",
            "text": "Ответ 1"
          }
        ]
      }
    ]
  }
}
```
*Примечание: поле `is_correct` скрыто для безопасности*

---

### 4. Получить все викторины
**GET** `/quiz`

**Response:**
```json
{
  "quizzes": [
    {
      "_id": "...",
      "name": "Викторина 1",
      "description": "Описание",
      "createdAt": "...",
      "updatedAt": "..."
    }
  ]
}
```

## 🔍 Логирование
В коде добавлено подробное логирование для отладки:
- ✅ Успешные операции (зеленый)
- ⚠️ Предупреждения (желтый)
- ❌ Ошибки (красный)
- 📝 Информационные сообщения (синий)

## 🆚 Отличия от SQL версии

| Параметр | SQL (Sequelize) | MongoDB (Mongoose) |
|----------|-----------------|-------------------|
| ID | INTEGER auto-increment | ObjectId |
| Связи | foreignKey + include | ref + populate |
| Поиск по ID | `findByPk(id)` | `findById(id)` |
| Условия | `where: { name }` | `{ name }` |
| Булевы значения | INTEGER (0/1) | Boolean |
| Синхронизация | `sequelize.sync()` | `mongoose.connect()` |

## ⚠️ Важные замечания

1. **MongoDB должен быть запущен** перед стартом сервера
2. **ID изменились**: теперь это ObjectId (пример: `6752a3b4c8d9e0f123456789`)
3. **is_correct**: теперь Boolean вместо INTEGER
4. **Данные из старой БД**: необходимо экспортировать из MySQL и импортировать в MongoDB

## 🔒 Безопасность
- `.env` файл в `.gitignore` (не коммитится в git)
- Валидация всех входящих данных на уровне схемы
- Обработка всех ошибок через try/catch
- CORS настроен для работы с фронтендом

## 📝 Следующие шаги
- [ ] Добавить роут для удаления викторины
- [ ] Добавить роут для обновления викторины
- [ ] Добавить роут для проверки ответов
- [ ] Добавить пагинацию для списка викторин
- [ ] Добавить поиск по названию
- [ ] Добавить юнит-тесты

## 🐛 Отладка

### MongoDB не подключается
```bash
# Проверьте, запущен ли MongoDB
# Windows
sc query MongoDB

# Mac/Linux
sudo systemctl status mongod
```

### Ошибка при запуске
Проверьте файл `.env` и убедитесь, что `MONGODB_URI` правильный.

---

**Дата миграции**: 2025-11-08  
**Версия**: 2.0.0 (MongoDB)









