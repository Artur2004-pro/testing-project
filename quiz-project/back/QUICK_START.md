# 🚀 Быстрый старт

## 1️⃣ Убедитесь, что MongoDB запущен
```bash
# Windows
Get-Service MongoDB

# Если статус "Stopped"
net start MongoDB
```

## 2️⃣ Запустите сервер
```bash
cd back
npm run dev
```

## 3️⃣ Проверьте работу
Откройте браузер: http://localhost:4002

Должны увидеть:
```json
{
  "message": "🎯 Quiz API Server",
  "status": "running",
  "database": "MongoDB"
}
```

## 4️⃣ Тестовые запросы

### Создать викторину
```bash
POST http://localhost:4002/quiz
Content-Type: application/json

{
  "name": "Тестовая викторина",
  "description": "Описание"
}
```

### Добавить вопрос
```bash
POST http://localhost:4002/quiz/{quiz_id}/question
Content-Type: application/json

{
  "text": "Сколько будет 2+2?",
  "answers": [
    { "text": "3", "is_correct": 0 },
    { "text": "4", "is_correct": 1 },
    { "text": "5", "is_correct": 0 }
  ]
}
```

### Получить викторину
```bash
GET http://localhost:4002/quiz/{quiz_id}
```

### Получить все викторины
```bash
GET http://localhost:4002/quiz
```

---

**Готово! Проект работает на MongoDB! 🎉**









