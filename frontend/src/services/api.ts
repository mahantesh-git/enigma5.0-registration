import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface Student {
  name: string;
  email: string;
  phone: string;
}

export interface RegistrationData {
  event_id: number;
  team_name: string;
  college_name: string;
  students: Student[];
}

export const registerTeam = async (data: RegistrationData) => {
  try {
    const response = await api.post('/register', data);
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const serverMessage = error.response?.data?.error;
      throw new Error(serverMessage || 'Registration failed. Please try again.');
    }

    throw new Error('Registration failed. Please try again.');
  }
};

export default api;
