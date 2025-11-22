import { useEffect, useState } from "react"
import { useParams, Link } from "react-router-dom"
import { Axios } from "../api"
import { QuizResultsResponse } from "../api/types"
import '../App.css'

export const QuizResults = () => {
    const { id } = useParams<{ id: string }>()
    const [data, setData] = useState<QuizResultsResponse | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        fetchResults()
    }, [id])

    const fetchResults = async () => {
        setLoading(true)
        setError(null)
        
        try {
            const response = await Axios.get<QuizResultsResponse>(`/quiz/${id}/results`)
            console.log("📊 Results loaded:", response.data)
            setData(response.data)
        } catch (err: any) {
            console.error("❌ Error fetching results:", err)
            setError(err.response?.data?.message || "Failed to load results")
        } finally {
            setLoading(false)
        }
    }

    const getScoreColor = (percentage: number): string => {
        if (percentage >= 80) return 'var(--success)'
        if (percentage >= 60) return 'var(--warning)'
        return 'var(--danger)'
    }

    const getScoreBadge = (percentage: number): string => {
        if (percentage >= 90) return '🏆 Excellent'
        if (percentage >= 80) return '🌟 Very Good'
        if (percentage >= 70) return '👍 Good'
        if (percentage >= 60) return '✅ Pass'
        return '❌ Fail'
    }

    const formatDate = (dateString: string): string => {
        const date = new Date(dateString)
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })
    }

    if (loading) {
        return (
            <div className="app-container">
                <div className="loading">
                    <div className="loading-spinner"></div>
                    <h3>Loading results...</h3>
                </div>
            </div>
        )
    }

    if (error) {
        return (
            <div className="app-container">
                <div className="empty-state">
                    <div className="empty-state-icon">❌</div>
                    <h3>Error Loading Results</h3>
                    <p>{error}</p>
                    <Link to="/admin" className="btn btn-primary">
                        ← Back to Dashboard
                    </Link>
                </div>
            </div>
        )
    }

    if (!data) {
        return null
    }

    return (
        <div className="app-container">
            {/* Header */}
            <div className="app-header">
                <div>
                    <h1>📊 Quiz Results</h1>
                    <p style={{ color: 'var(--gray)', marginTop: '5px' }}>
                        <strong>{data.quiz.name}</strong> - {data.quiz.description}
                    </p>
                </div>
                <div className="header-actions">
                    <Link to="/admin" className="btn btn-secondary">
                        ← Back to Dashboard
                    </Link>
                </div>
            </div>

            {/* Statistics */}
            <div className="stats-container">
                <div className="stat-card">
                    <div className="stat-number">{data.stats.totalAttempts}</div>
                    <div className="stat-label">Total Attempts</div>
                </div>
                <div className="stat-card">
                    <div className="stat-number">{data.stats.averageScore}%</div>
                    <div className="stat-label">Average Score</div>
                </div>
                <div className="stat-card">
                    <div className="stat-number">{data.stats.highestScore}%</div>
                    <div className="stat-label">Highest Score</div>
                </div>
            </div>

            {/* Results List */}
            {data.results.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-state-icon">📭</div>
                    <h3>No Results Yet</h3>
                    <p>No one has taken this quiz yet.</p>
                </div>
            ) : (
                <div className="results-container">
                    <h2 style={{ marginBottom: '20px', color: 'var(--text)' }}>
                        📝 All Attempts ({data.results.length})
                    </h2>
                    
                    <div className="results-table">
                        {/* Table Header */}
                        <div className="results-header">
                            <div className="result-rank">#</div>
                            <div className="result-user">User</div>
                            <div className="result-score">Score</div>
                            <div className="result-percentage">Percentage</div>
                            <div className="result-badge">Result</div>
                            <div className="result-date">Date</div>
                        </div>

                        {/* Table Rows */}
                        {data.results.map((result, index) => (
                            <div 
                                key={result._id} 
                                className="results-row"
                                style={{ animationDelay: `${index * 0.05}s` }}
                            >
                                <div className="result-rank">
                                    {index + 1}
                                </div>
                                <div className="result-user">
                                    <span className="user-icon">👤</span>
                                    {result.username}
                                </div>
                                <div className="result-score">
                                    {result.score.correct}/{result.score.total}
                                </div>
                                <div className="result-percentage">
                                    <span 
                                        className="percentage-badge"
                                        style={{ 
                                            backgroundColor: getScoreColor(result.score.percentage),
                                            color: 'white',
                                            padding: '4px 12px',
                                            borderRadius: '12px',
                                            fontWeight: 'bold'
                                        }}
                                    >
                                        {result.score.percentage}%
                                    </span>
                                </div>
                                <div className="result-badge">
                                    {getScoreBadge(result.score.percentage)}
                                </div>
                                <div className="result-date">
                                    {formatDate(result.completed_at)}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <style>{`
                .results-container {
                    background: var(--card-bg);
                    padding: 30px;
                    border-radius: 16px;
                    box-shadow: var(--shadow);
                }

                .results-table {
                    overflow-x: auto;
                }

                .results-header,
                .results-row {
                    display: grid;
                    grid-template-columns: 50px 1fr 100px 120px 140px 180px;
                    gap: 15px;
                    padding: 15px;
                    align-items: center;
                }

                .results-header {
                    background: var(--primary);
                    color: white;
                    font-weight: bold;
                    border-radius: 12px;
                    margin-bottom: 10px;
                }

                .results-row {
                    background: var(--bg);
                    border-radius: 12px;
                    margin-bottom: 8px;
                    transition: all 0.3s ease;
                    animation: slideIn 0.4s ease forwards;
                    opacity: 0;
                }

                .results-row:hover {
                    transform: translateX(5px);
                    box-shadow: var(--shadow);
                }

                @keyframes slideIn {
                    from {
                        opacity: 0;
                        transform: translateY(20px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }

                .result-rank {
                    font-weight: bold;
                    font-size: 18px;
                    text-align: center;
                }

                .result-user {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    font-weight: 500;
                }

                .user-icon {
                    font-size: 20px;
                }

                .result-score {
                    font-weight: bold;
                    font-size: 16px;
                }

                .result-percentage {
                    text-align: center;
                }

                .percentage-badge {
                    display: inline-block;
                    min-width: 60px;
                    text-align: center;
                }

                .result-badge {
                    font-size: 14px;
                }

                .result-date {
                    color: var(--gray);
                    font-size: 14px;
                }

                /* Responsive */
                @media (max-width: 768px) {
                    .results-header,
                    .results-row {
                        grid-template-columns: 1fr;
                        gap: 10px;
                    }

                    .results-header {
                        display: none;
                    }

                    .results-row > div::before {
                        content: attr(data-label);
                        font-weight: bold;
                        display: inline-block;
                        width: 120px;
                    }
                }
            `}</style>
        </div>
    )
}









