import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Axios } from '../api';
import { User, UserRole } from '../api/types';

interface AuthContextType {
    user: User | null;
    token: string | null;
    login: (username: string, password: string) => Promise<void>;
    register: (username: string, password: string, email?: string) => Promise<void>;
    logout: () => void;
    isAuthenticated: boolean;
    isAdmin: boolean;
    loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check for token in localStorage on mount
        const savedToken = localStorage.getItem('token');
        const savedUser = localStorage.getItem('user');

        if (savedToken && savedUser) {
            setToken(savedToken);
            setUser(JSON.parse(savedUser));
            // Set token in axios header
            Axios.defaults.headers.common['Authorization'] = `Bearer ${savedToken}`;
        }

        setLoading(false);
    }, []);

    const login = async (username: string, password: string) => {
        try {
            const response = await Axios.post('/auth/login', { username, password });
            const { token: newToken, user: newUser } = response.data;

            setToken(newToken);
            setUser(newUser);

            // Save to localStorage
            localStorage.setItem('token', newToken);
            localStorage.setItem('user', JSON.stringify(newUser));

            // Set token in axios header
            Axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;

            console.log('✅ Login successful:', newUser.username);
        } catch (error: any) {
            console.error('❌ Login error:', error);
            throw new Error(error.response?.data?.message || 'Login failed');
        }
    };

    const register = async (username: string, password: string, email?: string) => {
        try {
            const response = await Axios.post('/auth/register', { username, password, email });
            const { token: newToken, user: newUser } = response.data;

            setToken(newToken);
            setUser(newUser);

            // Save to localStorage
            localStorage.setItem('token', newToken);
            localStorage.setItem('user', JSON.stringify(newUser));

            // Set token in axios header
            Axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;

            console.log('✅ Registration successful:', newUser.username);
        } catch (error: any) {
            console.error('❌ Registration error:', error);
            throw new Error(error.response?.data?.message || 'Registration failed');
        }
    };

    const logout = () => {
        setUser(null);
        setToken(null);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        delete Axios.defaults.headers.common['Authorization'];
        console.log('👋 Logout successful');
    };

    const value: AuthContextType = {
        user,
        token,
        login,
        register,
        logout,
        isAuthenticated: !!user,
        isAdmin: user?.role === UserRole.ADMIN,
        loading
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

