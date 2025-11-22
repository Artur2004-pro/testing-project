# 🎯 Тестовые данные в MongoDB

## ✅ Успешно добавлено:

### **3 викторины** с вопросами и ответами

---

## 📊 Детальная информация:

### **1. JavaScript Basics** 
**ID:** `690f4ba9bc29c40ff8c7a77c`  
**Описание:** Основы JavaScript для начинающих  
**Вопросов:** 3

#### Вопросы:
1. **Что выведет console.log(typeof null)?**
   - ✅ object (правильный)
   - ❌ null
   - ❌ undefined
   - ❌ number

2. **Какой оператор используется для строгого сравнения?**
   - ❌ ==
   - ✅ === (правильный)
   - ❌ =
   - ❌ !=

3. **Что вернет [1, 2, 3].map(x => x * 2)?**
   - ✅ [2, 4, 6] (правильный)
   - ❌ [1, 2, 3]
   - ❌ 6
   - ❌ [1, 4, 9]

---

### **2. HTML & CSS**
**ID:** `690f4bc7bc29c40ff8c7a7a0`  
**Описание:** Основы верстки веб-страниц  
**Вопросов:** 3

#### Вопросы:
1. **Какой тег используется для создания гиперссылки?**
   - ❌ \<link\>
   - ✅ \<a\> (правильный)
   - ❌ \<href\>
   - ❌ \<url\>

2. **Как в CSS сделать текст жирным?**
   - ✅ font-weight: bold (правильный)
   - ❌ text-style: bold
   - ❌ font: bold
   - ❌ text-weight: bold

3. **Which CSS property is used to change background color?**
   - ❌ color
   - ✅ background-color (правильный)
   - ❌ bgcolor
   - ❌ back-color

---

### **3. Python Programming**
**ID:** `690f4becbc29c40ff8c7a7c4`  
**Описание:** Test your Python knowledge  
**Вопросов:** 3

#### Вопросы:
1. **What is the output of print(2 ** 3)?**
   - ❌ 5
   - ❌ 6
   - ✅ 8 (правильный)
   - ❌ 9

2. **Which keyword is used to define a function in Python?**
   - ❌ function
   - ✅ def (правильный)
   - ❌ fun
   - ❌ define

3. **What data type is [1, 2, 3] in Python?**
   - ❌ tuple
   - ✅ list (правильный)
   - ❌ array
   - ❌ set

---

## 📈 Статистика:

- **Всего викторин:** 3
- **Всего вопросов:** 9
- **Всего ответов:** 36
- **Правильных ответов:** 9 (по 1 на вопрос)

---

## 🧪 Как проверить данные:

### 1. Получить все викторины:
```bash
GET http://localhost:4002/quiz
```

### 2. Получить конкретную викторину с вопросами:
```bash
GET http://localhost:4002/quiz/690f4ba9bc29c40ff8c7a77c
```

### 3. Через MongoDB Compass:
```
Database: quiz_app
Collections:
  - quizzes (3 документа)
  - questions (9 документов)
  - answers (36 документов)
```

---

## ⚠️ Важно:

- Поле `is_correct` **скрыто** в ответах при получении викторины (для безопасности)
- Все ID теперь **ObjectId** формата (не числа!)
- Каждый документ имеет `createdAt` и `updatedAt`

---

## 🔧 Добавить свои данные:

### Создать викторину:
```bash
POST http://localhost:4002/quiz
Content-Type: application/json

{
  "name": "Название викторины",
  "description": "Описание"
}
```

### Добавить вопрос:
```bash
POST http://localhost:4002/quiz/{quiz_id}/question
Content-Type: application/json

{
  "text": "Текст вопроса?",
  "answers": [
    { "text": "Ответ 1", "is_correct": 1 },
    { "text": "Ответ 2", "is_correct": 0 }
  ]
}
```

---

**Дата создания:** 2025-11-08  
**База данных:** MongoDB (quiz_app)  
**Статус:** ✅ Все данные успешно добавлены









