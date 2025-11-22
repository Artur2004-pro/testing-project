# 📷 Question Images Feature

## Ընդհանուր նկարագրություն
Այս feature-ը թույլ է տալիս հարցերին նկարներ ավելացնել։ Օրինակ՝ կոդի screenshot-ներ, diagram-ներ, chart-եր, և այլն։

---

## 🎯 Ֆունկցիոնալություն

### Նկարներ ավելացնել:
- ✅ Quiz-ին նկար (cover image)
- ✅ Յուրաքանչյուր հարցին նկար
- ✅ File upload քո համակարգչից
- ✅ Instant preview
- ✅ Remove button

### Use Cases:
- 💻 **Code screenshots** - Ցույց տալ կոդ
- 📊 **Diagrams** - UML, flowcharts
- 📈 **Charts/Graphs** - Data visualization
- 🖼️ **Visual questions** - "What is this?"
- 🎨 **UI mockups** - Design questions

---

## 📁 Փոփոխված ֆայլեր

### Backend:
1. **`back/models/questions.js`**
   - Ավելացված `imageUrl` field

2. **`back/routes/quiz.js`**
   - POST `/quiz/:id/question` - Ընդունում է imageUrl
   - PUT `/quiz/:quizId/question/:questionId` - Update with imageUrl

3. **`back/middleware/upload.js`**
   - Multer configuration (արդեն կար)

### Frontend:
1. **`front/src/api/types.ts`**
   - Question type-ում `imageUrl` field

2. **`front/src/pages/add-quiz.tsx`**
   - Question image upload UI
   - Image preview
   - Upload logic

3. **`front/src/pages/pass-quiz.tsx`**
   - Question image display
   - Responsive layout

4. **`front/src/pages/edit-quiz.tsx`**
   - Support for imageUrl in updates

---

## 🎨 UI/UX

### Add Question - Image Upload:

```
❓ Question Text
[What does this code do?]

🖼️ Question Image (Optional - e.g., code screenshot)
┌─────────────────────────────┐
│                             │
│         📷                  │  ← Click to upload
│  Click to upload image      │
│  Code, diagram, chart       │
│  (Max 5MB)                  │
│                             │
└─────────────────────────────┘

↓ After upload

┌─────────────────────────────┐
│  ┌───────────────────────┐ │
│  │                       │ │
│  │  [Code Screenshot]    │ │  ← Preview
│  │                       │ │
│  └───────────────────────┘ │
│            [🗑️]            │
└─────────────────────────────┘
```

---

### Pass Quiz - Question Display:

```
┌────────────────────────────────────┐
│ 1  What does this code do?        │
│                                    │
│    ┌──────────────────────────┐   │
│    │                          │   │
│    │   [Code Screenshot]      │   │ ← Image
│    │                          │   │
│    └──────────────────────────┘   │
│                                    │
│    ○ Creates a function            │
│    ○ Declares a variable           │
│    ○ Imports a module              │
│    ○ Defines a class               │
└────────────────────────────────────┘
```

---

## 📊 Database Schema

**Questions Model:**
```javascript
{
  text: String (required),
  quiz_id: ObjectId (required),
  imageUrl: {
    type: String,
    trim: true,
    default: null
  },
  createdAt: Date,
  updatedAt: Date
}
```

---

## 🔗 API Changes

### POST /quiz/:id/question

**Request:**
```json
{
  "text": "What does this Python code do?",
  "imageUrl": "/uploads/quiz-images/quiz-1762690891609-919346267.png",
  "answers": [
    {
      "text": "Creates a function",
      "is_correct": true
    },
    {
      "text": "Declares a variable",
      "is_correct": false
    }
  ]
}
```

---

### PUT /quiz/:quizId/question/:questionId

**Request:**
```json
{
  "text": "Updated question text",
  "imageUrl": "/uploads/quiz-images/quiz-...",
  "answers": [...]
}
```

---

## 🎯 Ինչպես օգտագործել

### Create Quiz with Question Images:

1. **Create Quiz** with cover image
2. **Add Question**
3. **Type question text**
4. **Click 📷 upload box**
5. **Select image** (code screenshot, diagram, etc.)
6. **See instant preview**
7. **Add answers**
8. **Click "Add Question"**

**Upload flow:**
```
1. Select image → Preview shows
2. Click "Add Question" → Image uploads
3. Question saves with image URL
4. Done! ✅
```

---

### Take Quiz with Images:

1. **Start Quiz**
2. **See question text**
3. **See image** (if available)
4. **Select answer**
5. **Submit**

---

## 📸 Image Features

### Validation:
- ✅ File types: JPG, PNG, GIF, WEBP
- ✅ Max size: 5MB
- ✅ Instant validation feedback

### Display:
- ✅ Preview before upload
- ✅ Remove button
- ✅ Responsive sizing
- ✅ Black background for code screenshots
- ✅ Object-fit: contain (չի crop-վում)

### Storage:
- ✅ Unique filenames
- ✅ Organized in `/uploads/quiz-images/`
- ✅ Served as static files

---

## 🎨 Visual Examples

### Code Screenshot Question:
```
┌───────────────────────────────────┐
│ 1  What is the output of this?   │
│                                   │
│    ┌─────────────────────────┐   │
│    │ def greet(name):        │   │
│    │     return f"Hi {name}" │   │ ← Code image
│    │                         │   │
│    │ print(greet("Python"))  │   │
│    └─────────────────────────┘   │
│                                   │
│    ○ Hi Python                    │
│    ○ Hi name                      │
│    ○ Error                        │
└───────────────────────────────────┘
```

### Diagram Question:
```
┌───────────────────────────────────┐
│ 5  Which design pattern is this?  │
│                                   │
│    ┌─────────────────────────┐   │
│    │                         │   │
│    │  [UML Diagram Image]    │   │ ← Diagram
│    │                         │   │
│    └─────────────────────────┘   │
│                                   │
│    ○ Singleton                    │
│    ○ Factory                      │
│    ○ Observer                     │
└───────────────────────────────────┘
```

---

## 🧪 Testing Steps

### Backend վերագործարկել:
```bash
cd back
npm start
```

Սպասիր:
```
✅ Server is running on port 4002
✅ MongoDB Connected
```

### Test Scenario 1 - Add Question with Image:

1. Login as admin
2. Create new quiz (or edit existing)
3. Add question
4. Upload image (code screenshot)
5. See preview
6. Add answers
7. Save question
8. ✅ Success!

### Test Scenario 2 - Take Quiz with Image:

1. Login as user
2. Start quiz
3. See question with image
4. Image displays properly
5. Answer question
6. ✅ Works!

---

## 💡 Best Practices

### Image Types:
- **Code:** Use dark theme, clear font
- **Diagrams:** High contrast, simple
- **Charts:** Clear labels, readable
- **Screenshots:** Crop to relevant part

### Image Size:
- Optimal: 500-800px width
- Max: 5MB file size
- Format: PNG for code (sharp text)

### Tips:
- 📸 Screenshot tools: Snipping Tool, LightShot
- 🎨 Code theme: Dark theme լավագույնն է
- 📏 Crop: Ավելացրու միայն relevant part-ը
- 🔤 Font size: Մեծ լինի, readable

---

## 📊 Storage

**Location:** `back/uploads/quiz-images/`

**Filename format:** `quiz-{timestamp}-{random}.{ext}`

**Example:**
```
quiz-1762690891609-919346267.png
quiz-1762691130064-835997354.png
```

---

## 🎯 Example Use Cases

### 1. Python Code Question:
```python
def factorial(n):
    if n == 0:
        return 1
    return n * factorial(n-1)

print(factorial(5))
```
Question: "What is the output?"

### 2. HTML/CSS Question:
Upload screenshot of HTML code
Question: "What will this display?"

### 3. Algorithm Question:
Upload flowchart diagram
Question: "What algorithm is this?"

### 4. Database Question:
Upload ER diagram
Question: "What is the relationship?"

---

## 🚀 Features Summary

### ✅ Quiz Images:
- Cover image for quiz card
- Upload from computer
- Preview before save
- Remove option

### ✅ Question Images:
- Code screenshots
- Diagrams, charts
- Visual content
- Upload per question
- Display in quiz

### ✅ Storage & Serving:
- Multer file upload
- Unique filenames
- Static file serving
- 5MB max size

---

**Created:** 2025-11-09  
**Status:** ✅ Completed

---

## 📝 Quick Start

1. **Backend վերագործարկել:**
   ```bash
   cd back
   npm start
   ```

2. **Frontend թարմացրու:** F5

3. **Test արա:**
   - Create quiz → Upload quiz image ✅
   - Add question → Upload question image ✅
   - Take quiz → See images ✅

Հիմա կոդի screenshot-ներ կարող ես ավելացնել! 🚀









