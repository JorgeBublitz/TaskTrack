export type TaskStatus = 'pending' | 'in_progress' | 'done';
export type Priority = 'low' | 'medium' | 'high';

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Task {
  _id: string;
  title: string;
  description: string;
  dueDate: string | null;
  status: TaskStatus;
  priority: Priority;
  tags: string[];
  createdAt: string;
}

export interface TaskInput {
  title: string;
  description?: string;
  dueDate?: string | null;
  status?: TaskStatus;
  priority?: Priority;
  tags?: string[];
}
