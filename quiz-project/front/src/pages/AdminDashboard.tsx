import { useEffect, useState } from "react"
import { Axios, API_BASE_URL } from "../api"
import { Quiz } from "../api/types"
import { Link } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { ConfirmDialog } from "../components/ConfirmDialog"
import { Toast } from "../components/Toast"
import '../App.css'

export const AdminDashboard = () => {
    const [quizes, setQuizes] = useState<Quiz[]>([])
    const [filteredQuizes, setFilteredQuizes] = useState<Quiz[]>([])
    const [searchTerm, setSearchTerm] = useState("")
    const [loading, setLoading] = useState(true)
    const { user, logout } = useAuth()

    // State для confirm dialog
    const [confirmDialog, setConfirmDialog] = useState({
        isOpen: false,
        title: '',
        message: '',
        onConfirm: () => {},
        type: 'danger' as 'danger' | 'warning' | 'info'
    })

    // State для toast notifications
    const [toast, setToast] = useState({
        isVisible: false,
        message: '',
        type: 'success' as 'success' | 'error' | 'info' | 'warning'
    })

    const showToast = (message: string, type: 'success' | 'error' | 'info' | 'warning' = 'success') => {
        setToast({ isVisible: true, message, type })
    }

    useEffect(() => {
        fetchQuizzes()
    }, [])

    useEffect(() => {
        filterQuizzes()
    }, [searchTerm, quizes])

    const fetchQuizzes = () => {
        setLoading(true)
        Axios
            .get<{ quizzes: Quiz[] }>("/quiz")
            .then(response => {
                setQuizes(response.data.quizzes)
                setFilteredQuizes(response.data.quizzes)
            })
            .catch(error => {
                console.error("Error fetching quizzes:", error)
            })
            .finally(() => {
                setLoading(false)
            })
    }

    const filterQuizzes = () => {
        if (!searchTerm) {
            setFilteredQuizes(quizes)
            return
        }

        const filtered = quizes.filter(quiz =>
            quiz.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            quiz.description.toLowerCase().includes(searchTerm.toLowerCase())
        )
        setFilteredQuizes(filtered)
    }

    const handleDelete = (id: string, name: string) => {
        setConfirmDialog({
            isOpen: true,
            title: 'Delete Quiz',
            message: `Are you sure you want to delete "${name}"?\n\nThis action cannot be undone!`,
            type: 'danger',
            onConfirm: async () => {
                setConfirmDialog(prev => ({ ...prev, isOpen: false }))
                try {
                    await Axios.delete(`/quiz/${id}`)
                    showToast(`Quiz "${name}" deleted successfully!`, "success")
                    fetchQuizzes()
                } catch (error) {
                    console.error("Error deleting quiz:", error)
                    showToast("Failed to delete quiz. Please try again.", "error")
                }
            }
        })
    }

    const getQuizIcon = (name: string) => {
        if (name.toLowerCase().includes('javascript') || name.toLowerCase().includes('js')) return '📘'
        if (name.toLowerCase().includes('html') || name.toLowerCase().includes('css')) return '🎨'
        if (name.toLowerCase().includes('python')) return '🐍'
        if (name.toLowerCase().includes('react')) return '⚛️'
        if (name.toLowerCase().includes('node')) return '💚'
        return '📝'
    }

    const getDifficultyBadge = (difficulty?: string) => {
        const diff = (difficulty || 'medium').toLowerCase();
        const configs = {
            easy: { icon: '🟢', label: 'Easy', color: '#10b981' },
            medium: { icon: '🟡', label: 'Medium', color: '#f59e0b' },
            hard: { icon: '🔴', label: 'Hard', color: '#ef4444' },
            legend: { icon: '👑', label: 'Legend', color: '#a855f7' }
        };
        return configs[diff as keyof typeof configs] || configs.medium;
    }

    const totalQuestions = quizes.reduce((sum, quiz) => sum + (quiz.questionsCount || quiz.questions?.length || 0), 0)

    if (loading) {
        return (
            <div className="app-container">
                <div className="loading">
                    <div className="loading-spinner"></div>
                    <h3>Loading quizzes...</h3>
                </div>
            </div>
        )
    }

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
            {/* Header */}
            <div className="app-header">
                <div>
                    <h1>👑 Admin Dashboard</h1>
                    <p style={{ color: 'var(--gray)', marginTop: '5px' }}>
                        Welcome, <strong>{user?.username}</strong>!
                    </p>
                </div>
                <div className="header-actions">
                    <Link to="/admin/users" className="btn btn-secondary">
                        👥 Manage Users
                    </Link>
                    <Link to="/quiz/add" className="btn btn-primary">
                        ➕ Create New Quiz
                    </Link>
                    <button onClick={logout} className="btn btn-danger">
                        🚪 Logout
                    </button>
                </div>
            </div>

            {/* Statistics */}
            <div className="stats-container">
                <div className="stat-card">
                    <div className="stat-number">{quizes.length}</div>
                    <div className="stat-label">Total Quizzes</div>
                </div>
                <div className="stat-card">
                    <div className="stat-number">{totalQuestions}</div>
                    <div className="stat-label">Total Questions</div>
                </div>
                <div className="stat-card">
                    <div className="stat-number">{filteredQuizes.length}</div>
                    <div className="stat-label">Showing Results</div>
                </div>
            </div>

            {/* Search Bar */}
            <div className="search-container">
                <input
                    type="text"
                    className="search-bar"
                    placeholder="🔍 Search quizzes by name or description..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            {/* Quiz List */}
            {filteredQuizes.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-state-icon">😕</div>
                    <h3>No quizzes found</h3>
                    <p>
                        {searchTerm 
                            ? `No results for "${searchTerm}". Try different search terms.`
                            : "Get started by creating your first quiz!"
                        }
                    </p>
                    <Link to="/quiz/add" className="btn btn-primary">
                        ➕ Create New Quiz
                    </Link>
                </div>
            ) : (
                <div className="quiz-list">
                    {filteredQuizes.map((quiz, index) => (
                        <div key={quiz._id} className="quiz-card" style={{ animationDelay: `${index * 0.1}s` }}>
                            {/* Quiz Image */}
                            {quiz.imageUrl && (
                                <div style={{
                                    width: '100%',
                                    height: '180px',
                                    borderRadius: '12px',
                                    marginBottom: '15px',
                                    overflow: 'hidden',
                                    position: 'relative'
                                }}>
                                    <img 
                                        src={`${API_BASE_URL}${quiz.imageUrl}`} 
                                        alt={quiz.name}
                                        style={{
                                            width: '100%',
                                            height: '100%',
                                            objectFit: 'cover'
                                        }}
                                    />
                                    <div style={{
                                        position: 'absolute',
                                        top: '10px',
                                        right: '10px',
                                        fontSize: '2rem',
                                        textShadow: '0 2px 8px rgba(0,0,0,0.3)'
                                    }}>
                                        {getQuizIcon(quiz.name)}
                                    </div>
                                </div>
                            )}
                            
                            <div className="quiz-header">
                                <h3 className="quiz-title">
                                    <span className="quiz-icon">{getQuizIcon(quiz.name)}</span>
                                    {quiz.name}
                                </h3>
                                <p className="quiz-description">{quiz.description}</p>
                            </div>

                            <div className="quiz-meta">
                                <span className="quiz-badge primary">
                                    📊 {quiz.questionsCount || quiz.questions?.length || 0} Questions
                                </span>
                                <span 
                                    className="quiz-badge" 
                                    style={{ 
                                        backgroundColor: getDifficultyBadge(quiz.difficulty).color + '20',
                                        color: getDifficultyBadge(quiz.difficulty).color,
                                        border: `2px solid ${getDifficultyBadge(quiz.difficulty).color}`
                                    }}
                                >
                                    {getDifficultyBadge(quiz.difficulty).icon} {getDifficultyBadge(quiz.difficulty).label}
                                </span>
                                <span className="quiz-badge success">
                                    📅 {new Date(quiz.createdAt || '').toLocaleDateString()}
                                </span>
                            </div>

                            <div className="quiz-actions">
                                <Link to={`/quiz/${quiz._id}`} className="btn btn-primary btn-small">
                                    ▶️ Start Quiz
                                </Link>
                                <Link to={`/quiz/${quiz._id}/results`} className="btn btn-success btn-small">
                                    📊 Results
                                </Link>
                                <Link to={`/quiz/edit/${quiz._id}`} className="btn btn-secondary btn-small">
                                    ✏️ Edit
                                </Link>
                                <button 
                                    onClick={() => handleDelete(quiz._id, quiz.name)}
                                    className="btn btn-danger btn-small"
                                >
                                    🗑️ Delete
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}

