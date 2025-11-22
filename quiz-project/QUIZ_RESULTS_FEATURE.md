# 📊 Quiz Results Feature

## Ընդհանուր նկարագրություն
Այս feature-ը թույլ է տալիս admin-ին տեսնել ով անցել է quiz-ը և ինչ արդյունք ունի։

---

## 🎯 Ֆունկցիոնալություն

### Օգտատերերի համար:
- Quiz-ը անցնելուց հետո արդյունքը ավտոմատ պահվում է database-ում
- Պահվում է username, score, date

### Admin-ի համար:
- **Results button** - Յուրաքանչյուր quiz card-ում
- **Results page** - Ցույց է տալիս բոլոր արդյունքները
- **Statistics** - Total attempts, average score, highest score
- **Sorted list** - Արդյունքները դասակարգված են score-ի (percentage) հիման վրա

---

## 📁 Ստեղծված ֆայլեր

### Backend:
1. **`back/models/quizResult.js`** - QuizResult model
   - quiz_id
   - user_id
   - username
   - score (correct, total, percentage)
   - answers (detailed results)
   - completed_at

### Frontend:
1. **`front/src/pages/QuizResults.tsx`** - Results page
2. **`front/src/api/types.ts`** - Ավելացված QuizResult types

---

## 🔗 API Endpoints

### 1. POST /quiz/:id/submit
**Նկարագրություն:** Submit quiz and save result  
**Authentication:** Required (authenticateToken)  
**Request:**
```json
{
  "answers": {
    "questionId1": "answerId1",
    "questionId2": "answerId2"
  }
}
```

**Response:**
```json
{
  "message": "Quiz submitted successfully",
  "resultId": "...",
  "score": {
    "correct": 15,
    "total": 20,
    "percentage": 75
  },
  "results": [...]
}
```

---

### 2. GET /quiz/:id/results
**Նկարագրություն:** Get all results for a quiz  
**Authentication:** Required (Admin only)  
**Response:**
```json
{
  "quiz": {
    "_id": "...",
    "name": "Python Basics",
    "description": "..."
  },
  "results": [
    {
      "_id": "...",
      "quiz_id": "...",
      "user_id": "...",
      "username": "john_doe",
      "score": {
        "correct": 18,
        "total": 20,
        "percentage": 90
      },
      "completed_at": "2025-11-09T..."
    }
  ],
  "stats": {
    "totalAttempts": 25,
    "averageScore": 78,
    "highestScore": 95
  }
}
```

---

## 🎨 UI Features

### Results Page:
- **Header** - Quiz name and description
- **Statistics cards** - Total attempts, average score, highest score
- **Results table**:
  - Rank (#)
  - Username
  - Score (correct/total)
  - Percentage badge (color-coded)
  - Result badge (🏆 Excellent, 🌟 Very Good, etc.)
  - Date and time

### Color Coding:
- 🟢 Green (80%+) - Success
- 🟡 Yellow (60-79%) - Warning
- 🔴 Red (<60%) - Danger

---

## 🚀 Ինչպես օգտագործել

### Admin:
1. Մուտք գործիր որպես admin
2. AdminDashboard-ում յուրաքանչյուր quiz-ի համար սեղմիր **📊 Results** button
3. Կտեսնես բոլոր արդյունքները sorted by score

### User:
1. Անցիր quiz-ը
2. Քո արդյունքը ավտոմատ պահվում է
3. Admin-ը կարող է տեսնել քո score-ը

---

## 🔒 Security

- Submit quiz route-ը պահանջում է authentication
- Results route-ը հասանելի է միայն admin-ին
- User-ի token-ը ավտոմատ ավելացվում է Axios-ի միջոցով

---

## 📊 Database Schema

**Collection:** `quizresults`

```javascript
{
  _id: ObjectId,
  quiz_id: ObjectId (ref: 'Quiz'),
  user_id: ObjectId (ref: 'User'),
  username: String,
  score: {
    correct: Number,
    total: Number,
    percentage: Number
  },
  answers: [{
    question_id: ObjectId,
    user_answer_id: ObjectId,
    is_correct: Boolean
  }],
  completed_at: Date,
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes:**
- quiz_id + created_at (for fast sorting)
- user_id + quiz_id (for user's results)

---

## ✅ Testing

1. **Backend վերագործարկել:**
   ```bash
   cd back
   npm start
   ```

2. **Frontend-ում անցնել մի quiz որպես user**

3. **Admin-ով տեսնել results:**
   - Login as admin
   - Click "📊 Results" button
   - Should see the submitted result

---

## 🎯 Future Improvements (Optional)

- [ ] User-ի համար "My Results" page
- [ ] Export results to CSV/Excel
- [ ] Detailed question-by-question analysis
- [ ] Time tracking (duration)
- [ ] Retry limit
- [ ] Leaderboard with ranking

---

## 📝 Notes

- Results-ը պահվում են անսահմանափակ
- Յուրաքանչյուր attempt-ի համար ստեղծվում է նոր record
- User-ը կարող է կրկին անցնել նույն quiz-ը

---

**Created:** 2025-11-09  
**Status:** ✅ Completed









