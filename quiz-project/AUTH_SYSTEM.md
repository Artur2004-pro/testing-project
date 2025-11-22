# 🔐 Система аутентификации с ролями

## ✅ Реализовано:

### **Backend (Node.js + Express + MongoDB)**

#### 1. 📦 **Модель User**
```javascript
{
  username: String (unique, required, min: 3)
  password: String (hashed, required, min: 6)
  role: 'user' | 'admin'
  email: String (optional)
  createdAt: Date
  updatedAt: Date
}
```

#### 2. 🔒 **Безопасность**
- ✅ Пароли шифруются с помощью **bcrypt** (10 salt rounds)
- ✅ JWT токены с истечением срока (7 дней)
- ✅ Токен передается через Authorization header
- ✅ Middleware для проверки аутентификации
- ✅ Middleware для проверки admin роли

#### 3. 🛣️ **API Endpoints**

**Auth Routes (`/auth`)**:
```javascript
POST /auth/register - Регистрация (role: user)
POST /auth/login - Вход
GET /auth/me - Получить текущего пользователя
POST /auth/create-admin - Создать admin (dev only)
```

**Quiz Routes (`/quiz`)** - Защищенные:
```javascript
GET /quiz - Публичный (все могут просматривать)
GET /quiz/:id - Публичный (все могут просматривать)
POST /quiz - 🔒 Admin only (создание)
POST /quiz/:id/question - 🔒 Admin only (добавление вопросов)
DELETE /quiz/:id - 🔒 Admin only (удаление)
```

---

### **Frontend (React + TypeScript)**

#### 1. 🎨 **Компоненты**

**AuthContext** - управление состоянием:
- `login()` - вход пользователя
- `register()` - регистрация
- `logout()` - выход
- `isAuthenticated` - статус входа
- `isAdmin` - проверка admin роли

**Protected Routes**:
- `ProtectedRoute` - для authenticated пользователей
- `AdminRoute` - только для admin
- `PublicRoute` - только для неавторизованных

#### 2. 📄 **Страницы**

**Login** (`/login`):
- Форма входа/регистрации
- Переключение между режимами
- Отображение ошибок
- Тестовые аккаунты

**UserDashboard** (обычные пользователи):
- ✅ Просмотр списка викторин
- ✅ Поиск по викторинам
- ✅ Прохождение викторин
- ❌ Создание (недоступно)
- ❌ Редактирование (недоступно)
- ❌ Удаление (недоступно)

**AdminDashboard** (администраторы):
- ✅ Просмотр списка викторин
- ✅ Поиск по викторинам
- ✅ Прохождение викторин
- ✅ Создание викторин
- ✅ Редактирование викторин
- ✅ Удаление викторин
- ✅ Статистика

---

## 👥 **Тестовые аккаунты:**

| Username | Password | Role | Возможности |
|----------|----------|------|-------------|
| `admin` | `admin123` | admin | Полный доступ ко всему |
| `user` | `user123` | user | Только прохождение викторин |
| `testuser` | `test123` | user | Только прохождение викторин |

---

## 🚀 **Как использовать:**

### **1. Запуск Backend**
```bash
cd back
npm run dev
```

### **2. Запуск Frontend**
```bash
cd front
npm run dev
```

### **3. Открыть в браузере**
```
http://localhost:5173
```

### **4. Войти в систему**
- Используйте тестовые аккаунты выше
- Или зарегистрируйте новый аккаунт

---

## 📊 **Визуальное представление:**

### **User Interface:**
```
┌────────────────────────────────┐
│ 👤 User Dashboard              │
│ Welcome, user!         🚪Logout│
└────────────────────────────────┘

┌──────────┐  ┌──────────┐
│    3     │  │    3     │
│ Available│  │ Showing  │
│ Quizzes  │  │ Results  │
└──────────┘  └──────────┘

🔍 Search quizzes...

┌────────────────┐
│📘 JavaScript   │
│Основы JS       │
│📊 3 Questions  │
│▶️ Start Quiz   │ ← Только эта кнопка!
└────────────────┘
```

### **Admin Interface:**
```
┌────────────────────────────────────┐
│ 👑 Admin Dashboard                 │
│ Welcome, admin!  ➕Create  🚪Logout│
└────────────────────────────────────┘

┌──────┐ ┌──────┐ ┌──────┐
│  3   │ │  9   │ │  3   │
│Quizzes│ │Questi│ │Results│
└──────┘ └──────┘ └──────┘

🔍 Search quizzes...

┌────────────────┐
│📘 JavaScript   │
│Основы JS       │
│📊 3 Questions  │
│📅 Nov 8, 2025  │
│▶️ Start        │
│✏️ Edit         │ ← Дополнительные
│🗑️ Delete       │   кнопки!
└────────────────┘
```

---

## 🔐 **Безопасность:**

### **Что защищено:**

1. **Пароли**:
   - Никогда не хранятся в открытом виде
   - Хешируются с bcrypt
   - Salt rounds: 10

2. **JWT Токены**:
   - Подписаны секретным ключом
   - Срок действия: 7 дней
   - Передаются через Authorization header

3. **Роуты**:
   - Admin роуты защищены middleware
   - Проверка токена + роли
   - 401 Unauthorized для неавторизованных
   - 403 Forbidden для non-admin

4. **Frontend**:
   - Токен хранится в localStorage
   - Автоматическая отправка с каждым запросом
   - Redirect на /login при отсутствии токена

---

## 🛡️ **Защита роутов:**

### **Backend Middleware:**
```javascript
// Проверка аутентификации
authenticateToken → проверяет JWT токен

// Проверка admin роли
requireAdmin → проверяет role === 'admin'

// Использование:
router.post('/quiz', authenticateToken, requireAdmin, ...)
```

### **Frontend Routes:**
```javascript
// Только для авторизованных
<ProtectedRoute>
  <Home />
</ProtectedRoute>

// Только для admin
<AdminRoute>
  <AddQuiz />
</AdminRoute>

// Только для неавторизованных
<PublicRoute>
  <Login />
</PublicRoute>
```

---

## 📝 **API Примеры:**

### **1. Регистрация**
```bash
POST http://localhost:4002/auth/register
Content-Type: application/json

{
  "username": "newuser",
  "password": "password123",
  "email": "user@example.com"
}

Response:
{
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "...",
    "username": "newuser",
    "role": "user"
  }
}
```

### **2. Вход**
```bash
POST http://localhost:4002/auth/login
Content-Type: application/json

{
  "username": "admin",
  "password": "admin123"
}

Response:
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "...",
    "username": "admin",
    "role": "admin"
  }
}
```

### **3. Создание викторины (Admin only)**
```bash
POST http://localhost:4002/quiz
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
Content-Type: application/json

{
  "name": "New Quiz",
  "description": "Description"
}

# Если не admin → 403 Forbidden
# Если нет токена → 401 Unauthorized
```

---

## 🎯 **Различия ролей:**

### **User (обычный пользователь):**
- ✅ Просмотр списка викторин
- ✅ Поиск викторин
- ✅ Прохождение викторин
- ❌ Создание викторин
- ❌ Редактирование викторин
- ❌ Удаление викторин

### **Admin (администратор):**
- ✅ Все возможности User
- ✅ Создание викторин
- ✅ Редактирование викторин
- ✅ Удаление викторин
- ✅ Добавление вопросов
- ✅ Просмотр статистики

---

## 🔄 **Жизненный цикл:**

```
1. User открывает сайт
   ↓
2. Redirect на /login
   ↓
3. Ввод username/password
   ↓
4. Backend проверяет credentials
   ↓
5. Генерация JWT токена
   ↓
6. Сохранение в localStorage
   ↓
7. Redirect на главную (/) 
   ↓
8. Проверка роли:
   - admin → AdminDashboard
   - user → UserDashboard
   ↓
9. Все запросы с токеном
   ↓
10. Logout → очистка localStorage
```

---

## ⚠️ **Важные замечания:**

1. **JWT_SECRET** в продакшене должен быть в `.env`
2. **Токены** хранятся в localStorage (можно использовать httpOnly cookies)
3. **Refresh tokens** не реализованы (можно добавить)
4. **Роль** назначается при регистрации (по умолчанию `user`)
5. **Admin** создается через специальный endpoint или скрипт

---

## 🎉 **Готово!**

### **Тестирование:**

1. Откройте: `http://localhost:5173`
2. Войдите как `admin / admin123`
3. Создайте викторину
4. Выйдите (Logout)
5. Войдите как `user / user123`
6. Попробуйте создать викторину (должно быть недоступно)
7. Пройдите викторину

---

**Система аутентификации с ролями полностью готова! 🔐**









