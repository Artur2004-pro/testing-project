import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Axios } from '../api';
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

export const AddQuiz = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [step, setStep] = useState<'quiz' | 'questions'>('quiz');
    const [quizId, setQuizId] = useState<string | null>(null);
    
    // Quiz data
    const [quizName, setQuizName] = useState('');
    const [quizDescription, setQuizDescription] = useState('');
    const [quizDifficulty, setQuizDifficulty] = useState<'easy' | 'medium' | 'hard' | 'legend'>('medium');
    const [quizImageFile, setQuizImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [uploadingImage, setUploadingImage] = useState(false);
    
    // Questions data
    const [questions, setQuestions] = useState<QuestionForm[]>([]);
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

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // ============================================
    // Image Upload Handling
    // ============================================
    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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
            setImagePreview(reader.result as string);
        };
        reader.readAsDataURL(file);
    };

    const handleRemoveImage = () => {
        setQuizImageFile(null);
        setImagePreview(null);
    };

    const uploadImage = async (): Promise<string | null> => {
        if (!quizImageFile) return null;

        setUploadingImage(true);
        console.log('📤 Starting image upload...', quizImageFile.name);
        
        try {
            const formData = new FormData();
            formData.append('image', quizImageFile);

            console.log('📡 Sending to /quiz/upload-image...');
            const response = await Axios.post('/quiz/upload-image', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            console.log('✅ Image uploaded successfully:', response.data.imageUrl);
            return response.data.imageUrl;
        } catch (err: any) {
            console.error('❌ Image upload failed:', err);
            console.error('Error details:', err.response?.data);
            throw new Error(err.response?.data?.message || 'Failed to upload image');
        } finally {
            setUploadingImage(false);
        }
    };

    // ============================================
    // STEP 1: Create Quiz
    // ============================================
    const handleCreateQuiz = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            // Upload image first if selected
            let uploadedImageUrl = null;
            if (quizImageFile) {
                uploadedImageUrl = await uploadImage();
            }

            const response = await Axios.post('/quiz', {
                name: quizName.trim(),
                description: quizDescription.trim(),
                difficulty: quizDifficulty,
                imageUrl: uploadedImageUrl
            });

            setQuizId(response.data.quiz._id);
            setStep('questions');
            setSuccess(`Quiz "${quizName}" created! Now add questions.`);
        } catch (err: any) {
            setError(err.response?.data?.message || err.message || 'Failed to create quiz');
        } finally {
            setLoading(false);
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
    // STEP 2: Add Questions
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
        if (!quizId) return;

        setError('');
        setLoading(true);

        try {
            // Upload question image first if selected
            let uploadedImageUrl = null;
            if (currentQuestion.imageFile) {
                console.log('📤 Uploading question image...');
                uploadedImageUrl = await uploadQuestionImage(currentQuestion.imageFile);
            }

            await Axios.post(`/quiz/${quizId}/question`, {
                text: currentQuestion.text.trim(),
                answers: currentQuestion.answers.map(a => ({
                    text: a.text.trim(),
                    is_correct: a.is_correct
                })),
                imageUrl: uploadedImageUrl
            });

            // Add to saved questions list
            setQuestions([...questions, { ...currentQuestion, imageUrl: uploadedImageUrl }]);
            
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
            
            setSuccess(`Question #${questions.length + 1} added!`);
            
            // Clear success message after 2 seconds
            setTimeout(() => setSuccess(''), 2000);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to add question');
        } finally {
            setLoading(false);
        }
    };

    const handleFinish = () => {
        if (questions.length === 0) {
            setError('Please add at least one question before finishing');
            return;
        }
        navigate('/');
    };

    // ============================================
    // RENDER: STEP 1 - Create Quiz
    // ============================================
    if (step === 'quiz') {
        return (
            <div className="app-container">
                <div className="app-header">
                    <div>
                        <Link to="/" style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                            ← Back to Dashboard
                        </Link>
                        <h1>✨ Create New Quiz</h1>
                    </div>
                </div>

                <div className="container" style={{ maxWidth: '700px', margin: '0 auto' }}>
                    <div style={{ marginBottom: '30px' }}>
                        <h2 style={{ 
                            fontSize: '1.8rem', 
                            color: 'var(--text-primary)',
                            marginBottom: '10px'
                        }}>
                            Step 1: Quiz Information
                        </h2>
                        <p style={{ color: 'var(--text-secondary)' }}>
                            First, let's create your quiz with a name and description.
                        </p>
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

                    <form onSubmit={handleCreateQuiz}>
                        <div style={{ marginBottom: '25px' }}>
                            <label>📝 Quiz Name</label>
                            <input
                                type="text"
                                value={quizName}
                                onChange={(e) => setQuizName(e.target.value)}
                                placeholder="e.g., JavaScript Basics"
                                required
                                minLength={3}
                                autoFocus
                            />
                        </div>

                        <div style={{ marginBottom: '25px' }}>
                            <label>📖 Quiz Description</label>
                            <textarea
                                value={quizDescription}
                                onChange={(e) => setQuizDescription(e.target.value)}
                                placeholder="Describe what this quiz is about..."
                                required
                                minLength={10}
                                rows={4}
                                style={{ resize: 'vertical' }}
                            />
                        </div>

                        <div style={{ marginBottom: '25px' }}>
                            <label>🖼️ Quiz Image (Optional)</label>
                            
                            {/* Image Preview */}
                            {imagePreview && (
                                <div style={{
                                    marginTop: '12px',
                                    marginBottom: '12px',
                                    position: 'relative',
                                    borderRadius: '12px',
                                    overflow: 'hidden',
                                    border: '2px solid var(--cosmic-purple)'
                                }}>
                                    <img 
                                        src={imagePreview} 
                                        alt="Preview"
                                        style={{
                                            width: '100%',
                                            maxHeight: '200px',
                                            objectFit: 'cover'
                                        }}
                                    />
                                    <button
                                        type="button"
                                        onClick={handleRemoveImage}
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
                                            cursor: 'pointer'
                                        }}
                                    >
                                        🗑️ Remove
                                    </button>
                                </div>
                            )}
                            
                            {/* File Input */}
                            {!imagePreview && (
                                <div style={{
                                    marginTop: '12px',
                                    padding: '30px',
                                    border: '2px dashed var(--cosmic-purple)',
                                    borderRadius: '12px',
                                    textAlign: 'center',
                                    background: 'rgba(168, 85, 247, 0.05)',
                                    cursor: 'pointer',
                                    transition: 'all 0.3s ease'
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.background = 'rgba(168, 85, 247, 0.1)';
                                    e.currentTarget.style.borderColor = 'var(--cosmic-cyan)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.background = 'rgba(168, 85, 247, 0.05)';
                                    e.currentTarget.style.borderColor = 'var(--cosmic-purple)';
                                }}
                                onClick={() => document.getElementById('imageInput')?.click()}
                                >
                                    <div style={{ fontSize: '3rem', marginBottom: '10px' }}>📸</div>
                                    <p style={{ color: 'var(--text-primary)', fontWeight: '600', marginBottom: '5px' }}>
                                        Click to upload image
                                    </p>
                                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                        JPG, PNG, GIF, WEBP (Max 5MB)
                                    </p>
                                    <input
                                        id="imageInput"
                                        type="file"
                                        accept="image/*"
                                        onChange={handleImageChange}
                                        style={{ display: 'none' }}
                                    />
                                </div>
                            )}
                            
                            <p style={{ 
                                fontSize: '0.85rem', 
                                color: 'var(--text-muted)',
                                marginTop: '8px'
                            }}>
                                💡 Upload an image from your computer
                            </p>
                        </div>

                        <div style={{ marginBottom: '30px' }}>
                            <label>🎯 Difficulty Level</label>
                            <div style={{ 
                                display: 'grid', 
                                gridTemplateColumns: 'repeat(2, 1fr)',
                                gap: '12px',
                                marginTop: '12px'
                            }}>
                                {[
                                    { value: 'easy', label: '🟢 Easy', color: '#10b981' },
                                    { value: 'medium', label: '🟡 Medium', color: '#f59e0b' },
                                    { value: 'hard', label: '🔴 Hard', color: '#ef4444' },
                                    { value: 'legend', label: '👑 Legend', color: '#a855f7' }
                                ].map((diff) => (
                                    <button
                                        key={diff.value}
                                        type="button"
                                        onClick={() => setQuizDifficulty(diff.value as any)}
                                        style={{
                                            padding: '14px 20px',
                                            border: quizDifficulty === diff.value 
                                                ? `3px solid ${diff.color}` 
                                                : '2px solid rgba(255, 255, 255, 0.1)',
                                            background: quizDifficulty === diff.value 
                                                ? `${diff.color}15` 
                                                : 'var(--glass-white)',
                                            borderRadius: '12px',
                                            color: quizDifficulty === diff.value 
                                                ? diff.color 
                                                : 'var(--text-primary)',
                                            fontWeight: quizDifficulty === diff.value ? 'bold' : '600',
                                            fontSize: '0.95rem',
                                            cursor: 'pointer',
                                            transition: 'all 0.3s ease',
                                            transform: quizDifficulty === diff.value ? 'scale(1.05)' : 'scale(1)',
                                            boxShadow: quizDifficulty === diff.value 
                                                ? `0 0 20px ${diff.color}50` 
                                                : 'none'
                                        }}
                                        onMouseEnter={(e) => {
                                            if (quizDifficulty !== diff.value) {
                                                e.currentTarget.style.background = 'var(--glass-white-hover)';
                                                e.currentTarget.style.borderColor = diff.color;
                                            }
                                        }}
                                        onMouseLeave={(e) => {
                                            if (quizDifficulty !== diff.value) {
                                                e.currentTarget.style.background = 'var(--glass-white)';
                                                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
                                            }
                                        }}
                                    >
                                        {diff.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading || uploadingImage}
                            className="btn btn-primary"
                            style={{
                                width: '100%',
                                padding: '16px',
                                fontSize: '1.1rem',
                                fontWeight: '800'
                            }}
                        >
                            {uploadingImage ? '📤 Uploading image...' : loading ? '⏳ Creating...' : '✨ Create Quiz & Add Questions'}
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    // ============================================
    // RENDER: STEP 2 - Add Questions
    // ============================================
    return (
        <div className="app-container">
            <div className="app-header">
                <div>
                    <h1>📝 Add Questions</h1>
                    <p style={{ color: 'var(--text-secondary)', marginTop: '5px' }}>
                        Quiz: <strong style={{ color: 'var(--cosmic-cyan)' }}>{quizName}</strong>
                    </p>
                </div>
                <div className="header-actions">
                    <span className="quiz-badge success">
                        ✅ {questions.length} Question{questions.length !== 1 ? 's' : ''} Added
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
                {/* Left: Question Form */}
        <div className="container">
                    <h2 style={{ 
                        fontSize: '1.5rem', 
                        color: 'var(--text-primary)',
                        marginBottom: '25px'
                    }}>
                        {questions.length === 0 ? 'Add Your First Question' : `Question #${questions.length + 1}`}
                    </h2>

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
                        <label>🖼️ Question Image (Optional - e.g., code screenshot)</label>
                        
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
                            onClick={() => document.getElementById('questionImageInput')?.click()}
                            >
                                <div style={{ fontSize: '2rem', marginBottom: '5px' }}>📷</div>
                                <p style={{ color: 'var(--text-primary)', fontWeight: '600', marginBottom: '3px', fontSize: '0.9rem' }}>
                                    Click to upload image
                                </p>
                                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                    Code, diagram, chart (Max 5MB)
                                </p>
                                <input
                                    id="questionImageInput"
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
                            disabled={loading}
                            className="btn btn-primary"
                            style={{ flex: 1 }}
                        >
                            {loading ? '⏳ Saving...' : '✅ Save Question'}
                        </button>
                        <button
                            type="button"
                            onClick={handleFinish}
                            className="btn btn-success"
                            style={{ flex: 1 }}
                        >
                            🎯 Finish Quiz
                        </button>
                    </div>
                </div>

                {/* Right: Saved Questions List */}
                <div className="container" style={{ maxHeight: '600px', overflowY: 'auto' }}>
                    <h3 style={{ 
                        fontSize: '1.2rem', 
                        color: 'var(--text-primary)',
                        marginBottom: '20px'
                    }}>
                        📋 Saved Questions
                    </h3>

                    {questions.length === 0 ? (
                        <div className="empty-state" style={{ padding: '40px 20px' }}>
                            <div className="empty-state-icon">📝</div>
                            <p style={{ color: 'var(--text-secondary)' }}>
                                No questions yet. Add your first question!
                            </p>
                        </div>
                    ) : (
                        <div>
                            {questions.map((q, index) => (
                                <div key={index} style={{
                                    padding: '15px',
                                    background: 'var(--glass-white)',
                                    borderRadius: 'var(--border-radius-sm)',
                                    marginBottom: '12px',
                                    border: '1px solid rgba(255, 255, 255, 0.1)'
                                }}>
                                    <div style={{ 
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '10px',
                                        marginBottom: '10px'
                                    }}>
                                        <span style={{
                                            background: 'linear-gradient(135deg, var(--cosmic-cyan), var(--cosmic-purple))',
                                            color: 'white',
                                            width: '28px',
                                            height: '28px',
                                            borderRadius: '50%',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontSize: '0.85rem',
                                            fontWeight: 'bold'
                                        }}>
                                            {index + 1}
                                        </span>
                                        <p style={{ 
                                            flex: 1,
                                            fontSize: '0.9rem',
                                            color: 'var(--text-primary)',
                                            fontWeight: '600',
                                            margin: 0
                                        }}>
                                            {q.text}
                                        </p>
                                    </div>
                                    <div style={{ paddingLeft: '38px' }}>
                                        {q.answers.map((a, i) => (
                                            <div key={i} style={{
                                                fontSize: '0.8rem',
                                                color: a.is_correct ? 'var(--neon-green)' : 'var(--text-secondary)',
                                                marginBottom: '3px'
                                            }}>
                                                {a.is_correct ? '✅' : '⚪'} {a.text}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
