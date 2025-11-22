/**
 * User Management Page
 * @description Страница управления пользователями (только для админа)
 */

import { useEffect, useState } from "react"
import { getAllUsers, deleteUser } from "../api"
import { User as UserType } from "../api/types"
import { Link } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { ConfirmDialog } from "../components/ConfirmDialog"
import { Toast } from "../components/Toast"
import '../App.css'

export const UserManagement = () => {
    const [users, setUsers] = useState<UserType[]>([])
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
        fetchUsers()
    }, [])

    const fetchUsers = async () => {
        setLoading(true)
        try {
            const response = await getAllUsers()
            setUsers(response.users)
        } catch (error) {
            console.error("Error fetching users:", error)
            showToast("Failed to load users. Please try again.", "error")
        } finally {
            setLoading(false)
        }
    }

    const handleDeleteUser = (userId: string, username: string) => {
        setConfirmDialog({
            isOpen: true,
            title: 'Delete User',
            message: `Are you sure you want to delete user "${username}"?\n\nThis action cannot be undone!\nAll user data will be permanently removed.`,
            type: 'danger',
            onConfirm: async () => {
                setConfirmDialog(prev => ({ ...prev, isOpen: false }))
                try {
                    await deleteUser(userId)
                    showToast(`User "${username}" deleted successfully!`, "success")
                    fetchUsers() // Refresh users list
                } catch (error: any) {
                    console.error("Error deleting user:", error)
                    const errorMessage = error.response?.data?.message || "Failed to delete user. Please try again."
                    showToast(errorMessage, "error")
                }
            }
        })
    }

    if (loading) {
        return (
            <div className="app-container">
                <div className="loading">
                    <div className="loading-spinner"></div>
                    <h3>Loading users...</h3>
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
                    <h1>👥 User Management</h1>
                    <p style={{ color: 'var(--gray)', marginTop: '5px' }}>
                        Welcome, <strong>{user?.username}</strong>! Manage all registered users.
                    </p>
                </div>
                <div className="header-actions">
                    <button 
                        onClick={fetchUsers}
                        className="btn btn-secondary"
                    >
                        🔄 Refresh
                    </button>
                    <Link to="/admin" className="btn btn-primary">
                        📊 Back to Dashboard
                    </Link>
                    <button onClick={logout} className="btn btn-danger">
                        🚪 Logout
                    </button>
                </div>
            </div>

            {/* Statistics */}
            <div className="stats-container">
                <div className="stat-card">
                    <div className="stat-number">{users.length}</div>
                    <div className="stat-label">Total Users</div>
                </div>
                <div className="stat-card">
                    <div className="stat-number">{users.filter(u => u.role === 'admin').length}</div>
                    <div className="stat-label">Administrators</div>
                </div>
                <div className="stat-card">
                    <div className="stat-number">{users.filter(u => u.role === 'user').length}</div>
                    <div className="stat-label">Regular Users</div>
                </div>
            </div>

            {/* Users Table */}
            {users.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-state-icon">👥</div>
                    <h3>No users found</h3>
                    <p>There are no registered users in the system.</p>
                </div>
            ) : (
                <div style={{ overflowX: 'auto' }}>
                    <table style={{
                        width: '100%',
                        borderCollapse: 'collapse',
                        backgroundColor: 'white',
                        borderRadius: '12px',
                        overflow: 'hidden',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                    }}>
                        <thead>
                            <tr style={{ backgroundColor: '#f8f9fa', borderBottom: '2px solid #e9ecef' }}>
                                <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600' }}>Username</th>
                                <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600' }}>Email</th>
                                <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600' }}>Role</th>
                                <th style={{ padding: '15px', textAlign: 'left', fontWeight: '600' }}>Created</th>
                                <th style={{ padding: '15px', textAlign: 'center', fontWeight: '600' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map((u, index) => (
                                <tr 
                                    key={u.id} 
                                    style={{ 
                                        borderBottom: index < users.length - 1 ? '1px solid #e9ecef' : 'none',
                                        transition: 'background-color 0.2s'
                                    }}
                                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8f9fa'}
                                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                >
                                    <td style={{ padding: '15px' }}>
                                        <strong>{u.username}</strong>
                                        {u.id === user?.id && (
                                            <span style={{ 
                                                marginLeft: '8px', 
                                                fontSize: '12px', 
                                                color: '#6c757d',
                                                fontStyle: 'italic'
                                            }}>
                                                (You)
                                            </span>
                                        )}
                                    </td>
                                    <td style={{ padding: '15px', color: '#6c757d' }}>
                                        {u.email || '—'}
                                    </td>
                                    <td style={{ padding: '15px' }}>
                                        <span style={{
                                            padding: '4px 12px',
                                            borderRadius: '6px',
                                            fontSize: '13px',
                                            fontWeight: '500',
                                            backgroundColor: u.role === 'admin' ? '#dc354520' : '#0d6efd20',
                                            color: u.role === 'admin' ? '#dc3545' : '#0d6efd'
                                        }}>
                                            {u.role === 'admin' ? '👑 Admin' : '👤 User'}
                                        </span>
                                    </td>
                                    <td style={{ padding: '15px', color: '#6c757d', fontSize: '14px' }}>
                                        {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}
                                    </td>
                                    <td style={{ padding: '15px', textAlign: 'center' }}>
                                        <button
                                            onClick={() => handleDeleteUser(u.id, u.username)}
                                            className="btn btn-danger btn-small"
                                            disabled={u.id === user?.id}
                                            style={{
                                                opacity: u.id === user?.id ? 0.5 : 1,
                                                cursor: u.id === user?.id ? 'not-allowed' : 'pointer'
                                            }}
                                            title={u.id === user?.id ? 'You cannot delete yourself' : 'Delete user'}
                                        >
                                            🗑️ Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    <div style={{ 
                        marginTop: '20px', 
                        padding: '15px', 
                        backgroundColor: '#fff3cd', 
                        borderRadius: '8px',
                        border: '1px solid #ffc107'
                    }}>
                        <strong>⚠️ Note:</strong>
                        <ul style={{ marginTop: '10px', paddingLeft: '20px', color: '#856404' }}>
                            <li>You cannot delete yourself</li>
                            <li>You cannot delete the last admin user</li>
                            <li>Deleted users cannot be restored</li>
                        </ul>
                    </div>
                </div>
            )}
        </div>
    )
}








