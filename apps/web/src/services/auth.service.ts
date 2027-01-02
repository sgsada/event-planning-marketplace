
import api from './api';

export interface RegisterPayload {
  fullName: string;
  email: string;
  mobile: string;
  password: string;
  confirmPassword: string;
  role: 'customer' | 'organizer';
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  mobile: string;
  role: 'customer' | 'organizer';
  status: 'active' | 'inactive' | 'suspended';
}

interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    user: AuthUser;
  };
}

export const registerUser = async (
  payload: RegisterPayload,
): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>(
    '/auth/register',
    payload,
  );

  return response.data;
};

export const loginUser = async (
  payload: LoginPayload,
): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>(
    '/auth/login',
    payload,
  );

  return response.data;
};

export const getCurrentUser = async (): Promise<AuthUser> => {
  const response = await api.get<AuthResponse>('/auth/me');

  const user = response.data.data.user;

  // Restore session tracking after a page refresh.
  window.dispatchEvent(new Event('app:session-started'));

  return user;
};

export const logoutUser = async (): Promise<void> => {
  await api.post('/auth/logout');
};
