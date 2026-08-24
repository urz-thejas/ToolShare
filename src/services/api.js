import axios from 'axios';
import { auth } from '../config/firebase';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000',
  headers: { 'Content-Type': 'application/json' },
});

// Attach Firebase ID token to every request
api.interceptors.request.use(async (config) => {
  const user = auth.currentUser;
  if (user) {
    const token = await user.getIdToken();
    config.headers.Authorization = `Bearer ${token}`;
  }

  // IMPORTANT: For FormData (file uploads), remove the default Content-Type header.
  // If Content-Type is set to 'application/json' (the axios default) or even
  // 'multipart/form-data' WITHOUT the boundary string, multer cannot parse the body
  // and req.file will be undefined. Deleting the header lets axios/browser set
  // 'multipart/form-data; boundary=...' with the correct boundary automatically.
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  }

  return config;
});


// Handle 401 globally - force re-login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Auth context will handle sign-out
      window.dispatchEvent(new CustomEvent('auth:unauthorized'));
    }
    return Promise.reject(error);
  }
);

export default api;
