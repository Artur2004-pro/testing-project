import { useEffect, useState } from "react"
import { useNavigate, useParams, Link } from "react-router-dom"
import { Quiz } from "../api/types"
import { Axios, API_BASE_URL } from "../api"
import '../App.css'

type QuizResult = {
    questionId: string;
    questionText: string;
    userAnswerId: string;
    correctAnswerId: string;
    isCorrect: boolean;
    answers: Array<{
        _id: string;
        text: string;
        is_correct: boolean;
    }>;
}

type SubmitResponse = {
    message: string;
    score: {
        correct: number;
        total: number;
        percentage: number;
    };
    results: QuizResult[];
}

export const PassQuiz = () => {
    const { id } = useParams()
    const navigate = useNavigate()
    const [quiz, setQuiz] = useState<Quiz | null>(null)
    const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({})
    const [results, setResults] = useState<QuizResult[] | null>(null)
    const [score, setScore] = useState<{ correct: number; total: number; percentage: number } | null>(null)
    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)

    useEffect(() => {
        setLoading(true)
        Axios   
            .get<{ quiz: Quiz }>("/quiz/" + id)
            .then(response => {
                setQuiz(response.data.quiz)
            })  
            .catch(() => {
                navigate("/")
            })
            .finally(() => {
                setLoading(false)
            })
    }, [id])

    const handleAnswerSelect = (questionId: string, answerId: string) => {
        if (results) return; // Don't allow changing after submit
        
        setSelectedAnswers({
            ...selectedAnswers,
            [questionId]: answerId
        })
    }

    const handleSubmit = async () => {
        if (Object.keys(selectedAnswers).length !== (quiz?.questions?.length || 0)) {
            alert("Please answer all questions before submitting!")
            return
        }

        setSubmitting(true)
        
        try {
            const response = await Axios.post<SubmitResponse>(`/quiz/${id}/submit`, {
                answers: selectedAnswers
            })

            setResults(response.data.results)
            setScore(response.data.score)
            window.scrollTo({ top: 0, behavior: 'smooth' })
        } catch (error) {
            console.error("Error submitting quiz:", error)
            alert("Error submitting quiz. Please try again.")
        } finally {
            setSubmitting(false)
        }
    }

    const handleTryAgain = () => {
        setSelectedAnswers({})
        setResults(null)
        setScore(null)
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    const getAnswerStyle = (questionId: string, answerId: string) => {
        if (!results) {
            return selectedAnswers[questionId] === answerId ? 'selected' : ''
        }

        const result = results.find(r => r.questionId === questionId)
        if (!result) return ''

        const answer = result.answers.find(a => a._id === answerId)
        if (!answer) return ''

        // If this is the correct answer - show green
        if (answer.is_correct) {
            return 'correct'
        }

        // If user selected this wrong answer - show red
        if (result.userAnswerId === answerId && !answer.is_correct) {
            return 'incorrect'
        }

        return 'disabled'
    }

    if (loading) {
        return (
            <div className="app-container">
                <div className="loading">
                    <div className="loading-spinner"></div>
                    <h3>Loading quiz...</h3>
                </div>
            </div>
        )
    }

    if (!quiz) {
        return <div className="app-container"><p>Quiz not found</p></div>
    }

    return (
        <div className="app-container">
            {/* Header */}
            <div className="app-header">
                <div>
                    <Link to="/" style={{ color: 'var(--gray)', textDecoration: 'none', fontSize: '0.9rem' }}>
                        ← Back to Quizzes
                    </Link>
                    <h1>{quiz.name}</h1>
                </div>
            </div>

            {/* Quiz Info Card */}
            <div className="container" style={{ marginBottom: '25px' }}>
                <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', marginBottom: '18px', lineHeight: '1.7' }}>
                    {quiz.description}
                </p>
                <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
                    <span className="quiz-badge primary">
                        📊 {quiz.questions?.length || 0} Questions
                    </span>
                    {score && (
                        <>
                            <span className="quiz-badge success">
                                ✅ Correct: {score.correct} / {score.total}
                            </span>
                            <span className="quiz-badge" style={{ 
                                background: score.percentage >= 70 ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                                color: score.percentage >= 70 ? 'var(--success)' : 'var(--danger)'
                            }}>
                                🎯 Score: {score.percentage}%
                            </span>
                        </>
                    )}
                </div>
            </div>

            {/* Results Banner */}
            {score && (
                <div className="container" style={{ 
                    background: score.percentage >= 70 
                        ? 'linear-gradient(135deg, var(--neon-green), var(--neon-cyan))'
                        : 'linear-gradient(135deg, var(--neon-orange), var(--neon-red))',
                    color: 'white',
                    textAlign: 'center',
                    marginBottom: '25px',
                    animation: 'fadeIn 0.5s ease-out, pulse 2s ease-in-out infinite',
                    boxShadow: score.percentage >= 70 
                        ? '0 0 40px rgba(0, 255, 135, 0.5)'
                        : '0 0 40px rgba(255, 51, 102, 0.5)',
                    border: `2px solid ${score.percentage >= 70 ? 'var(--neon-green)' : 'var(--neon-red)'}`
                }}>
                    <h2 style={{ 
                        color: 'white', 
                        marginBottom: '12px',
                        fontSize: '2rem',
                        fontWeight: '900',
                        textShadow: '0 0 20px rgba(0, 0, 0, 0.5)'
                    }}>
                        {score.percentage >= 70 ? '🎉 Great Job!' : '📚 Keep Practicing!'}
                    </h2>
                    <p style={{ 
                        fontSize: '1.3rem',
                        fontWeight: '700',
                        textShadow: '0 0 15px rgba(0, 0, 0, 0.5)'
                    }}>
                        You scored {score.correct} out of {score.total} ({score.percentage}%)
                    </p>
                </div>
            )}

            {/* Questions */}
            <div>
                {quiz.questions?.map((question, qIndex) => {
                    const result = results?.find(r => r.questionId === question._id)
                    
                    return (
                        <div key={question._id} className="container" style={{ 
                            marginBottom: '25px',
                            animationDelay: `${qIndex * 0.1}s`,
                            border: result ? (result.isCorrect ? '2px solid var(--neon-green)' : '2px solid var(--neon-red)') : '1px solid rgba(255, 255, 255, 0.18)',
                            boxShadow: result ? (result.isCorrect ? 'var(--shadow-glow-green)' : 'var(--shadow-glow-red)') : 'var(--shadow-glass)'
                        }}>
                            <h3 style={{ 
                                fontSize: '1.2rem', 
                                marginBottom: '20px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px'
                            }}>
                                <span style={{
                                    background: result 
                                        ? (result.isCorrect ? 'var(--neon-green)' : 'var(--neon-red)')
                                        : 'linear-gradient(135deg, var(--neon-cyan), var(--neon-purple))',
                                    color: 'white',
                                    width: '40px',
                                    height: '40px',
                                    borderRadius: '50%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontWeight: 'bold',
                                    fontSize: '1rem',
                                    boxShadow: result 
                                        ? (result.isCorrect ? 'var(--shadow-glow-green)' : 'var(--shadow-glow-red)')
                                        : 'var(--shadow-glow-cyan)',
                                    border: '2px solid rgba(255, 255, 255, 0.3)'
                                }}>
                                    {result ? (result.isCorrect ? '✓' : '✗') : qIndex + 1}
                                </span>
                                {question.text}
                            </h3>

                            {/* Question Image */}
                            {question.imageUrl && (
                                <div style={{
                                    marginBottom: '20px',
                                    marginLeft: '50px',
                                    borderRadius: '12px',
                                    overflow: 'hidden',
                                    border: '2px solid var(--cosmic-cyan)',
                                    maxWidth: '600px'
                                }}>
                                    <img 
                                        src={`${API_BASE_URL}${question.imageUrl}`}
                                        alt="Question"
                                        style={{
                                            width: '100%',
                                            maxHeight: '300px',
                                            objectFit: 'contain',
                                            background: '#000',
                                            display: 'block'
                                        }}
                                    />
                                </div>
                            )}

                            <div style={{ paddingLeft: '45px' }}>
                                {question.answers.map((answer) => {
                                    const isSelected = selectedAnswers[question._id] === answer._id
                                    const answerClass = getAnswerStyle(question._id, answer._id || '')
                                    
                                    let bgColor = 'var(--light)'
                                    let borderColor = 'transparent'
                                    
                                    if (answerClass === 'correct') {
                                        bgColor = 'rgba(0, 255, 135, 0.15)'
                                        borderColor = 'var(--neon-green)'
                                    } else if (answerClass === 'incorrect') {
                                        bgColor = 'rgba(255, 51, 102, 0.15)'
                                        borderColor = 'var(--neon-red)'
                                    } else if (answerClass === 'selected') {
                                        bgColor = 'rgba(0, 245, 255, 0.15)'
                                        borderColor = 'var(--neon-cyan)'
                                    } else if (answerClass === 'disabled' && results) {
                                        bgColor = 'var(--glass-white)'
                                        borderColor = 'transparent'
                                    }
                                    
                                    return (
                                        <div
                                            key={answer._id}
                                            className={`answer-option ${answerClass}`}
                                            onClick={() => !results && handleAnswerSelect(question._id, answer._id || '')}
                                            style={{
                                                cursor: results ? 'not-allowed' : 'pointer',
                                                opacity: (results && answerClass === 'disabled') ? 0.4 : 1,
                                                background: bgColor,
                                                border: `2px solid ${borderColor}`,
                                                position: 'relative'
                                            }}
                                        >
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                <div style={{
                                                    width: '24px',
                                                    height: '24px',
                                                    borderRadius: '50%',
                                                    border: `3px solid ${
                                                        answerClass === 'correct' ? 'var(--neon-green)' :
                                                        answerClass === 'incorrect' ? 'var(--neon-red)' :
                                                        isSelected ? 'var(--neon-cyan)' : 'rgba(255, 255, 255, 0.3)'
                                                    }`,
                                                    background: (isSelected || answerClass === 'correct' || answerClass === 'incorrect') 
                                                        ? (answerClass === 'correct' ? 'var(--neon-green)' :
                                                           answerClass === 'incorrect' ? 'var(--neon-red)' :
                                                           'var(--neon-cyan)')
                                                        : 'transparent',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    flexShrink: 0,
                                                    transition: 'all 0.3s ease'
                                                }}>
                                                    {(isSelected || answerClass === 'correct' || answerClass === 'incorrect') && (
                                                        <span style={{ color: 'white', fontSize: '14px' }}>
                                                            {answerClass === 'correct' ? '✓' : 
                                                             answerClass === 'incorrect' ? '✗' : '✓'}
                                                        </span>
                                                    )}
                                                </div>
                                                <span style={{ flex: 1, fontWeight: answerClass === 'correct' ? '600' : 'normal' }}>
                                                    {answer.text}
                                                </span>
                                                {answerClass === 'correct' && (
                                                    <span style={{ 
                                                        color: 'var(--neon-green)', 
                                                        fontWeight: 'bold',
                                                        textShadow: '0 0 10px var(--neon-green)'
                                                    }}>
                                                        ✓ Correct
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                    )
                })}
            </div>

            {/* Submit Button */}
            {!results && (
                <div style={{ 
                    position: 'sticky', 
                    bottom: '20px', 
                    textAlign: 'center',
                    marginTop: '40px'
                }}>
                    <button 
                        onClick={handleSubmit}
                        disabled={submitting}
                        className="btn btn-primary"
                        style={{
                            padding: '18px 60px',
                            fontSize: '1.2rem',
                            boxShadow: '0 0 40px rgba(0, 245, 255, 0.6)',
                            fontWeight: '800',
                            animation: Object.keys(selectedAnswers).length === (quiz.questions?.length || 0) 
                                ? 'pulse 1.5s ease-in-out infinite' 
                                : 'none'
                        }}
                    >
                        {submitting ? '⏳ Checking...' : '🎯 Submit Quiz'}
                    </button>
                    <p style={{ 
                        marginTop: '15px', 
                        color: 'var(--text-primary)',
                        fontSize: '1rem',
                        fontWeight: '600',
                        textShadow: '0 0 10px rgba(0, 245, 255, 0.5)',
                        background: 'var(--glass-white)',
                        backdropFilter: 'blur(10px)',
                        padding: '10px 20px',
                        borderRadius: 'var(--border-radius-sm)',
                        display: 'inline-block'
                    }}>
                        {Object.keys(selectedAnswers).length} / {quiz.questions?.length || 0} answered
                    </p>
                </div>
            )}

            {/* Results Actions */}
            {results && (
                <div style={{ 
                    textAlign: 'center',
                    marginTop: '40px',
                    display: 'flex',
                    gap: '20px',
                    justifyContent: 'center',
                    flexWrap: 'wrap'
                }}>
                    <button 
                        onClick={handleTryAgain}
                        className="btn btn-primary"
                        style={{ 
                            padding: '16px 45px',
                            fontSize: '1.05rem',
                            fontWeight: '700'
                        }}
                    >
                        🔄 Try Again
                    </button>
                    <Link 
                        to="/"
                        className="btn btn-secondary"
                        style={{ 
                            padding: '16px 45px',
                            fontSize: '1.05rem',
                            fontWeight: '700'
                        }}
                    >
                        📋 Back to Quizzes
                    </Link>
                </div>
            )}
        </div>
    )
}
