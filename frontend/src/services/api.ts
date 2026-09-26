import type { Task, TaskInput, User } from '../types';

const apiUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api';

type RequestOptions = RequestInit & { token?: string };

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { token, headers, ...rest } = options;
  const response = await fetch(`${apiUrl}${path}`, {
    ...rest,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  });

  if (!response.ok) {
    const body = await response.json().catch(() => null) as { message?: string } | null;
    throw new Error(body?.message ?? 'Não foi possível concluir a solicitação.');
  }

  return response.status === 204 ? (undefined as T) : response.json() as Promise<T>;
}

export const api = {
  register: (data: { name: string; email: string; password: string }) =>
    request<{ user: User }>('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  login: (data: { email: string; password: string }) =>
    request<{ token: string; user: User }>('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  updateProfile: (token: string, data: { name: string; email: string }) =>
    request<{ user: User }>('/auth/profile', { method: 'PATCH', token, body: JSON.stringify(data) }),
  tasks: (token: string, params: URLSearchParams) =>
    request<{ tasks: Task[] }>(`/tasks?${params.toString()}`, { token }),
  createTask: (token: string, data: TaskInput) =>
    request<{ task: Task }>('/tasks', { method: 'POST', token, body: JSON.stringify(data) }),
  updateTask: (token: string, id: string, data: Partial<TaskInput>) =>
    request<{ task: Task }>(`/tasks/${id}`, { method: 'PATCH', token, body: JSON.stringify(data) }),
  reorderTasks: (token: string, taskIds: string[]) =>
    request<void>('/tasks/reorder', { method: 'PATCH', token, body: JSON.stringify({ taskIds }) }),
  deleteTask: (token: string, id: string) =>
    request<void>(`/tasks/${id}`, { method: 'DELETE', token }),
};
