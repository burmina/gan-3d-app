// ── Auth ──────────────────────────────────────────────────────────────────────
export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  email: string
  username: string
  password: string
}

export interface TokenResponse {
  access_token: string
  token_type: string
}

export interface User {
  id: number
  email: string
  username: string
  is_active: boolean
  created_at: string
}

// ── Projects ──────────────────────────────────────────────────────────────────
export interface ProjectCreate {
  name: string
  description?: string
}

export interface Project {
  id: number
  name: string
  description: string | null
  owner_id: number
  created_at: string
  updated_at: string | null
}

export interface ProjectListItem {
  id: number
  name: string
  owner_id: number
  created_at: string
}

// ── Tasks ─────────────────────────────────────────────────────────────────────
export type TaskStatus = 'pending' | 'processing' | 'completed' | 'failed'

export interface TaskCreate {
  name: string
  description?: string
  parameters?: Record<string, unknown>
}

export interface Task {
  id: number
  name: string
  description: string | null
  status: TaskStatus
  project_id: number
  user_id: number
  parameters: string | null
  celery_task_id: string | null
  result_model_id: number | null
  processing_time: number | null
  chamfer_distance: number | null
  f_score: number | null
  created_at: string
  updated_at: string | null
}

export interface TaskListItem {
  id: number
  name: string
  status: TaskStatus
  project_id: number
  created_at: string
}

export interface TaskMetrics {
  processing_time: number | null
  chamfer_distance: number | null
  f_score: number | null
}

// ── Models ────────────────────────────────────────────────────────────────────
export interface Model3D {
  id: number
  project_id: number
  task_id: number | null
  name: string
  file_path: string
  preview_path: string | null
  texture_path: string | null
  file_format: string
  file_size: number | null
  processing_time: number | null
  chamfer_distance: number | null
  f_score: number | null
  created_at: string
}

export interface Model3DListItem {
  id: number
  project_id: number
  name: string
  file_format: string
  file_size: number | null
  created_at: string
}

// ── Export ────────────────────────────────────────────────────────────────────
export interface ExportResponse {
  download_url: string
  file_format: string
  file_size: number | null
}
