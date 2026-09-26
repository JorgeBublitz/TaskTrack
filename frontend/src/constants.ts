import type { Priority, Task, TaskInput, TaskStatus } from './types';

export const STATUS_LABEL: Record<TaskStatus, string> = {
  pending: 'A fazer',
  in_progress: 'Em andamento',
  done: 'Concluída',
};

export const PRIORITY_LABEL: Record<Priority, string> = {
  high: 'Alta',
  medium: 'Média',
  low: 'Baixa',
};

export const EMPTY_TASK: TaskInput = {
  title: '',
  description: '',
  dueDate: null,
  priority: 'medium',
  status: 'pending',
  tags: [],
};

export const LIMITS = {
  title: 140,
  description: 1000,
  tags: 10,
  tagLength: 30,
} as const;

export function formatDueDate(value: string): string {
  // O backend exige YYYY-MM-DD; o meio-dia evita o salto de dia por fuso.
  return new Date(`${value.slice(0, 10)}T12:00:00`).toLocaleDateString('pt-BR');
}

export function isOverdue(task: Task): boolean {
  if (task.status === 'done' || !task.dueDate) return false;
  const today = new Date().toISOString().slice(0, 10);
  return task.dueDate.slice(0, 10) < today;
}

export function parseTags(raw: string): string[] {
  return [
    ...new Set(
      raw
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
    ),
  ].slice(0, LIMITS.tags);
}
