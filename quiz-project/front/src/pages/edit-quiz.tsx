import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { Axios, API_BASE_URL } from '../api';
import { Quiz } from '../api/types';
import '../App.css';

type QuestionForm = {
    text: string;
    answers: Array<{
        text: string;
        is_correct: boolean;
    }>;
    imageUrl?: string | null;
    imageFile?: File | null;
    imagePreview?: string | null;
};

export const EditQuiz = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    
    const [quiz, setQuiz] = useState<Quiz | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState<string | null>(null);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Quiz image state
    const [quizImageFile, setQuizImageFile] = useState<File | null>(null);
    const [quizImagePreview, setQuizImagePreview] = useState<string | null>(null);
    const [uploadingQuizImage, setUploadingQuizImage] = useState(false);
    const [updatingQuiz, setUpdatingQuiz] = useState(false);

    // Current question being added
    const [currentQuestion, setCurrentQuestion] = useState<QuestionForm>({
        text: '',
        answers: [
            { text: '', is_correct: false },
            { text: '', is_correct: false }
        ],
        imageUrl: null,
        imageFile: null,
        imagePreview: null
    });

    // Edit mode state
    const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
    const [editingQuestion, setEditingQuestion] = useState<QuestionForm | null>(null);

    useEffect(() => {
        fetchQuiz();
    }, [id]);

    const fetchQuiz = async () => {
        if (!id) return;
        
        setLoading(true);
        try {
            const response = await Axios.get<{ quiz: Quiz }>(`/quiz/${id}`);
            setQuiz(response.data.quiz);
            // Set initial image preview if quiz has image
            if (response.data.quiz.imageUrl) {
                setQuizImagePreview(`${API_BASE_URL}${response.data.quiz.imageUrl}`);
            }
            setError('');
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to load quiz');
        } finally {
            setLoading(false);
        }
    };

    // ============================================
    // Quiz Image Handling
    // ============================================
    const handleQuizImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validate file type
        const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
        if (!validTypes.includes(file.type)) {
            setError('Please select a valid image file (jpg, png, gif, webp)');
            return;
        }

        // Validate file size (5MB max)
        if (file.size > 5 * 1024 * 1024) {
            setError('Image size must be less than 5MB');
            return;
        }

        setQuizImageFile(file);
        setError('');

        // Create preview
        const reader = new FileReader();
        reader.onloadend = () => {
            setQuizImagePreview(reader.result as string);
        };
        reader.readAsDataURL(file);
    };

    const handleRemoveQuizImage = () => {
        setQuizImageFile(null);
        // If quiz had an image, we need to keep track that user wants to remove it
        // So we set preview to null but mark that we need to update
        setQuizImagePreview(null);
    };

    const uploadQuizImage = async (file: File): Promise<string | null> => {
        try {
            const formData = new FormData();
            formData.append('image', file);

            console.log('📤 Uploading quiz image...');
            const response = await Axios.post('/quiz/upload-image', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            console.log('✅ Quiz image uploaded:', response.data.imageUrl);
            return response.data.imageUrl;
        } catch (err: any) {
            console.error('❌ Quiz image upload failed:', err);
            throw new Error(err.response?.data?.message || 'Failed to upload image');
        }
    };

    const handleUpdateQuizImage = async () => {
        if (!id || !quiz) return;

        setError('');
        setUpdatingQuiz(true);

        try {
            // Upload image first if selected
            let uploadedImageUrl: string | null = null;
            
            if (quizImageFile) {
                // User selected a new image
                console.log('📤 Uploading new quiz image...');
                uploadedImageUrl = await uploadQuizImage(quizImageFile);
            } else if (!quizImagePreview && quiz.imageUrl) {
                // User removed the existing image
                uploadedImageUrl = null;
            } else {
                // No changes
                setSuccess('No changes to save');
                setTimeout(() => setSuccess(''), 2000);
                setUpdatingQuiz(false);
                return;
            }

            // Update quiz with new image
            await Axios.put(`/quiz/${id}`, {
                imageUrl: uploadedImageUrl
            });

            // Update local state
            setQuiz({
                ...quiz,
                imageUrl: uploadedImageUrl
            });

            // Reset image file state
            setQuizImageFile(null);
            if (uploadedImageUrl) {
                setQuizImagePreview(`${API_BASE_URL}${uploadedImageUrl}`);
            } else {
                setQuizImagePreview(null);
            }

            setSuccess('Quiz image updated successfully!');
            setTimeout(() => setSuccess(''), 3000);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to update quiz image');
        } finally {
            setUpdatingQuiz(false);
        }
    };

    // ============================================
    // Question Image Handling
    // ============================================
    const handleQuestionImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validate file type
        const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
        if (!validTypes.includes(file.type)) {
            setError('Please select a valid image file (jpg, png, gif, webp)');
            return;
        }

        // Validate file size (5MB max)
        if (file.size > 5 * 1024 * 1024) {
            setError('Image size must be less than 5MB');
            return;
        }

        setError('');

        // Create preview
        const reader = new FileReader();
        reader.onloadend = () => {
            setCurrentQuestion({
                ...currentQuestion,
                imageFile: file,
                imagePreview: reader.result as string
            });
        };
        reader.readAsDataURL(file);
    };

    const handleRemoveQuestionImage = () => {
        setCurrentQuestion({
            ...currentQuestion,
            imageFile: null,
            imagePreview: null,
            imageUrl: null
        });
    };

    const uploadQuestionImage = async (file: File): Promise<string | null> => {
        try {
            const formData = new FormData();
            formData.append('image', file);

            console.log('📤 Uploading question image...');
            const response = await Axios.post('/quiz/upload-image', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            console.log('✅ Question image uploaded:', response.data.imageUrl);
            return response.data.imageUrl;
        } catch (err: any) {
            console.error('❌ Question image upload failed:', err);
            throw new Error(err.response?.data?.message || 'Failed to upload image');
        }
    };

    // ============================================
    // Edit Question
    // ============================================
    const handleStartEdit = (question: any) => {
        setEditingQuestionId(question._id);
        setEditingQuestion({
            text: question.text,
            answers: question.answers.map((a: any) => ({
                text: a.text,
                is_correct: a.is_correct || false
            }))
        });
        setError('');
    };

    const handleCancelEdit = () => {
        setEditingQuestionId(null);
        setEditingQuestion(null);
        setError('');
    };

    const handleSaveEdit = async (questionId: string) => {
        if (!editingQuestion) return;

        // Validation
        if (!editingQuestion.text.trim()) {
            setError('Question text cannot be empty');
            return;
        }

        if (editingQuestion.answers.length < 2) {
            setError('Question must have at least 2 answers');
            return;
        }

        const hasCorrectAnswer = editingQuestion.answers.some(a => a.is_correct);
        if (!hasCorrectAnswer) {
            setError('At least one answer must be marked as correct');
            return;
        }

        const allAnswersFilled = editingQuestion.answers.every(a => a.text.trim());
        if (!allAnswersFilled) {
            setError('All answers must have text');
            return;
        }

        setSaving(true);
        setError('');

        try {
            await Axios.put(`/quiz/${id}/question/${questionId}`, {
                text: editingQuestion.text,
                answers: editingQuestion.answers
            });
            setSuccess('Question updated successfully!');
            
            // Reload quiz
            await fetchQuiz();
            
            // Reset edit mode
            setEditingQuestionId(null);
            setEditingQuestion(null);
            
            setTimeout(() => setSuccess(''), 2000);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to update question');
        } finally {
            setSaving(false);
        }
    };

    const handleEditAnswerChange = (index: number, text: string) => {
        if (!editingQuestion) return;
        const newAnswers = [...editingQuestion.answers];
        newAnswers[index].text = text;
        setEditingQuestion({ ...editingQuestion, answers: newAnswers });
    };

    const handleEditCorrectChange = (index: number) => {
        if (!editingQuestion) return;
        const newAnswers = editingQuestion.answers.map((a, i) => ({
            ...a,
            is_correct: i === index
        }));
        setEditingQuestion({ ...editingQuestion, answers: newAnswers });
    };

    const handleEditAddAnswer = () => {
        if (!editingQuestion) return;
        setEditingQuestion({
            ...editingQuestion,
            answers: [...editingQuestion.answers, { text: '', is_correct: false }]
        });
    };

    const handleEditRemoveAnswer = (index: number) => {
        if (!editingQuestion) return;
        if (editingQuestion.answers.length <= 2) {
            setError('Question must have at least 2 answers');
            return;
        }
        const newAnswers = editingQuestion.answers.filter((_, i) => i !== index);
        setEditingQuestion({ ...editingQuestion, answers: newAnswers });
    };

    // ============================================
    // Delete Question
    // ============================================
    const handleDeleteQuestion = async (questionId: string, questionText: string) => {
        if (!confirm(`Are you sure you want to delete this question?\n\n"${questionText}"`)) {
            return;
        }

        setDeleting(questionId);
        setError('');

        try {
            await Axios.delete(`/quiz/${id}/question/${questionId}`);
            setSuccess('Question deleted successfully!');
            
            // Reload quiz
            await fetchQuiz();
            
            setTimeout(() => setSuccess(''), 2000);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to delete question');
        } finally {
            setDeleting(null);
        }
    };

    // ============================================
    // Add New Question
    // ============================================
    const handleAddAnswer = () => {
        setCurrentQuestion({
            ...currentQuestion,
            answers: [...currentQuestion.answers, { text: '', is_correct: false }]
        });
    };

    const handleRemoveAnswer = (index: number) => {
        if (currentQuestion.answers.length <= 2) {
            setError('Question must have at least 2 answers');
            return;
        }
        const newAnswers = currentQuestion.answers.filter((_, i) => i !== index);
        setCurrentQuestion({ ...currentQuestion, answers: newAnswers });
    };

    const handleAnswerTextChange = (index: number, text: string) => {
        const newAnswers = [...currentQuestion.answers];
        newAnswers[index].text = text;
        setCurrentQuestion({ ...currentQuestion, answers: newAnswers });
    };

    const handleAnswerCorrectChange = (index: number) => {
        const newAnswers = currentQuestion.answers.map((answer, i) => ({
            ...answer,
            is_correct: i === index
        }));
        setCurrentQuestion({ ...currentQuestion, answers: newAnswers });
    };

    const validateQuestion = (): boolean => {
        if (!currentQuestion.text.trim()) {
            setError('Question text is required');
            return false;
        }

        if (currentQuestion.answers.length < 2) {
            setError('Question must have at least 2 answers');
            return false;
        }

        const hasEmptyAnswer = currentQuestion.answers.some(a => !a.text.trim());
        if (hasEmptyAnswer) {
            setError('All answers must have text');
            return false;
        }

        const hasCorrectAnswer = currentQuestion.answers.some(a => a.is_correct);
        if (!hasCorrectAnswer) {
            setError('Please mark one answer as correct');
            return false;
        }

        return true;
    };

    const handleSaveQuestion = async () => {
        if (!validateQuestion()) return;
        if (!id) return;

        setError('');
        setSaving(true);

        try {
            // Upload question image first if selected
            let uploadedImageUrl = null;
            if (currentQuestion.imageFile) {
                console.log('📤 Uploading question image...');
                uploadedImageUrl = await uploadQuestionImage(currentQuestion.imageFile);
            }

            await Axios.post(`/quiz/${id}/question`, {
                text: currentQuestion.text.trim(),
                answers: currentQuestion.answers.map(a => ({
                    text: a.text.trim(),
                    is_correct: a.is_correct
                })),
                imageUrl: uploadedImageUrl
            });

            // Reset current question
            setCurrentQuestion({
                text: '',
                answers: [
                    { text: '', is_correct: false },
                    { text: '', is_correct: false }
                ],
                imageUrl: null,
                imageFile: null,
                imagePreview: null
            });
            
            setSuccess('Question added successfully!');
            
            // Reload quiz to show new question
            await fetchQuiz();
            
            setTimeout(() => setSuccess(''), 2000);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to add question');
        } finally {
            setSaving(false);
        }
    };

    const handleFinish = () => {
        navigate('/');
    };

    // ============================================
    // RENDER: Loading State
    // ============================================
    if (loading) {
        return (
            <div className="app-container">
                <div className="loading">
                    <div className="loading-spinner"></div>
                    <h3>Loading quiz...</h3>
                </div>
            </div>
        );
    }

    if (!quiz) {
        return (
            <div className="app-container">
                <div className="empty-state">
                    <div className="empty-state-icon">❌</div>
                    <h3>Quiz not found</h3>
                    <p>The quiz you're looking for doesn't exist.</p>
                    <Link to="/" className="btn btn-primary">
                        ← Back to Dashboard
                    </Link>
                </div>
            </div>
        );
    }

    // ============================================
    // RENDER: Edit Quiz
    // ============================================
    return (
        <div className="app-container">
            <div className="app-header">
                <div>
                    <Link to="/" style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                        ← Back to Dashboard
                    </Link>
                    <h1>✏️ Edit Quiz</h1>
                    <p style={{ color: 'var(--text-secondary)', marginTop: '5px' }}>
                        <strong style={{ color: 'var(--cosmic-cyan)' }}>{quiz.name}</strong>
                    </p>
                </div>
                <div className="header-actions">
                    <span className="quiz-badge primary">
                        📊 {quiz.questions?.length || 0} Question{quiz.questions?.length !== 1 ? 's' : ''}
                    </span>
                </div>
            </div>

            {error && (
                <div style={{
                    padding: '16px 20px',
                    background: 'rgba(255, 51, 102, 0.15)',
                    border: '2px solid var(--neon-red)',
                    borderRadius: 'var(--border-radius-sm)',
                    color: 'var(--neon-red)',
                    marginBottom: '25px',
                    fontWeight: '600',
                    animation: 'shake 0.5s ease-out'
                }}>
                    ❌ {error}
                </div>
            )}

            {success && (
                <div style={{
                    padding: '16px 20px',
                    background: 'rgba(0, 255, 135, 0.15)',
                    border: '2px solid var(--neon-green)',
                    borderRadius: 'var(--border-radius-sm)',
                    color: 'var(--neon-green)',
                    marginBottom: '25px',
                    fontWeight: '600',
                    animation: 'fadeIn 0.3s ease-out'
                }}>
                    ✅ {success}
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '25px' }}>
                {/* Left: Add New Question */}
                <div className="container">
                    <h2 style={{ 
                        fontSize: '1.5rem', 
                        color: 'var(--text-primary)',
                        marginBottom: '10px'
                    }}>
                        ➕ Add New Question
                    </h2>
                    <p style={{ 
                        color: 'var(--text-secondary)', 
                        marginBottom: '25px',
                        fontSize: '0.9rem'
                    }}>
                        Add more questions to this quiz
                    </p>

                    <div style={{ marginBottom: '25px' }}>
                        <label>❓ Question Text</label>
                        <textarea
                            value={currentQuestion.text}
                            onChange={(e) => setCurrentQuestion({ ...currentQuestion, text: e.target.value })}
                            placeholder="Enter your question here..."
                            rows={3}
                            style={{ resize: 'vertical' }}
                        />
                    </div>

                    {/* Question Image Upload */}
                    <div style={{ marginBottom: '25px' }}>
                        <label>🖼️ Question Image (Optional - code, diagram)</label>
                        
                        {currentQuestion.imagePreview && (
                            <div style={{
                                marginTop: '12px',
                                marginBottom: '12px',
                                position: 'relative',
                                borderRadius: '12px',
                                overflow: 'hidden',
                                border: '2px solid var(--cosmic-cyan)'
                            }}>
                                <img 
                                    src={currentQuestion.imagePreview} 
                                    alt="Question preview"
                                    style={{
                                        width: '100%',
                                        maxHeight: '150px',
                                        objectFit: 'contain',
                                        background: '#000'
                                    }}
                                />
                                <button
                                    type="button"
                                    onClick={handleRemoveQuestionImage}
                                    style={{
                                        position: 'absolute',
                                        top: '10px',
                                        right: '10px',
                                        padding: '6px 10px',
                                        background: 'rgba(255, 51, 102, 0.9)',
                                        border: 'none',
                                        borderRadius: '8px',
                                        color: 'white',
                                        fontWeight: 'bold',
                                        cursor: 'pointer',
                                        fontSize: '0.85rem'
                                    }}
                                >
                                    🗑️
                                </button>
                            </div>
                        )}
                        
                        {!currentQuestion.imagePreview && (
                            <div style={{
                                marginTop: '12px',
                                padding: '20px',
                                border: '2px dashed var(--cosmic-cyan)',
                                borderRadius: '12px',
                                textAlign: 'center',
                                background: 'rgba(6, 182, 212, 0.05)',
                                cursor: 'pointer',
                                transition: 'all 0.3s ease'
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.background = 'rgba(6, 182, 212, 0.1)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.background = 'rgba(6, 182, 212, 0.05)';
                            }}
                            onClick={() => document.getElementById('editQuestionImageInput')?.click()}
                            >
                                <div style={{ fontSize: '2rem', marginBottom: '5px' }}>📷</div>
                                <p style={{ color: 'var(--text-primary)', fontWeight: '600', marginBottom: '3px', fontSize: '0.9rem' }}>
                                    Click to upload image
                                </p>
                                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                    Code, diagram, chart (Max 5MB)
                                </p>
                                <input
                                    id="editQuestionImageInput"
                                    type="file"
                                    accept="image/*"
                                    onChange={handleQuestionImageChange}
                                    style={{ display: 'none' }}
                                />
                            </div>
                        )}
                    </div>

                    <div style={{ marginBottom: '20px' }}>
                        <div style={{ 
                            display: 'flex', 
                            justifyContent: 'space-between', 
                            alignItems: 'center',
                            marginBottom: '15px'
                        }}>
                            <label style={{ marginBottom: 0 }}>✍️ Answers</label>
                            <button
                                type="button"
                                onClick={handleAddAnswer}
                                className="btn btn-secondary btn-small"
                            >
                                ➕ Add Answer
                            </button>
                        </div>

                        {currentQuestion.answers.map((answer, index) => (
                            <div key={index} style={{ 
                                marginBottom: '15px',
                                display: 'flex',
                                gap: '10px',
                                alignItems: 'flex-start'
                            }}>
                                <div style={{ 
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '10px',
                                    flex: 1,
                                    padding: '12px',
                                    borderRadius: 'var(--border-radius-sm)',
                                    background: answer.is_correct 
                                        ? 'rgba(0, 255, 135, 0.1)' 
                                        : 'rgba(255, 51, 102, 0.05)',
                                    border: `2px solid ${answer.is_correct ? 'var(--neon-green)' : 'rgba(255, 255, 255, 0.1)'}`,
                                    transition: 'all 0.3s ease'
                                }}>
                                    <input
                                        type="radio"
                                        name="correct-answer"
                                        checked={answer.is_correct}
                                        onChange={() => handleAnswerCorrectChange(index)}
                                        style={{ 
                                            width: '22px', 
                                            height: '22px',
                                            cursor: 'pointer',
                                            accentColor: 'var(--neon-green)'
                                        }}
                                        title="Mark as correct answer"
                                    />
                                    <span style={{
                                        fontSize: '0.85rem',
                                        fontWeight: '700',
                                        color: answer.is_correct ? 'var(--neon-green)' : 'var(--neon-red)',
                                        minWidth: '75px',
                                        textAlign: 'center'
                                    }}>
                                        {answer.is_correct ? '✅ Correct' : '❌ Wrong'}
                                    </span>
                <input
                                        type="text"
                                        value={answer.text}
                                        onChange={(e) => handleAnswerTextChange(index, e.target.value)}
                                        placeholder={`Answer ${index + 1}`}
                                        style={{ 
                                            flex: 1,
                                            background: 'transparent',
                                            border: 'none',
                                            color: 'var(--text-primary)',
                                            fontSize: '15px'
                                        }}
                                    />
                                </div>
                                {currentQuestion.answers.length > 2 && (
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveAnswer(index)}
                                        className="btn btn-danger btn-small"
                                    >
                                        🗑️
                                    </button>
                                )}
                            </div>
                        ))}

                        <p style={{ 
                            fontSize: '0.85rem', 
                            color: 'var(--text-muted)',
                            marginTop: '15px',
                            padding: '12px',
                            background: 'rgba(6, 182, 212, 0.05)',
                            borderRadius: '8px',
                            borderLeft: '3px solid var(--cosmic-cyan)'
                        }}>
                            💡 <strong>Tip:</strong> Click the radio button to mark the correct answer. All others will be marked as wrong automatically.
                        </p>
                    </div>

                    <div style={{ display: 'flex', gap: '15px' }}>
                        <button
                            type="button"
                            onClick={handleSaveQuestion}
                            disabled={saving}
                            className="btn btn-success"
                            style={{ flex: 1 }}
                        >
                            {saving ? '⏳ Saving...' : '✅ Add Question'}
                        </button>
                        <button
                            type="button"
                            onClick={handleFinish}
                            className="btn btn-primary"
                            style={{ flex: 1 }}
                        >
                            🎯 Done Editing
                        </button>
                    </div>
                </div>

                {/* Right: Existing Questions */}
                <div className="container" style={{ maxHeight: '700px', overflowY: 'auto' }}>
                    <h3 style={{ 
                        fontSize: '1.2rem', 
                        color: 'var(--text-primary)',
                        marginBottom: '20px'
                    }}>
                        📋 Existing Questions
                    </h3>

                    {!quiz.questions || quiz.questions.length === 0 ? (
                        <div className="empty-state" style={{ padding: '40px 20px' }}>
                            <div className="empty-state-icon">📝</div>
                            <p style={{ color: 'var(--text-secondary)' }}>
                                No questions yet. Add your first question!
                            </p>
                        </div>
                    ) : (
                        <div>
                            {quiz.questions.map((q, index) => {
                                const isEditing = editingQuestionId === q._id;
                                
                                return (
                                <div key={q._id} style={{
                                    padding: '18px',
                                        background: isEditing ? 'rgba(168, 85, 247, 0.1)' : 'var(--glass-white)',
                                    borderRadius: 'var(--border-radius-sm)',
                                    marginBottom: '15px',
                                        border: isEditing ? '2px solid var(--cosmic-purple)' : '1px solid rgba(255, 255, 255, 0.1)',
                                    transition: 'all 0.3s ease',
                                    position: 'relative',
                                    opacity: deleting === q._id ? 0.5 : 1
                                    }}>
                                    <div style={{ 
                                        display: 'flex',
                                        alignItems: 'flex-start',
                                        gap: '12px',
                                        marginBottom: '12px'
                                    }}>
                                        <span style={{
                                            background: 'linear-gradient(135deg, var(--cosmic-cyan), var(--cosmic-purple))',
                                            color: 'white',
                                            minWidth: '32px',
                                            height: '32px',
                                            borderRadius: '50%',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontSize: '0.9rem',
                                            fontWeight: 'bold',
                                                boxShadow: '0 0 15px rgba(168, 85, 247, 0.5)',
                                                flexShrink: 0
                                        }}>
                                            {index + 1}
                                        </span>
                                            
                                            {isEditing ? (
                                                <textarea
                                                    value={editingQuestion?.text || ''}
                                                    onChange={(e) => setEditingQuestion(editingQuestion ? { ...editingQuestion, text: e.target.value } : null)}
                                                    style={{
                                                        flex: 1,
                                                        minHeight: '60px',
                                                        resize: 'vertical'
                                                    }}
                                                />
                                            ) : (
                                        <p style={{ 
                                            flex: 1,
                                            fontSize: '0.95rem',
                                            color: 'var(--text-primary)',
                                            fontWeight: '600',
                                            margin: 0,
                                            lineHeight: '1.5'
                                        }}>
                                            {q.text}
                                        </p>
                                            )}
                                            
                                            {!isEditing && (
                                                <div style={{ display: 'flex', gap: '8px' }}>
                                                    <button
                                                        onClick={() => handleStartEdit(q)}
                                                        className="btn btn-secondary btn-small"
                                                        style={{
                                                            minWidth: 'auto',
                                                            padding: '6px 10px'
                                                        }}
                                                        title="Edit question"
                                                    >
                                                        ✏️
                                                    </button>
                                        <button
                                            onClick={() => handleDeleteQuestion(q._id, q.text)}
                                            disabled={deleting === q._id}
                                            className="btn btn-danger btn-small"
                                            style={{
                                                minWidth: 'auto',
                                                padding: '6px 10px'
                                            }}
                                            title="Delete question"
                                        >
                                            {deleting === q._id ? '⏳' : '🗑️'}
                                        </button>
                                    </div>
                                            )}
                                        </div>
                                        
                                        <div style={{ paddingLeft: isEditing ? '0' : '44px' }}>
                                            {/* Question Image Display (View Mode) */}
                                            {!isEditing && q.imageUrl && (
                                                <div style={{
                                                    marginBottom: '15px',
                                                    borderRadius: '8px',
                                                    overflow: 'hidden',
                                                    border: '2px solid var(--cosmic-cyan)',
                                                    maxWidth: '400px'
                                                }}>
                                                    <img 
                                                        src={`${API_BASE_URL}${q.imageUrl}`}
                                                        alt="Question"
                                                        style={{
                                                            width: '100%',
                                                            maxHeight: '200px',
                                                            objectFit: 'contain',
                                                            background: '#000',
                                                            display: 'block'
                                                        }}
                                                    />
                                                </div>
                                            )}

                                            {isEditing ? (
                                                <div style={{ marginBottom: '15px' }}>
                                                    {editingQuestion?.answers.map((a, i) => (
                                                        <div key={i} style={{
                                                            display: 'flex',
                                                            gap: '10px',
                                                            marginBottom: '10px',
                                                            alignItems: 'center'
                                                        }}>
                                                            <input
                                                                type="radio"
                                                                name={`edit-correct-${q._id}`}
                                                                checked={a.is_correct}
                                                                onChange={() => handleEditCorrectChange(i)}
                                                                style={{
                                                                    width: '18px',
                                                                    height: '18px',
                                                                    cursor: 'pointer'
                                                                }}
                                                            />
                                                            <input
                                                                type="text"
                                                                value={a.text}
                                                                onChange={(e) => handleEditAnswerChange(i, e.target.value)}
                                                                placeholder={`Answer ${i + 1}`}
                                                                style={{ flex: 1 }}
                                                            />
                                                            {editingQuestion.answers.length > 2 && (
                                                                <button
                                                                    onClick={() => handleEditRemoveAnswer(i)}
                                                                    className="btn btn-danger btn-small"
                                                                    style={{ minWidth: 'auto', padding: '6px 10px' }}
                                                                >
                                                                    🗑️
                                                                </button>
                                                            )}
                                                        </div>
                                                    ))}
                                                    <button
                                                        onClick={handleEditAddAnswer}
                                                        className="btn btn-secondary btn-small"
                                                        style={{ marginTop: '10px' }}
                                                    >
                                                        ➕ Add Answer
                                                    </button>
                                                    
                                                    <div style={{ 
                                                        display: 'flex', 
                                                        gap: '10px',
                                                        marginTop: '15px'
                                                    }}>
                                                        <button
                                                            onClick={() => handleSaveEdit(q._id)}
                                                            disabled={saving}
                                                            className="btn btn-success btn-small"
                                                            style={{ flex: 1 }}
                                                        >
                                                            {saving ? '⏳ Saving...' : '💾 Save'}
                                                        </button>
                                                        <button
                                                            onClick={handleCancelEdit}
                                                            className="btn btn-secondary btn-small"
                                                            style={{ flex: 1 }}
                                                        >
                                                            ❌ Cancel
                                                        </button>
                                                    </div>
                                                </div>
                                            ) : (
                                                q.answers.map((a, i) => (
                                            <div key={a._id || i} style={{
                                                fontSize: '0.85rem',
                                                color: 'var(--text-secondary)',
                                                marginBottom: '5px',
                                                padding: '6px 10px',
                                                background: 'rgba(255, 255, 255, 0.03)',
                                                borderRadius: '8px'
                                            }}>
                                                ⚪ {a.text}
                                            </div>
                                                ))
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            {/* Quiz Main Image Upload */}
            <div className="container" style={{ marginTop: '25px' }}>
                <h3 style={{ 
                    fontSize: '1.3rem', 
                    color: 'var(--text-primary)',
                    marginBottom: '15px'
                }}>
                    🖼️ Quiz Main Image
                </h3>
                <p style={{ 
                    color: 'var(--text-secondary)', 
                    marginBottom: '20px',
                    fontSize: '0.9rem'
                }}>
                    Add or change the main cover image for this quiz
                </p>

                {quizImagePreview && (
                    <div style={{
                        marginBottom: '20px',
                        position: 'relative',
                        borderRadius: '12px',
                        overflow: 'hidden',
                        border: '2px solid var(--cosmic-cyan)',
                        maxWidth: '500px'
                    }}>
                        <img 
                            src={quizImagePreview} 
                            alt="Quiz preview"
                            style={{
                                width: '100%',
                                maxHeight: '300px',
                                objectFit: 'cover',
                                display: 'block'
                            }}
                        />
                        <button
                            type="button"
                            onClick={handleRemoveQuizImage}
                            style={{
                                position: 'absolute',
                                top: '10px',
                                right: '10px',
                                padding: '8px 12px',
                                background: 'rgba(255, 51, 102, 0.9)',
                                border: 'none',
                                borderRadius: '8px',
                                color: 'white',
                                fontWeight: 'bold',
                                cursor: 'pointer',
                                fontSize: '0.85rem'
                            }}
                        >
                            🗑️ Remove
                        </button>
                    </div>
                )}

                {!quizImagePreview && (
                    <div style={{
                        marginBottom: '20px',
                        padding: '30px',
                        border: '2px dashed var(--cosmic-cyan)',
                        borderRadius: '12px',
                        textAlign: 'center',
                        background: 'rgba(6, 182, 212, 0.05)',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        maxWidth: '500px'
                    }}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'rgba(6, 182, 212, 0.1)';
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'rgba(6, 182, 212, 0.05)';
                    }}
                    onClick={() => document.getElementById('quizImageInput')?.click()}
                    >
                        <div style={{ fontSize: '3rem', marginBottom: '10px' }}>📷</div>
                        <p style={{ color: 'var(--text-primary)', fontWeight: '600', marginBottom: '5px', fontSize: '1rem' }}>
                            Click to upload quiz image
                        </p>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                            Cover image for the quiz (Max 5MB)
                        </p>
                        <input
                            id="quizImageInput"
                            type="file"
                            accept="image/*"
                            onChange={handleQuizImageChange}
                            style={{ display: 'none' }}
                        />
                    </div>
                )}

                {((quizImageFile) || (quiz.imageUrl && !quizImagePreview)) && (
                    <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                        <button
                            type="button"
                            onClick={handleUpdateQuizImage}
                            disabled={updatingQuiz}
                            className="btn btn-success"
                            style={{ minWidth: '200px' }}
                        >
                            {updatingQuiz ? '⏳ Uploading...' : '💾 Save Image'}
                        </button>
                        {quizImageFile && (
                            <span style={{ 
                                color: 'var(--text-secondary)', 
                                fontSize: '0.85rem' 
                            }}>
                                New image selected
                            </span>
                        )}
                        {quiz.imageUrl && !quizImagePreview && !quizImageFile && (
                            <span style={{ 
                                color: 'var(--neon-red)', 
                                fontSize: '0.85rem' 
                            }}>
                                Image will be removed
                            </span>
                        )}
                    </div>
                )}
            </div>

            {/* Quiz Info */}
            <div className="container" style={{ marginTop: '25px' }}>
                <h3 style={{ 
                    fontSize: '1.3rem', 
                    color: 'var(--text-primary)',
                    marginBottom: '15px'
                }}>
                    ℹ️ Quiz Information
                </h3>
                <div style={{ 
                    display: 'grid', 
                    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                    gap: '20px'
                }}>
                    <div>
                        <p style={{ 
                            color: 'var(--text-muted)', 
                            fontSize: '0.85rem',
                            marginBottom: '5px'
                        }}>
                            Name:
                        </p>
                        <p style={{ 
                            color: 'var(--text-primary)', 
                            fontSize: '1.05rem',
                            fontWeight: '600'
                        }}>
                            {quiz.name}
                        </p>
                    </div>
                    <div>
                        <p style={{ 
                            color: 'var(--text-muted)', 
                            fontSize: '0.85rem',
                            marginBottom: '5px'
                        }}>
                            Description:
                        </p>
                        <p style={{ 
                            color: 'var(--text-primary)', 
                            fontSize: '1.05rem'
                        }}>
                            {quiz.description}
                        </p>
                    </div>
                    <div>
                        <p style={{ 
                            color: 'var(--text-muted)', 
                            fontSize: '0.85rem',
                            marginBottom: '5px'
                        }}>
                            Created:
                        </p>
                        <p style={{ 
                            color: 'var(--text-primary)', 
                            fontSize: '1.05rem'
                        }}>
                            {new Date(quiz.createdAt || '').toLocaleDateString()}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};
