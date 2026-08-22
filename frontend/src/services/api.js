import axios from 'axios';

// Base API configuration
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000, // 60s timeout for AI analysis
  headers: {
    'Accept': 'application/json',
  },
});

/**
 * Upload a PDF document to Django backend for Gemini AI processing
 * @param {File} file - PDF file object
 * @param {string} [title] - Optional title for document
 * @param {Function} [onProgress] - Progress callback function
 */
export const uploadDocument = async (file, title, onProgress) => {
  const formData = new FormData();
  formData.append('file', file);
  if (title) {
    formData.append('title', title);
  }

  const response = await apiClient.post('/documents/upload/', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    onUploadProgress: (progressEvent) => {
      if (onProgress && progressEvent.total) {
        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress(percentCompleted);
      }
    },
  });

  return response.data;
};

/**
 * Fetch list of all analyzed documents
 */
export const getDocuments = async () => {
  const response = await apiClient.get('/documents/');
  return response.data;
};

/**
 * Fetch detailed AI analysis for a specific document ID
 * @param {number|string} id - Document primary key
 */
export const getDocumentDetail = async (id) => {
  const response = await apiClient.get(`/documents/${id}/`);
  return response.data;
};

export default apiClient;
