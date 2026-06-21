import axios from 'axios'
import type {
  LoginRequest,
  RegisterRequest,
  TokenResponse,
  User,
  Project,
  ProjectListItem,
  ProjectCreate,
  Task,
  TaskListItem,
  TaskCreate,
  TaskMetrics,
  Model3D,
  Model3DListItem,
  ExportResponse,
} from './types'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Handle 401 globally — redirect to login
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  },
)

export default api

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authApi = {
  register: (data: RegisterRequest) =>
    api.post<User>('/auth/register', data).then((r) => r.data),

  login: (data: LoginRequest) =>
    api.post<TokenResponse>('/auth/login', data).then((r) => r.data),
}

// ── Projects ──────────────────────────────────────────────────────────────────
export const projectsApi = {
  list: () =>
    api.get<ProjectListItem[]>('/projects/').then((r) => r.data),

  get: (id: number) =>
    api.get<Project>(`/projects/${id}`).then((r) => r.data),

  create: (data: ProjectCreate) =>
    api.post<Project>('/projects/', data).then((r) => r.data),

  update: (id: number, data: Partial<ProjectCreate>) =>
    api.patch<Project>(`/projects/${id}`, data).then((r) => r.data),

  delete: (id: number) =>
    api.delete(`/projects/${id}`),

  uploadImage: (projectId: number, file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    return api
      .post<{ file_path: string; file_name: string; file_size: number; preview_url: string }>(
        `/projects/${projectId}/upload-image`,
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } },
      )
      .then((r) => r.data)
  },
}

// ── Tasks ─────────────────────────────────────────────────────────────────────
export const tasksApi = {
  list: (projectId?: number) =>
    api.get<TaskListItem[]>('/tasks/', { params: { project_id: projectId } }).then((r) => r.data),

  get: (id: number) =>
    api.get<Task>(`/tasks/${id}`).then((r) => r.data),

  create: (projectId: number, data: TaskCreate) =>
    api.post<Task>(`/tasks/projects/${projectId}`, data).then((r) => r.data),

  getMetrics: (id: number) =>
    api.get<TaskMetrics>(`/tasks/${id}/metrics`).then((r) => r.data),

  delete: (id: number) =>
    api.delete(`/tasks/${id}`),
}

// ── Models ────────────────────────────────────────────────────────────────────
export const modelsApi = {
  list: (projectId: number) =>
    api.get<Model3DListItem[]>(`/models/projects/${projectId}`).then((r) => r.data),

  get: (id: number) =>
    api.get<Model3D>(`/models/${id}`).then((r) => r.data),

  upload: (projectId: number, file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    return api
      .post<Model3D>(`/models/projects/${projectId}/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data)
  },

  delete: (id: number) =>
    api.delete(`/models/${id}`),
}

// ── Export ────────────────────────────────────────────────────────────────────
export const exportApi = {
  getInfo: (modelId: number, format = 'glb') =>
    api.get<ExportResponse>(`/export/${modelId}`, { params: { format } }).then((r) => r.data),

  downloadUrl: (modelId: number, format = 'glb') =>
    `/api/export/${modelId}/download?format=${format}`,
}
