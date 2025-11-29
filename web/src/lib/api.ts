import { getToken, getRefreshToken, setTokens, removeTokens } from './auth';
import type { Token, User, Item, PaginatedResponse } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || '';

async function fetchWithAuth(url: string, options: RequestInit = {}): Promise<Response> {
  const token = getToken();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
  }

  let response = await fetch(`${API_URL}${url}`, { ...options, headers });

  if (response.status === 401 && getRefreshToken()) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      (headers as Record<string, string>)['Authorization'] = `Bearer ${getToken()}`;
      response = await fetch(`${API_URL}${url}`, { ...options, headers });
    }
  }

  return response;
}

async function refreshAccessToken(): Promise<boolean> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return false;

  try {
    const response = await fetch(`${API_URL}/api/v1/auth/refresh?refresh_token=${refreshToken}`, {
      method: 'POST',
    });

    if (response.ok) {
      const data: Token = await response.json();
      setTokens(data.access_token, data.refresh_token);
      return true;
    }
  } catch {
    // Refresh failed
  }

  removeTokens();
  return false;
}

// Auth
export async function login(email: string, password: string): Promise<Token> {
  const formData = new URLSearchParams();
  formData.append('username', email);
  formData.append('password', password);

  const response = await fetch(`${API_URL}/api/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Login failed');
  }

  return response.json();
}

export async function register(email: string, password: string, fullName?: string): Promise<User> {
  const response = await fetch(`${API_URL}/api/v1/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, full_name: fullName }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Registration failed');
  }

  return response.json();
}

// Users
export async function getCurrentUser(): Promise<User> {
  const response = await fetchWithAuth('/api/v1/users/me');

  if (!response.ok) {
    throw new Error('Failed to get user');
  }

  return response.json();
}

export async function updateUser(data: { email?: string; full_name?: string; password?: string }): Promise<User> {
  const response = await fetchWithAuth('/api/v1/users/me', {
    method: 'PUT',
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Update failed');
  }

  return response.json();
}

// Items
export async function getItems(page: number = 1, pageSize: number = 20): Promise<PaginatedResponse<Item>> {
  const response = await fetchWithAuth(`/api/v1/items?page=${page}&page_size=${pageSize}`);

  if (!response.ok) {
    throw new Error('Failed to get items');
  }

  return response.json();
}

export async function getItem(id: number): Promise<Item> {
  const response = await fetchWithAuth(`/api/v1/items/${id}`);

  if (!response.ok) {
    throw new Error('Failed to get item');
  }

  return response.json();
}

export async function createItem(data: { title: string; description?: string }): Promise<Item> {
  const response = await fetchWithAuth('/api/v1/items', {
    method: 'POST',
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to create item');
  }

  return response.json();
}

export async function updateItem(id: number, data: { title?: string; description?: string }): Promise<Item> {
  const response = await fetchWithAuth(`/api/v1/items/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to update item');
  }

  return response.json();
}

export async function deleteItem(id: number): Promise<void> {
  const response = await fetchWithAuth(`/api/v1/items/${id}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    throw new Error('Failed to delete item');
  }
}
