import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

/**
 * Normalizes Axios errors into a consistent structure for UI consumption.
 */
function normalizeApiError(error) {
  if (axios.isCancel(error)) {
    return { cancelled: true, message: 'Request cancelled', fieldErrors: {} };
  }

  if (error.response) {
    const { data, status } = error.response;
    const fieldErrors = {};

    if (Array.isArray(data?.errors)) {
      for (const item of data.errors) {
        if (item?.field && item?.message && !fieldErrors[item.field]) {
          fieldErrors[item.field] = item.message;
        }
      }
    }

    return {
      cancelled: false,
      status,
      message: data?.message || `Request failed with status ${status}`,
      fieldErrors,
    };
  }

  if (error.request) {
    return {
      cancelled: false,
      status: 0,
      message:
        'Unable to connect to the EMI calculation server. Please verify the backend API is running.',
      fieldErrors: {},
    };
  }

  return {
    cancelled: false,
    status: 0,
    message: error.message || 'An unexpected error occurred.',
    fieldErrors: {},
  };
}

/**
 * Sends loan parameters to the backend API to compute EMI.
 */
export async function calculateEmi({ loanAmount, interestRate, tenure }, signal) {
  try {
    const response = await apiClient.post(
      '/emi/calculate',
      { loanAmount, interestRate, tenure },
      { signal },
    );
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

/**
 * Checks backend API health status.
 */
export async function checkHealth() {
  try {
    const response = await apiClient.get('/health');
    return response.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}
