import api from '@/lib/api';
import type { Task } from '@/types';

export const taskService = {
  getTasks: (projectId: string, page = 0, size = 100) =>
    api.get<{ content: Task[] }>(`/projects/${projectId}/tasks?page=${page}&size=${size}`).then((r) => r.data.content),
  createTask: (projectId: string, data: Partial<Task>) =>
    api.post<Task>(`/projects/${projectId}/tasks`, data).then((r) => r.data),
  updateTask: (taskId: string, data: Partial<Task>) =>
    api.patch<Task>(`/tasks/${taskId}`, data).then((r) => r.data),
  deleteTask: (taskId: string) => api.delete(`/tasks/${taskId}`),
};
