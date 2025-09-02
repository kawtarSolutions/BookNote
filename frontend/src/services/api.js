import axios from "axios";


// Create axios instance with base configuration
const api = axios.create({
    baseURL: process.env.REACT_APP_API_URL  || '/api',
    headers: {
        'Content-Type' : 'application/json',
    },
});

// Simple response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('API Error:', error.response?.data?.error || error.message);
    return Promise.reject(error);
  }
);

export default api;