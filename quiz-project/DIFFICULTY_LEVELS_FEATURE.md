# 🎯 Difficulty Levels Feature

## Ընդհանուր նկարագրություն
Այս feature-ը թույլ է տալիս quiz-երին ավելացնել difficulty level՝ Easy, Medium, Hard, Legend։

---

## 🎯 Difficulty Levels

| Level | Icon | Color | Description |
|-------|------|-------|-------------|
| **Easy** | 🟢 | Green (#10b981) | Սկսնակների համար |
| **Medium** | 🟡 | Orange (#f59e0b) | Միջին մակարդակ (default) |
| **Hard** | 🔴 | Red (#ef4444) | Բարդ հարցեր |
| **Legend** | 👑 | Purple (#a855f7) | Փորձագետների համար |

---

## 📁 Փոփոխված ֆայլեր

### Backend:
1. **`back/models/quiz.js`**
   - Ավելացված `difficulty` field
   - Enum: ['easy', 'medium', 'hard', 'legend']
   - Default: 'medium'

2. **`back/routes/quiz.js`**
   - POST /quiz route-ը ընդունում է difficulty
   - Validation

### Frontend:
1. **`front/src/api/types.ts`**
   - `QuizDifficulty` enum
   - Quiz type-ում `difficulty` field

2. **`front/src/pages/add-quiz.tsx`**
   - Difficulty selector UI
   - 4 buttons (easy, medium, hard, legend)
   - Color-coded selection

3. **`front/src/pages/AdminDashboard.tsx`**
   - Difficulty badge յուրաքանչյուր quiz card-ում
   - `getDifficultyBadge()` helper function

4. **`front/src/pages/UserDashboard.tsx`**
   - Difficulty badge ցուցադրում

5. **`front/src/pages/quizes.tsx`**
   - Difficulty badge ցուցադրում

---

## 🎨 UI/UX Features

### Add Quiz Page - Difficulty Selector:
```
🎯 Difficulty Level

┌─────────────┬─────────────┐
│ 🟢 Easy     │ 🟡 Medium   │  ← 2x2 Grid
├─────────────┼─────────────┤
│ 🔴 Hard     │ 👑 Legend   │
└─────────────┴─────────────┘
```

**Interactive Features:**
- **Selected state:**
  - Thick colored border (3px)
  - Background tint (color + 15% opacity)
  - Glow effect (box-shadow)
  - Scale(1.05) transform
  - Bold text

- **Hover state (unselected):**
  - Light background
  - Colored border

- **Colors:**
  - Easy: Green
  - Medium: Orange (default)
  - Hard: Red
  - Legend: Purple

---

### Quiz Cards - Difficulty Badge:

```
┌────────────────────────────┐
│ 📘 JavaScript Basics       │
│ Learn JavaScript...        │
│                            │
│ 📊 20 Questions            │
│ 🟡 Medium  ← Badge         │
│ 📅 Nov 9, 2025            │
│                            │
│ [▶️ Start] [✏️ Edit] [🗑️]  │
└────────────────────────────┘
```

**Badge Style:**
- Background: Color + 20% opacity
- Text color: Difficulty color
- Border: 2px solid (difficulty color)
- Rounded corners

---

## 🔗 API Changes

### POST /quiz
**Request:**
```json
{
  "name": "JavaScript Basics",
  "description": "Learn JavaScript fundamentals",
  "difficulty": "medium"
}
```

**Response:**
```json
{
  "message": "created",
  "quiz": {
    "_id": "...",
    "name": "JavaScript Basics",
    "description": "Learn JavaScript fundamentals",
    "difficulty": "medium",
    "createdAt": "2025-11-09T...",
    "updatedAt": "2025-11-09T..."
  }
}
```

**Validation:**
- difficulty must be one of: 'easy', 'medium', 'hard', 'legend'
- If not provided, defaults to 'medium'
- Case-insensitive (converts to lowercase)

---

## 📊 Database Schema

**Quiz Model:**
```javascript
{
  name: String (required, unique),
  description: String (required),
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard', 'legend'],
    default: 'medium',
    lowercase: true
  },
  createdAt: Date,
  updatedAt: Date
}
```

---

## 🎯 Ինչպես օգտագործել

### Admin - Create Quiz:

1. **Go to "Create New Quiz"**
2. **Fill name and description**
3. **Select difficulty:**
   - Click on 🟢 Easy / 🟡 Medium / 🔴 Hard / 👑 Legend
   - Selected button will highlight
4. **Click "Create Quiz"**
5. Quiz-ը կստեղծվի ընտրված difficulty-ով

---

### View Quiz:

**Admin Dashboard:**
- Յուրաքանչյուր quiz card ցույց է տալիս difficulty badge
- Badge-ը color-coded է

**User Dashboard:**
- User-ը նույնպես տեսնում է difficulty
- Կարող է ընտրել իր մակարդակին համապատասխան quiz-ներ

---

## 🎨 Visual Examples

### Easy Quiz:
```
🟢 Easy
Background: rgba(16, 185, 129, 0.2)
Color: #10b981
Border: 2px solid #10b981
```

### Medium Quiz:
```
🟡 Medium
Background: rgba(245, 158, 11, 0.2)
Color: #f59e0b
Border: 2px solid #f59e0b
```

### Hard Quiz:
```
🔴 Hard
Background: rgba(239, 68, 68, 0.2)
Color: #ef4444
Border: 2px solid #ef4444
```

### Legend Quiz:
```
👑 Legend
Background: rgba(168, 85, 247, 0.2)
Color: #a855f7
Border: 2px solid #a855f7
```

---

## 🔒 Default Behavior

- **New quizzes:** Default to 'medium' եթե difficulty չի նշված
- **Existing quizzes:** (առանց difficulty field) Ցույց տրվում է որպես 'medium'
- **Backend validation:** Մերժում է invalid difficulty values

---

## 🧪 Testing

1. **Backend վերագործարկել:**
   ```bash
   cd back
   npm start
   ```

2. **Frontend թարմացրու:** (F5)

3. **Test scenarios:**
   - ✅ Create quiz with 🟢 Easy
   - ✅ Create quiz with 🟡 Medium
   - ✅ Create quiz with 🔴 Hard
   - ✅ Create quiz with 👑 Legend
   - ✅ Verify difficulty badge shows in dashboard
   - ✅ Verify colors are correct
   - ✅ Verify default is medium

---

## 📝 Notes

- Difficulty-ը չի ազդում quiz-ի functionality-ի վրա
- Այն visual indicator է օգտատերերի համար
- Հնարավոր է ապագայում ավելացնել filtering by difficulty
- Scoring system կարող է կախված լինել difficulty-ից

---

## 🚀 Future Improvements (Optional)

- [ ] Filter quizzes by difficulty
- [ ] Sort quizzes by difficulty
- [ ] Difficulty-based scoring (harder = more points)
- [ ] Statistics by difficulty level
- [ ] Auto-suggest difficulty based on question count
- [ ] Difficulty icons animation on hover

---

**Created:** 2025-11-09  
**Status:** ✅ Completed









