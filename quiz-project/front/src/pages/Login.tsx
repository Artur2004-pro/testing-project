import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../App.css';

export const Login = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [email, setEmail] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { login, register } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            if (isLogin) {
                await login(username, password);
            } else {
                await register(username, password, email);
            }
            navigate('/');
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="app-container">
            <div className="container" style={{ maxWidth: '520px', margin: '50px auto' }}>
                <div style={{ textAlign: 'center', marginBottom: '35px' }}>
                    <h1 className="gradient-text" style={{ 
                        fontSize: '3rem',
                        marginBottom: '15px',
                        fontWeight: '900',
                        letterSpacing: '-1px'
                    }}>
                        🎯 Quiz Master
                    </h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem' }}>
                        {isLogin ? '✨ Sign in to your account' : '🚀 Create a new account'}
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
                        animation: 'shake 0.5s ease-out',
                        backdropFilter: 'blur(10px)',
                        boxShadow: '0 0 20px rgba(255, 51, 102, 0.3)',
                        fontWeight: '600'
                    }}>
                        ❌ {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '22px' }}>
                        <label>
                            👤 Username
                        </label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                            minLength={3}
                            placeholder="Enter your username"
                        />
                    </div>

                    <div style={{ marginBottom: '22px' }}>
                        <label>
                            🔒 Password
                        </label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            minLength={6}
                            placeholder="Enter password (min. 6 characters)"
                        />
                    </div>

                    {!isLogin && (
                        <div style={{ marginBottom: '22px' }}>
                            <label>
                                📧 Email (optional)
                            </label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="your@email.com"
                            />
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="btn btn-primary"
                        style={{
                            width: '100%',
                            padding: '16px',
                            fontSize: '1.15rem',
                            marginBottom: '18px',
                            fontWeight: '700'
                        }}
                    >
                        {loading ? '⏳ Loading...' : (isLogin ? '🔑 Sign In' : '✨ Sign Up')}
                    </button>

                    <div style={{ textAlign: 'center', marginTop: '15px' }}>
                        <button
                            type="button"
                            onClick={() => {
                                setIsLogin(!isLogin);
                                setError('');
                            }}
                            style={{
                                background: 'none',
                                border: 'none',
                                color: 'var(--neon-cyan)',
                                cursor: 'pointer',
                                fontSize: '0.95rem',
                                fontWeight: '500',
                                transition: 'all 0.3s ease',
                                textDecoration: 'none',
                                padding: '8px 12px',
                                borderRadius: '8px'
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.background = 'rgba(0, 245, 255, 0.1)';
                                e.currentTarget.style.textShadow = '0 0 10px var(--neon-cyan)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.background = 'none';
                                e.currentTarget.style.textShadow = 'none';
                            }}
                        >
                            {isLogin ? '✨ No account? Sign up here' : '🔑 Already have an account? Sign in'}
                        </button>
                    </div>
                </form>

                <div style={{
                    marginTop: '35px',
                    padding: '22px',
                    background: 'rgba(0, 245, 255, 0.05)',
                    border: '1px solid rgba(0, 245, 255, 0.2)',
                    borderRadius: 'var(--border-radius-sm)',
                    backdropFilter: 'blur(10px)'
                }}>
                    <p style={{ fontWeight: '700', marginBottom: '12px', color: 'var(--neon-cyan)', fontSize: '0.95rem' }}>
                        🧪 Test Accounts
                    </p>
                    <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: '1.8' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                            <span style={{ color: 'var(--text-muted)' }}>Admin:</span>
                            <strong style={{ color: 'var(--text-primary)' }}>admin / admin123</strong>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span style={{ color: 'var(--text-muted)' }}>User:</span>
                            <strong style={{ color: 'var(--text-primary)' }}>user / user123</strong>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

