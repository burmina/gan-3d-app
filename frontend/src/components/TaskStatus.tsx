import { useEffect, useState } from 'react'
import { tasksApi } from '../api/client'
import type { Task, TaskStatus } from '../api/types'

interface TaskStatusProps {
  taskId: number | null
  onComplete?: (task: Task) => void
}

const STATUS_LABELS: Record<TaskStatus, string> = {
  pending: 'Pending',
  processing: 'Processing...',
  completed: 'Completed',
  failed: 'Failed',
}

const STATUS_COLORS: Record<TaskStatus, string> = {
  pending: '#f59e0b',
  processing: '#3b82f6',
  completed: '#10b981',
  failed: '#ef4444',
}

export function TaskStatus({ taskId, onComplete }: TaskStatusProps) {
  const [task, setTask] = useState<Task | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!taskId) return

    let active = true
    let interval: ReturnType<typeof setInterval> | null = null

    const fetchStatus = async () => {
      try {
        const data = await tasksApi.get(taskId)
        if (!active) return
        setTask(data)
        setError(null)

        if (data.status === 'completed' || data.status === 'failed') {
          if (interval) clearInterval(interval)
          if (data.status === 'completed' && onComplete) {
            onComplete(data)
          }
        }
      } catch {
        if (active) setError('Failed to fetch task status')
      }
    }

    fetchStatus()
    interval = setInterval(fetchStatus, 3000)

    return () => {
      active = false
      if (interval) clearInterval(interval)
    }
  }, [taskId, onComplete])

  if (!taskId) return null

  return (
    <div className="task-status-panel">
      <h4>Task Status</h4>
      {error ? (
        <div className="task-error">{error}</div>
      ) : task ? (
        <div className="task-status-body">
          <div className="task-status-row">
            <span className="task-label">Name</span>
            <span>{task.name}</span>
          </div>
          <div className="task-status-row">
            <span className="task-label">Status</span>
            <span
              className="task-status-badge"
              style={{ background: STATUS_COLORS[task.status] }}
            >
              {STATUS_LABELS[task.status]}
            </span>
          </div>

          {(task.status === 'processing' || task.status === 'pending') && (
            <div className="task-progress">
              <div className="task-progress-bar">
                <div
                  className="task-progress-fill"
                  style={{
                    width: task.status === 'processing' ? '60%' : '20%',
                    background: STATUS_COLORS[task.status],
                  }}
                />
              </div>
              <span className="task-progress-text">
                {task.status === 'processing' ? 'Generating model...' : 'Waiting to start...'}
              </span>
            </div>
          )}

          {task.status === 'completed' && (
            <div className="task-metrics">
              {task.processing_time != null && (
                <div className="task-metric">
                  <span className="metric-label">Time</span>
                  <span className="metric-value">{task.processing_time.toFixed(2)}s</span>
                </div>
              )}
              {task.chamfer_distance != null && (
                <div className="task-metric">
                  <span className="metric-label">Chamfer</span>
                  <span className="metric-value">{task.chamfer_distance.toFixed(4)}</span>
                </div>
              )}
              {task.f_score != null && (
                <div className="task-metric">
                  <span className="metric-label">F-Score</span>
                  <span className="metric-value">{(task.f_score * 100).toFixed(1)}%</span>
                </div>
              )}
            </div>
          )}

          {task.status === 'failed' && (
            <div className="task-failed-msg">
              Generation failed. Please try again with different parameters.
            </div>
          )}
        </div>
      ) : (
        <div className="task-loading">Loading status...</div>
      )}
    </div>
  )
}
