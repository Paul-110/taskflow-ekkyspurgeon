import api from '@/lib/api';
import type { Project, ProjectDetail } from '@/types';

export const projectService = {
  getProjects: (page = 0, size = 20) => 
    api.get<any>(`/projects?page=${page}&size=${size}`).then((r) => Array.isArray(r.data) ? r.data : (r.data.content || [])),
  getProject: (id: string) => api.get<ProjectDetail>(`/projects/${id}`).then((r) => r.data),
  createProject: (data: { name: string; description?: string }) =>
    api.post<Project>('/projects', data).then((r) => r.data),
  updateProject: (id: string, data: Partial<Project>) =>
    api.put<Project>(`/projects/${id}`, data).then((r) => r.data),
  deleteProject: (id: string) => api.delete(`/projects/${id}`),
  getProjectStats: (id: string) => 
    api.get<{ total: number; todo: number; in_progress: number; done: number }>(`/projects/${id}/stats`).then((r) => r.data),
};
