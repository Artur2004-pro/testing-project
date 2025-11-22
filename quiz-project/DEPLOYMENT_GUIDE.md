# 🚀 Руководство по деплою проекта Quiz на IP: 91.98.224.24

## ✅ Что было исправлено:

### Frontend (React + Vite):
1. ✅ Создан `.env.development` для localhost
2. ✅ Создан `.env.production` для IP 91.98.224.24:4002
3. ✅ Обновлен `api.ts` для использования переменных окружения
4. ✅ Обновлен `vite.config.ts`
5. ✅ Проект пересобран с production настройками

### Backend (Express + MongoDB):
1. ✅ Добавлен ваш IP в CORS настройки
2. ✅ Сервер настроен на прослушивание всех интерфейсов (0.0.0.0)
3. ✅ Убран дубликат `app.use(cors())`

---

## 📋 Инструкция по запуску:

### 1️⃣ Backend:

```bash
cd back
npm start
```

**Ожидаемый вывод:**
```
🚀 Server started successfully!
📍 Local: http://localhost:4002
📍 Network: http://91.98.224.24:4002
📚 API available at: /quiz
🔐 Auth available at: /auth
🗄️ Database: MongoDB
✅ CORS enabled for production IP
```

### 2️⃣ Frontend (для деплоя):

Build уже готов в папке `front/dist/`

**Скопируйте содержимое папки `front/dist/` на ваш веб-сервер**

---

## 🔍 Проверка работы:

### 1. Откройте браузер:
```
http://91.98.224.24
```

### 2. Откройте консоль браузера (F12) и проверьте:
```
🔗 API Base URL: http://91.98.224.24:4002
```

### 3. Проверьте backend напрямую:
```
http://91.98.224.24:4002
```

Должен вернуть JSON:
```json
{
  "message": "🎯 Quiz API Server",
  "status": "running",
  "database": "MongoDB"
}
```

---

## 🔧 Настройки CORS (back/index.js):

```javascript
app.use(cors({
    origin: [
        'http://localhost:5173',      // Development
        'http://localhost:3000',      // Development
        'http://91.98.224.24',        // Production (ваш IP)
        'http://91.98.224.24:5173'    // Если frontend на порту 5173
    ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
```

---

## 🌐 Настройки сервера:

Backend слушает все интерфейсы:
```javascript
app.listen(PORT, '0.0.0.0', () => {
    // ...
});
```

---

## ⚠️ Возможные проблемы:

### Проблема 1: "ERR_CONNECTION_REFUSED"
**Решение:** Убедитесь, что backend запущен на порту 4002

### Проблема 2: CORS ошибка
**Решение:** Проверьте, что в `back/index.js` добавлен ваш IP в массив `origin`

### Проблема 3: MongoDB не подключается
**Решение:** Проверьте настройки в `back/config/database.js` и убедитесь, что MongoDB запущен

### Проблема 4: Картинки не загружаются
**Решение:** Убедитесь, что папка `back/uploads` доступна и backend имеет права на запись

---

## 📁 Структура файлов для деплоя:

```
/var/www/quiz-app/           (или ваш путь)
├── back/                    
│   ├── config/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── uploads/             (права на запись!)
│   ├── index.js
│   ├── package.json
│   └── .env                 (MongoDB URI, JWT_SECRET)
│
└── frontend/
    └── (содержимое front/dist/)
        ├── index.html
        └── assets/
```

---

## 🔐 Важные файлы окружения:

### Frontend `.env.production`:
```env
VITE_API_BASE_URL=http://91.98.224.24:4002
```

### Backend `.env`:
```env
PORT=4002
MONGODB_URI=mongodb://localhost:27017/quiz-db
JWT_SECRET=your_secret_key_here
```

---

## ✅ Чек-лист перед запуском:

- [ ] MongoDB запущен
- [ ] Backend запущен на порту 4002
- [ ] Frontend build скопирован на сервер
- [ ] CORS настройки включают ваш IP
- [ ] Firewall разрешает порт 4002
- [ ] В консоли браузера виден правильный API URL

---

Дата создания: 11.11.2025
Версия: 1.0


