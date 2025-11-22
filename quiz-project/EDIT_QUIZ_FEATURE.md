# ✏️ Edit Quiz Feature

## Ընդհանուր նկարագրություն
Այս feature-ը թույլ է տալիս admin-ին edit անել գոյություն ունեցող quiz-երի հարցերը և պատասխանները inline mode-ով։

---

## 🎯 Ֆունկցիոնալություն

### Inline Edit Mode:
- **✏️ Edit button** - Յուրաքանչյուր հարցի մոտ
- **Editable fields** - Հարցի text և բոլոր պատասխանները
- **Radio buttons** - Ճիշտ պատասխան նշելու համար
- **➕ Add Answer** - Նոր պատասխան ավելացնել
- **🗑️ Remove Answer** - Պատասխան ջնջել (minimum 2 պատասխան)
- **💾 Save / ❌ Cancel** buttons

---

## 📁 Փոփոխված ֆայլեր

### Backend:
1. **`back/routes/quiz.js`** - Ավելացված PUT route
   - `PUT /quiz/:quizId/question/:questionId`

### Frontend:
1. **`front/src/pages/edit-quiz.tsx`** - Ավելացված edit functionality

---

## 🔗 API Endpoint

### PUT /quiz/:quizId/question/:questionId

**Նկարագրություն:** Update question and its answers  
**Authentication:** Required (Admin only)  

**Request:**
```json
{
  "text": "Updated question text?",
  "answers": [
    {
      "text": "Answer 1",
      "is_correct": true
    },
    {
      "text": "Answer 2",
      "is_correct": false
    },
    {
      "text": "Answer 3",
      "is_correct": false
    }
  ]
}
```

**Response:**
```json
{
  "message": "Question updated successfully",
  "question": {
    "_id": "...",
    "text": "Updated question text?",
    "quiz_id": "..."
  }
}
```

**Validation:**
- Question text չի կարող դատարկ լինել
- Minimum 2 answers պետք է
- Առնվազն 1 answer պետք է correct լինի
- Բոլոր answer-ները պետք է text ունենան

---

## 🎨 UI/UX Features

### View Mode (Default):
- Հարցը ցուցադրվում է որպես text
- Պատասխանները ցուցադրվում են որպես list
- **✏️ Edit** և **🗑️ Delete** buttons

### Edit Mode:
- Background-ը փոխվում է (purple highlight)
- Border-ը փոխվում է (purple border)
- Հարցի text-ը դառնում է `<textarea>`
- Պատասխանները դառնում են `<input>` fields
- Radio button յուրաքանչյուր պատասխանի համար
- **➕ Add Answer** button
- **🗑️ Remove** button (եթե >2 answers)
- **💾 Save** և **❌ Cancel** buttons

---

## 🔄 Workflow

### Edit անելու համար:

1. **Click ✏️ Edit** button
2. **Փոխիր** question text-ը
3. **Փոխիր** answer texts-ը
4. **Նշիր** ճիշտ պատասխանը (radio button)
5. **Ավելացրու/Հեռացրու** պատասխաններ (optional)
6. **Click 💾 Save**

### Cancel անելու համար:

- **Click ❌ Cancel** - Փոփոխությունները չեն պահպանվի

---

## ✅ Validation Rules

### Question:
- ❌ Text չի կարող դատարկ լինել
- ✅ Minimum 3 characters

### Answers:
- ❌ Minimum 2 answers պետք է
- ❌ Առնվազն 1 answer correct պետք է
- ❌ Բոլոր answers-ը պետք է text ունենան

---

## 🎯 Ինչպես օգտագործել

### Admin:
1. Login որպես admin
2. Go to **Admin Dashboard**
3. Click **✏️ Edit** button quiz-ի վրա
4. Existing Questions section-ում click **✏️** button
5. Edit արա հարցը և պատասխանները
6. Click **💾 Save**

---

## 🛠️ Technical Details

### State Management:
```typescript
// Edit mode tracking
const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
const [editingQuestion, setEditingQuestion] = useState<QuestionForm | null>(null);
```

### Functions:
- `handleStartEdit(question)` - Սկսել edit mode-ը
- `handleCancelEdit()` - Cancel edit mode-ը
- `handleSaveEdit(questionId)` - Save փոփոխությունները
- `handleEditAnswerChange(index, text)` - Update answer text-ը
- `handleEditCorrectChange(index)` - Mark answer որպես correct
- `handleEditAddAnswer()` - Add նոր answer
- `handleEditRemoveAnswer(index)` - Remove answer

---

## 🔒 Security

- Edit route-ը հասանելի է միայն admin-ին (`requireAdmin` middleware)
- Authentication պահանջվում է
- Validation backend-ում և frontend-ում

---

## 🧪 Testing

1. **Backend վերագործարկել:**
   ```bash
   cd back
   npm start
   ```

2. **Frontend թարմացրու:** (F5)

3. **Test արա:**
   - Login as admin
   - Go to edit quiz page
   - Click ✏️ on a question
   - Edit text and answers
   - Save changes
   - Verify changes are saved

---

## 🎨 Visual Changes

### Normal State:
- Background: `var(--glass-white)`
- Border: `1px solid rgba(255, 255, 255, 0.1)`

### Edit State:
- Background: `rgba(168, 85, 247, 0.1)` (purple tint)
- Border: `2px solid var(--cosmic-purple)` (purple border)

---

## 📝 Notes

- Միայն մեկ հարցը կարող է edit mode-ում լինել միանգամից
- Cancel button-ը discard անում է փոփոխությունները
- Save-ից հետո quiz-ը reload է լինում

---

## 🚀 Future Improvements (Optional)

- [ ] Drag & drop պատասխանների համար
- [ ] Bulk edit multiple questions
- [ ] Undo/Redo functionality
- [ ] Question reordering
- [ ] Rich text editor հարցերի համար

---

**Created:** 2025-11-09  
**Status:** ✅ Completed









