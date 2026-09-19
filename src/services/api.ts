import axios from 'axios';
import { storage } from '../utils/storage';
import { Platform } from 'react-native';
import Constants from 'expo-constants';


// Get API base URL from environment
const getBaseUrl = () => {
  if (Platform.OS === 'web') {
    return "http://localhost:8000/api";
  }
  // ponytail: en dev, reusa el host del Metro server (= IP de la laptop).
  // Cambia de red sin tocar código. Fallback si no hay dev server.
  const devHost = Constants.expoConfig?.hostUri?.split(':')[0];
  if (devHost) {
    return `http://${devHost}:8000/api`;
  }
  return "http://192.168.0.3:8000/api";
};

const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || getBaseUrl();

// Create axios instance
export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add token
api.interceptors.request.use(
  async (config) => {
    const token = await storage.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid - clear auth data
      await storage.clearAuth();
      // You could also trigger a navigation to login here
      // or emit an event that the app can listen to
    }

    // Siempre un Error con `message` legible: los servicios hacían
    // `throw error.response.data` (un objeto), así que la UI acababa pintando
    // el JSON crudo `{"success":false,...}` al usuario.
    const normalized = new Error(
      error.response?.data?.message ||
      error.message ||
      'No se pudo completar la solicitud. Intenta de nuevo.'
    );
    return Promise.reject(Object.assign(normalized, {
      status: error.response?.status,
      response: error.response,
    }));
  }
);

export default api;
