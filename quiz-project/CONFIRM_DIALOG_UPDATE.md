# Confirm Dialog & Toast Notifications Update

## 📋 Описание обновления
Заменены стандартные браузерные диалоги (`alert`, `confirm`) на красивые современные компоненты:
- **ConfirmDialog** - модальное окно с кнопками Yes/No
- **Toast** - красивые уведомления для успешных операций и ошибок

## ✅ Что было изменено

### До обновления:
```javascript
// Старый подход
if (!confirm(`Are you sure?`)) return;
alert("Success!");
```

### После обновления:
```javascript
// Новый подход с красивыми компонентами
<ConfirmDialog 
    isOpen={true}
    title="Delete User"
    message="Are you sure?"
    onConfirm={() => {...}}
    onCancel={() => {...}}
    confirmText="Yes"
    cancelText="No"
/>

<Toast
    isVisible={true}
    message="Success!"
    type="success"
    onClose={() => {...}}
/>
```

## 🎨 Новые компоненты

### 1. **ConfirmDialog** - Модальное окно подтверждения

**Файл:** `front/src/components/ConfirmDialog.tsx`

**Особенности:**
- ✅ Красивый современный дизайн
- ✅ Анимации появления/исчезновения
- ✅ Затемненный overlay фон
- ✅ Закрытие по клику на фон
- ✅ Типы: `danger`, `warning`, `info`
- ✅ Кастомные тексты кнопок
- ✅ Иконки для визуального представления

**Props:**
```typescript
interface ConfirmDialogProps {
    isOpen: boolean;           // Показать/скрыть
    title: string;             // Заголовок
    message: string;           // Текст сообщения
    onConfirm: () => void;     // Обработчик Yes
    onCancel: () => void;      // Обработчик No
    confirmText?: string;      // Текст кнопки Yes (по умолчанию "Yes")
    cancelText?: string;       // Текст кнопки No (по умолчанию "No")
    type?: 'danger' | 'warning' | 'info'; // Тип диалога
}
```

**Пример использования:**
```typescript
const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
    type: 'danger' as 'danger' | 'warning' | 'info'
});

// Показать диалог
setConfirmDialog({
    isOpen: true,
    title: 'Delete User',
    message: 'Are you sure you want to delete this user?',
    type: 'danger',
    onConfirm: async () => {
        setConfirmDialog(prev => ({ ...prev, isOpen: false }));
        // Выполнить действие
    }
});

// В JSX
<ConfirmDialog
    isOpen={confirmDialog.isOpen}
    title={confirmDialog.title}
    message={confirmDialog.message}
    type={confirmDialog.type}
    onConfirm={confirmDialog.onConfirm}
    onCancel={() => setConfirmDialog(prev => ({ ...prev, isOpen: false }))}
    confirmText="Yes"
    cancelText="No"
/>
```

**CSS:** `front/src/styles/ConfirmDialog.css`

**Стили:**
- Overlay с полупрозрачным черным фоном
- Модальное окно с закругленными углами (16px)
- Градиентные кнопки с hover эффектами
- Анимации: fadeIn для overlay, slideUp для окна
- Адаптивный дизайн для мобильных устройств

---

### 2. **Toast** - Уведомления

**Файл:** `front/src/components/Toast.tsx`

**Особенности:**
- ✅ Автоматическое закрытие через 3 секунды
- ✅ Анимация появления справа
- ✅ Типы: `success`, `error`, `warning`, `info`
- ✅ Кнопка ручного закрытия
- ✅ Градиентный фон по типу
- ✅ Иконки для каждого типа

**Props:**
```typescript
interface ToastProps {
    isVisible: boolean;              // Показать/скрыть
    message: string;                 // Текст уведомления
    type: 'success' | 'error' | 'info' | 'warning';
    onClose: () => void;            // Обработчик закрытия
    duration?: number;              // Время до автозакрытия (по умолчанию 3000ms)
}
```

**Пример использования:**
```typescript
const [toast, setToast] = useState({
    isVisible: false,
    message: '',
    type: 'success' as 'success' | 'error' | 'info' | 'warning'
});

const showToast = (message: string, type: 'success' | 'error' | 'info' | 'warning' = 'success') => {
    setToast({ isVisible: true, message, type });
};

// Показать уведомление
showToast('User deleted successfully!', 'success');
showToast('Failed to delete user', 'error');

// В JSX
<Toast
    isVisible={toast.isVisible}
    message={toast.message}
    type={toast.type}
    onClose={() => setToast(prev => ({ ...prev, isVisible: false }))}
/>
```

**CSS:** `front/src/styles/Toast.css`

**Стили:**
- Фиксированная позиция в правом верхнем углу
- Анимация slideInRight при появлении
- Автоматическое исчезновение через 2.7s
- Цветная левая граница по типу
- Градиентный фон
- Адаптивный дизайн для мобильных

---

## 🔄 Изменения в AdminDashboard

**Файл:** `front/src/pages/AdminDashboard.tsx`

### Добавлено:

1. **Импорты компонентов:**
```typescript
import { ConfirmDialog } from "../components/ConfirmDialog"
import { Toast } from "../components/Toast"
```

2. **State для диалогов:**
```typescript
const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
    type: 'danger' as 'danger' | 'warning' | 'info'
});

const [toast, setToast] = useState({
    isVisible: false,
    message: '',
    type: 'success' as 'success' | 'error' | 'info' | 'warning'
});
```

3. **Функция показа Toast:**
```typescript
const showToast = (message: string, type: 'success' | 'error' | 'info' | 'warning' = 'success') => {
    setToast({ isVisible: true, message, type });
};
```

4. **Обновленные обработчики удаления:**
```typescript
// Удаление Quiz
const handleDelete = (id: string, name: string) => {
    setConfirmDialog({
        isOpen: true,
        title: 'Delete Quiz',
        message: `Are you sure you want to delete "${name}"?\n\nThis action cannot be undone!`,
        type: 'danger',
        onConfirm: async () => {
            setConfirmDialog(prev => ({ ...prev, isOpen: false }));
            try {
                await Axios.delete(`/quiz/${id}`);
                showToast(`Quiz "${name}" deleted successfully!`, "success");
                fetchQuizzes();
            } catch (error) {
                showToast("Failed to delete quiz. Please try again.", "error");
            }
        }
    });
};

// Удаление User
const handleDeleteUser = (userId: string, username: string) => {
    setConfirmDialog({
        isOpen: true,
        title: 'Delete User',
        message: `Are you sure you want to delete user "${username}"?\n\nThis action cannot be undone!\nAll user data will be permanently removed.`,
        type: 'danger',
        onConfirm: async () => {
            setConfirmDialog(prev => ({ ...prev, isOpen: false }));
            try {
                await deleteUser(userId);
                showToast(`User "${username}" deleted successfully!`, "success");
                fetchUsers();
            } catch (error: any) {
                const errorMessage = error.response?.data?.message || "Failed to delete user.";
                showToast(errorMessage, "error");
            }
        }
    });
};
```

5. **Компоненты в JSX:**
```typescript
return (
    <div className="app-container">
        {/* Confirm Dialog */}
        <ConfirmDialog
            isOpen={confirmDialog.isOpen}
            title={confirmDialog.title}
            message={confirmDialog.message}
            type={confirmDialog.type}
            onConfirm={confirmDialog.onConfirm}
            onCancel={() => setConfirmDialog(prev => ({ ...prev, isOpen: false }))}
            confirmText="Yes"
            cancelText="No"
        />

        {/* Toast Notification */}
        <Toast
            isVisible={toast.isVisible}
            message={toast.message}
            type={toast.type}
            onClose={() => setToast(prev => ({ ...prev, isVisible: false }))}
        />
        
        {/* Остальной контент */}
    </div>
);
```

---

## 📂 Новые файлы

1. `front/src/components/ConfirmDialog.tsx` - компонент модального окна
2. `front/src/styles/ConfirmDialog.css` - стили для модального окна
3. `front/src/components/Toast.tsx` - компонент уведомлений
4. `front/src/styles/Toast.css` - стили для уведомлений

## 📝 Измененные файлы

1. `front/src/pages/AdminDashboard.tsx` - обновлены обработчики удаления

---

## 🎨 Дизайн-фичи

### ConfirmDialog:
- ✨ Плавное появление с анимацией
- 🎯 Центрирование на экране
- 🌑 Затемненный фон (50% opacity)
- 🔘 Градиентные кнопки с hover эффектами
- 📱 Адаптивный дизайн для мобильных
- 🎭 Иконки по типу (🗑️, ⚠️, ℹ️)
- ⚡ Тени и глубина для объема

### Toast:
- 🚀 Появление справа с анимацией
- ⏱️ Автоматическое закрытие через 3 секунды
- 🎨 Цветная левая граница по типу
- 🌈 Градиентный фон
- ✅ Иконки (✅, ❌, ⚠️, ℹ️)
- ❌ Кнопка ручного закрытия
- 📱 Адаптивность для мобильных

---

## 🔥 Преимущества новых компонентов

### По сравнению со стандартными alert/confirm:

1. **Дизайн:**
   - ✅ Современный и стильный внешний вид
   - ✅ Соответствует общему стилю приложения
   - ✅ Брендинг и кастомизация

2. **UX:**
   - ✅ Плавные анимации
   - ✅ Интуитивное взаимодействие
   - ✅ Автоматическое закрытие (Toast)
   - ✅ Закрытие по клику на фон

3. **Функциональность:**
   - ✅ Кастомные тексты кнопок
   - ✅ Разные типы (danger, warning, info)
   - ✅ Программное управление
   - ✅ Множество уведомлений одновременно

4. **Доступность:**
   - ✅ Понятные иконки
   - ✅ Четкие сообщения
   - ✅ Кнопки с hover эффектами
   - ✅ Адаптивный дизайн

---

## 🧪 Как протестировать

1. Запустите приложение
2. Войдите как администратор
3. Попробуйте удалить Quiz или пользователя
4. Наблюдайте:
   - Красивое модальное окно с кнопками Yes/No
   - После подтверждения - Toast уведомление справа вверху
   - Автоматическое закрытие Toast через 3 секунды
   - Плавные анимации

---

## 💡 Возможности расширения

### ConfirmDialog:
1. Добавить кастомные иконки
2. Добавить input поля для подтверждения (например, "type DELETE to confirm")
3. Добавить прогресс-бар для операций
4. Добавить звуковые эффекты

### Toast:
1. Стек уведомлений (несколько Toast одновременно)
2. Позиция (top-right, top-left, bottom-right, bottom-left)
3. Прогресс-бар закрытия
4. Action button в уведомлении
5. Rich content (HTML, изображения)

---

## ✅ Результат

Теперь приложение имеет:
- ✅ Профессиональный внешний вид
- ✅ Современные UI компоненты
- ✅ Лучший UX для пользователей
- ✅ Соответствие лучшим практикам веб-дизайна
- ✅ Никаких стандартных браузерных диалогов!

---

**Дата обновления:** 2025-11-09  
**Статус:** ✅ Завершено  
**Версия:** 1.1.0








