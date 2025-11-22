# 🖼️ Quiz Images Feature

## Ընդհանուր նկարագրություն
Այս feature-ը թույլ է տալիս quiz-երին ավելացնել նկարներ՝ օգտագործելով image URL։

---

## 🎯 Ֆունկցիոնալություն

### Image URL:
- Quiz ստեղծելիս հնարավորություն նկարի URL ավելացնելու
- Optional field (կարելի է թողնել դատարկ)
- Ցույց է տրվում dashboard-ներում որպես cover image

### Default Images:
Եթե image URL չկա, ավտոմատ ցույց է տրվում default image՝ հիմնված:
1. **Quiz name-ի վրա** (օր․ Python, JavaScript, React)
2. **Difficulty level-ի վրա** (Easy, Medium, Hard, Legend)

---

## 📁 Փոփոխված ֆայլեր

### Backend:
1. **`back/models/quiz.js`**
   - Ավելացված `imageUrl` field (String, optional)

2. **`back/routes/quiz.js`**
   - POST /quiz route-ը ընդունում է imageUrl

### Frontend:
1. **`front/src/api/types.ts`**
   - Quiz type-ում `imageUrl?: string | null`

2. **`front/src/pages/add-quiz.tsx`**
   - Image URL input field
   - Placeholder և hint

3. **`front/src/pages/AdminDashboard.tsx`**
   - Image display
   - Default images helper function
   - Fallback mechanism

4. **`front/src/pages/UserDashboard.tsx`**
   - Image display
   - Default images

5. **`front/src/pages/quizes.tsx`**
   - Image display

---

## 🎨 UI/UX

### Add Quiz Page:

```
📝 Quiz Name
[Python Programming]

📖 Quiz Description  
[Learn Python basics...]

🖼️ Image URL (Optional)
[https://example.com/python.jpg]
💡 Add an image URL for your quiz (e.g., from Unsplash, Imgur)

🎯 Difficulty Level
[🟡 Medium]
```

---

### Dashboard - Quiz Card:

```
┌─────────────────────────────┐
│  ┌───────────────────────┐  │
│  │                       │  │
│  │   [Quiz Image 🐍]     │  │ ← 180px height
│  │                       │  │
│  └───────────────────────┘  │
│                             │
│  Python Programming         │
│  Learn Python basics        │
│  📊 15 Questions            │
│  🟡 Medium                  │
│  📅 Nov 9, 2025            │
│                             │
│  [▶️ Start] [✏️ Edit]       │
└─────────────────────────────┘
```

**Image Features:**
- Width: 100%
- Height: 180px
- Rounded corners (12px)
- Object-fit: cover
- Quiz icon overlay (top-right corner)
- Shadow on icon for visibility

---

## 🔗 API Changes

### POST /quiz

**Request:**
```json
{
  "name": "Python Programming",
  "description": "Learn Python basics",
  "difficulty": "medium",
  "imageUrl": "https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=400"
}
```

**Response:**
```json
{
  "message": "created",
  "quiz": {
    "_id": "...",
    "name": "Python Programming",
    "description": "Learn Python basics",
    "difficulty": "medium",
    "imageUrl": "https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=400",
    "createdAt": "...",
    "updatedAt": "..."
  }
}
```

---

## 📊 Database Schema

**Quiz Model:**
```javascript
{
  name: String (required),
  description: String (required),
  difficulty: String (enum),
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

## 🎨 Default Images Logic

### Language/Tech Specific:

| Quiz Name Contains | Image |
|-------------------|-------|
| `python` | Python code image |
| `javascript` or `js` | JavaScript code image |
| `react` | React logo/code |
| `html` or `css` | Web development |
| `node` | Node.js |
| `java` | Java code |

### Difficulty Based (Fallback):

| Difficulty | Image Theme |
|-----------|-------------|
| Easy | Bright, simple |
| Medium | Balanced |
| Hard | Dark, complex |
| Legend | Epic, impressive |

---

## 🖼️ Image Sources

### Recommended:
1. **Unsplash** - https://unsplash.com/
   - Free high-quality images
   - No attribution required
   - Direct URLs work

2. **Imgur** - https://imgur.com/
   - Easy upload
   - Direct links

3. **Cloudinary** - https://cloudinary.com/
   - Image hosting + optimization

---

## ✅ Error Handling

### Image Load Failure:
```javascript
onError={(e) => {
    e.currentTarget.src = getDefaultImage(quiz.name, quiz.difficulty);
}}
```

**Behavior:**
1. Փորձում է load անել custom image URL
2. Եթե fails - ցույց է տալիս default image
3. Default image-ը ընտրվում է quiz name-ի կամ difficulty-ի հիման վրա

---

## 🎯 Ինչպես օգտագործել

### Admin - Add Quiz:

1. **Click ➕ Create New Quiz**
2. **Fill name and description**
3. **Add image URL (optional):**
   - Go to Unsplash: https://unsplash.com/
   - Search "python programming"
   - Right-click image → Copy image address
   - Paste in Image URL field
4. **Or leave empty** - կօգտագործվի default image
5. **Create quiz**

---

### Finding Good Images:

**Unsplash Search Terms:**
- "programming code"
- "python code"
- "javascript developer"
- "web development"
- "coding screen"
- "software engineering"

**Direct Unsplash URLs:**
```
Python:     https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=400
JavaScript: https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=400
React:      https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=400
Web Dev:    https://images.unsplash.com/photo-1507721999472-8ed4421c4af2?w=400
```

---

## 📱 Responsive Design

**Desktop:**
- Image height: 180px
- Full width card
- Crisp, clear display

**Mobile:**
- Same height
- Scales proportionally
- Maintains aspect ratio

---

## 🧪 Testing

1. **Backend վերագործարկել:**
   ```bash
   cd back
   npm start
   ```

2. **Frontend թարմացրու:** (F5)

3. **Test scenarios:**
   - ✅ Create quiz **with** image URL
   - ✅ Create quiz **without** image URL (default)
   - ✅ Invalid image URL (fallback)
   - ✅ Python quiz → Python image
   - ✅ JavaScript quiz → JS image
   - ✅ Generic quiz → Difficulty-based image

---

## 🎨 Visual Examples

### With Custom Image:
```
┌─────────────────────────┐
│ [Python Snake Photo]   │ ← Custom URL
│                        │
│ Python Programming 🐍  │
└─────────────────────────┘
```

### With Default Image:
```
┌─────────────────────────┐
│ [Code on Screen]       │ ← Auto-selected
│                        │
│ Python Programming 🐍  │
└─────────────────────────┘
```

---

## 💡 Tips

1. **Use ?w=400** - Optimizes Unsplash images
2. **Square or landscape** - Works best
3. **High contrast** - Icon visible on top
4. **Relevant images** - Match quiz topic
5. **Optional field** - Don't need for every quiz

---

## 🚀 Future Improvements (Optional)

- [ ] Image upload (file upload instead of URL)
- [ ] Image gallery/picker
- [ ] Image resize/crop tool
- [ ] Multiple images per quiz
- [ ] Image optimization
- [ ] CDN integration
- [ ] Image search integration

---

**Created:** 2025-11-09  
**Status:** ✅ Completed









