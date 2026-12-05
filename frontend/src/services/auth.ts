import type { User } from '@/types/user';

import { ApiError, apiFetch } from './api';

export type RegisterPayload = {
  fullName: string;
  email: string;
  password: string;
};

export type LoginPayload = {
  email: string;
  password: string;
};

export function register(payload: RegisterPayload): Promise<User> {
  return apiFetch<User>('/auth/register', {
    method: 'POST',
    body: payload,
  });
}

export function login(payload: LoginPayload): Promise<User> {
  return apiFetch<User>('/auth/login', {
    method: 'POST',
    body: payload,
  });
}

export async function getCurrentUser(signal?: AbortSignal): Promise<User | null> {
  try {
    return await apiFetch<User>('/auth/me', { signal });
  } catch (error) {
    if (error instanceof ApiError && error.status === 401 && error.code === 'UNAUTHENTICATED') {
      return null;
    }

    throw error;
  }
}

export async function logout(): Promise<void> {
  try {
    await apiFetch<void>('/auth/logout', {
      method: 'POST',
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 401 && error.code === 'UNAUTHENTICATED') {
      return;
    }

    throw error;
  }
}
