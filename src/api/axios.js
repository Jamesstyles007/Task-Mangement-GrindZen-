import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:5000/api',
    withCredentials: true, // Important for cookies
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to add access token to headers
api.interceptors.request.use(
    (config) => {
        const user = JSON.parse(localStorage.getItem('auth') || 'null');
        if (user?.accessToken) {
            config.headers.Authorization = `Bearer ${user.accessToken}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor to handle token refresh
let isRefreshing = false;
let refreshSubscribers = [];

const subscribeTokenRefresh = (cb) => {
    refreshSubscribers.push(cb);
};

const onTokenRefreshed = (token) => {
    refreshSubscribers.map((cb) => cb(token));
    refreshSubscribers = [];
};

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;
        
        // If error is 401 and we haven't retried yet
        if (error.response?.status === 401 && !originalRequest._retry) {
            
            if (isRefreshing) {
                return new Promise((resolve) => {
                    subscribeTokenRefresh((token) => {
                        originalRequest.headers.Authorization = `Bearer ${token}`;
                        resolve(api(originalRequest));
                    });
                });
            }

            originalRequest._retry = true;
            isRefreshing = true;

            try {
                // Call refresh token endpoint
                const { data } = await axios.post('http://localhost:5000/api/auth/refresh', {}, {
                    withCredentials: true
                });

                const newToken = data.accessToken;
                isRefreshing = false;
                onTokenRefreshed(newToken);

                // Update localStorage with new token
                const user = JSON.parse(localStorage.getItem('auth') || 'null');
                if (user) {
                    user.accessToken = newToken;
                    localStorage.setItem('auth', JSON.stringify(user));
                }

                // Retry original request with new token
                originalRequest.headers.Authorization = `Bearer ${newToken}`;
                return api(originalRequest);
            } catch (refreshError) {
                isRefreshing = false;
                // If refresh fails, logout user
                localStorage.removeItem('auth');
                // Use a slight delay to avoid jarring redirect if multiple things are happening
                setTimeout(() => {
                    window.location.href = '/login';
                }, 100);
                return Promise.reject(refreshError);
            }
        }
        return Promise.reject(error);
    }
);

export default api;
