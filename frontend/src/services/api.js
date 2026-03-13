import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

// Response interceptor for consistent error handling
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message =
      error.response?.data?.error ||
      error.response?.data?.message ||
      error.message ||
      'Something went wrong';
    return Promise.reject(new Error(message));
  }
);

/** POST /api/interest */
export const submitInterest = (data) =>
  api.post('/interest', data);

/** POST /api/upload — multipart form data */
export const uploadFile = (formData, onUploadProgress) =>
  api.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress,
  });

/** GET /api/jobs/:jobId/status */
export const getJobStatus = (jobId) =>
  api.get(`/jobs/${jobId}/status`);

/** GET /api/jobs/:jobId/result */
export const getJobResult = (jobId) =>
  api.get(`/jobs/${jobId}/result`);

/** GET /api/jobs */
export const listJobs = () =>
  api.get('/jobs');
