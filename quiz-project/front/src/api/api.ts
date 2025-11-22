/**
 * Axios Instance
 * @description Настроенный экземпляр axios для работы с API
 */

import axios from "axios";

// Получаем API URL из переменных окружения
// В development: http://localhost:4002
// В production: http://91.98.224.24:4002
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4002";

console.log('🔗 API Base URL:', API_BASE_URL); // Для отладки

export const Axios = axios.create({
    baseURL: API_BASE_URL
});

// Можно добавить interceptors для обработки ответов
Axios.interceptors.response.use(
    (response) => response,
    (error) => {
        // Обработка ошибок
        console.error('API Error:', error.response?.data?.message || error.message);
        return Promise.reject(error);
    }
);




