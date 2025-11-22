/**
 * User API
 * @description API методы для работы с пользователями
 */

import { Axios } from './api';
import { UsersResponse, DeleteUserResponse } from './types';

/**
 * Получить список всех пользователей (только для admin)
 * @returns {Promise<UsersResponse>} Список пользователей
 */
export const getAllUsers = async (): Promise<UsersResponse> => {
    console.log('📋 Fetching all users...');
    
    const token = localStorage.getItem('token');
    const response = await Axios.get<UsersResponse>('/auth/users', {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
    
    console.log(`✅ Fetched ${response.data.users.length} users`);
    return response.data;
};

/**
 * Удалить пользователя по ID (только для admin)
 * @param {string} userId - ID пользователя для удаления
 * @returns {Promise<DeleteUserResponse>} Результат удаления
 */
export const deleteUser = async (userId: string): Promise<DeleteUserResponse> => {
    console.log(`🗑️ Deleting user with ID: ${userId}`);
    
    const token = localStorage.getItem('token');
    const response = await Axios.delete<DeleteUserResponse>(`/auth/user/${userId}`, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
    
    console.log(`✅ User deleted: ${response.data.deletedUser.username}`);
    return response.data;
};








