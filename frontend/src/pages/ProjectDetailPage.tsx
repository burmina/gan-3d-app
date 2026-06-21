import { useCallback, useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { projectsApi, tasksApi, modelsApi, exportApi } from '../api/client'
import type { Project, Task, Model3DListItem } from '../api/types'
import { ModelViewer } from '../components/ModelViewer'
import { TaskStatus } from '../components/TaskStatus'

export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>()
  const projectId = Number(id)

  const [project, setProject] = useState<Project | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Upload
  const [uploading, setUploading] = useState(false)
  const [uploadedFile, setUploadedFile] = useState<string | null>(null)
  const [uploadedImagePath, setUploadedImagePath] = useState<string | null>(null)
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null)

  // Generation
  const [taskName, setTaskName] = useState('Generate 3D model')
  const [currentTaskId, setCurrentTaskId] = useState<number | null>(null)
  const [generating, setGenerating] = useState(false)

  // Models
  const [models, setModels] = useState<Model3DListItem[]>([])
  const [selectedModelUrl, setSelectedModelUrl] = useState<string | null>(null)
  const [selectedModelId, setSelectedModelId] = useState<number | null>(null)

  // Export
  const [exportFormat, setExportFormat] = useState('glb')

  // Console logs
  const [logs, setLogs] = useState<{ text: string; type: 'system' | 'info' | 'highlight' }[]>([])

  const addLog = useCallback((text: string, type: 'system' | 'info' | 'highlight' = 'info') => {
    setLogs((prev) => [...prev.slice(-8), { text, type }])
  }, [])

  const fetchModels = useCallback(async () => {
    try {
      const data = await modelsApi.list(projectId)
      setModels(data)
    } catch { /* ignore */ }
  }, [projectId])

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      setLoading(true)
      try {
        const [proj, modelList] = await Promise.all([
          projectsApi.get(projectId),
          modelsApi.list(projectId),
        ])
        if (!cancelled) {
          setProject(proj)
          setModels(modelList)
          addLog(`[SYSTEM] Project "${proj.name}" loaded successfully`, 'system')
        }
      } catch {
        if (!cancelled) setError('Failed to load project')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [projectId, addLog])

  const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.bmp', '.tiff'])
  const MODEL_EXTS = new Set(['.glb', '.gltf', '.obj', '.stl', '.fbx'])

  const getFileExt = (name: string) => {
    const dot = name.lastIndexOf('.')
    return dot > -1 ? name.slice(dot).toLowerCase() : ''
  }

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const ext = getFileExt(file.name)

    setUploading(true)
    setUploadedFile(file.name)
    addLog(`[UPLOAD] Preparing file: ${file.name}`, 'info')

    try {
      if (IMAGE_EXTS.has(ext)) {
        // Image upload — reference photo for generation
        const result = await projectsApi.uploadImage(projectId, file)
        setUploadedImagePath(result.file_path)
        setImagePreviewUrl(result.preview_url)
        addLog(`[UPLOAD] Reference image "${file.name}" uploaded`, 'system')
      } else if (MODEL_EXTS.has(ext)) {
        // 3D model upload
        await modelsApi.upload(projectId, file)
        setUploadedImagePath(null)
        setImagePreviewUrl(null)
        addLog(`[UPLOAD] 3D model "${file.name}" uploaded`, 'system')
        await fetchModels()
      } else {
        addLog(`[ERROR] Unsupported file format: ${ext}`, 'highlight')
      }
    } catch {
      addLog('[ERROR] Upload failed', 'highlight')
    } finally {
      setUploading(false)
    }
  }

  const handleGenerate = async () => {
    setGenerating(true)
    addLog('[PIPELINE] Initializing AI generation pipeline...', 'highlight')
    try {
      const parameters: Record<string, unknown> = {}
      if (uploadedImagePath) {
        parameters.source_image = uploadedImagePath
        addLog(`[PIPELINE] Using reference image: ${uploadedFile}`, 'info')
      }
      const task = await tasksApi.create(projectId, {
        name: taskName || 'Generate 3D model',
        parameters,
      })
      setCurrentTaskId(task.id)
      addLog(`[PIPELINE] Task #${task.id} created, status: ${task.status}`, 'system')
      addLog('[PIPELINE] Handshake established with Aether3D-Core-v2', 'system')
      addLog('[PIPELINE] Analyzing input topology...', 'info')
    } catch {
      addLog('[ERROR] Failed to create generation task', 'highlight')
      setError('Failed to create generation task')
    } finally {
      setGenerating(false)
    }
  }

  const handleTaskComplete = useCallback(async (task: Task) => {
    addLog(`[COMPLETE] Task #${task.id} finished — status: ${task.status}`, 'system')
    if (task.result_model_id) {
      try {
        const model = await modelsApi.get(task.result_model_id)
        setSelectedModelUrl(`export/${model.id}/download?format=${model.file_format}`)
        setSelectedModelId(model.id)
        addLog(`[RENDER] Model "${model.name}" loaded into viewport`, 'highlight')
      } catch { /* ignore */ }
    }
    await fetchModels()
  }, [fetchModels, addLog])

  const handleSelectModel = (model: Model3DListItem) => {
    setSelectedModelId(model.id)
    setSelectedModelUrl(`export/${model.id}/download?format=${model.file_format}`)
    addLog(`[VIEWPORT] Switched to model: ${model.name}`, 'info')
  }

  const handleExport = () => {
    if (!selectedModelId) return
    const url = exportApi.downloadUrl(selectedModelId, exportFormat)
    const a = document.createElement('a')
    a.href = url
    a.download = `model.${exportFormat}`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    addLog(`[EXPORT] Downloading model as .${exportFormat.toUpperCase()}`, 'system')
  }

  if (loading) {
    return (
      <div className="loading-state" style={{ paddingTop: 120 }}>
        <div className="spinner" style={{ margin: '0 auto 16px' }} />
        <p>Loading workspace...</p>
      </div>
    )
  }

  if (error || !project) {
    return (
      <div className="error-state" style={{ paddingTop: 120 }}>
        <p>{error || 'Project not found'}</p>
        <Link to="/projects" className="btn btn-ghost" style={{ marginTop: 16 }}>
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>arrow_back</span>
          Back to Library
        </Link>
      </div>
    )
  }

  return (
    <div className="project-detail-page">
      {/* Left Panel: Input & Config */}
      <section className="detail-left-panel">
        <div>
          <Link to="/projects" className="back-link">
            <span className="material-symbols-outlined" style={{ fontSize: 14 }}>arrow_back</span>
            Library
          </Link>
          <h2 style={{ fontSize: 20, fontWeight: 600, color: 'var(--on-surface)', marginBottom: 4 }}>
            {project.name}
          </h2>
          {project.description && (
            <p style={{ fontSize: 14, color: 'var(--on-surface-variant)' }}>{project.description}</p>
          )}
        </div>

        {/* Upload Zone */}
        <div>
          <div className="detail-section-label">1. Input Dataset</div>
          <label className="detail-upload-zone">
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp,.bmp,.tiff,.glb,.gltf,.obj,.stl,.fbx"
              onChange={handleFileSelect}
              style={{ display: 'none' }}
            />
            {imagePreviewUrl ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                <img
                  src={imagePreviewUrl}
                  alt="Reference"
                  style={{
                    maxWidth: '100%',
                    maxHeight: 160,
                    borderRadius: 'var(--radius-lg)',
                    border: '1px solid rgba(0,240,255,0.3)',
                    objectFit: 'cover',
                  }}
                />
                <span className="font-label-caps" style={{ fontSize: 10, color: 'var(--primary-container)' }}>
                  REFERENCE IMAGE
                </span>
              </div>
            ) : (
              <>
                <span className="material-symbols-outlined icon" style={{ fontSize: 36 }}>
                  {uploading ? 'hourglass_empty' : 'cloud_upload'}
                </span>
                <p style={{ fontSize: 14, color: 'var(--on-surface)', textAlign: 'center' }}>
                  {uploading
                    ? 'Uploading...'
                    : uploadedFile
                      ? uploadedFile
                      : 'Drop a photo or 3D file'
                  }
                </p>
              </>
            )}
            <span className="font-label-caps" style={{ fontSize: 10, color: 'var(--on-surface-variant)' }}>
              PHOTOS: .jpg .png .webp · 3D: .glb .obj .fbx .stl
            </span>
          </label>
        </div>

        {/* Configuration */}
        <div>
          <div className="detail-section-label">2. Configuration</div>

          <div className="form-group">
            <label>Task Name</label>
            <input
              type="text"
              value={taskName}
              onChange={(e) => setTaskName(e.target.value)}
              placeholder="Generation task name"
            />
          </div>

          <div className="form-group">
            <label>Generation Engine</label>
            <div style={{ position: 'relative' }}>
              <select style={{
                width: '100%',
                background: 'var(--surface-container-highest)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 'var(--radius-lg)',
                padding: '10px 16px',
                color: 'var(--on-surface)',
                fontSize: 14,
                appearance: 'none',
                outline: 'none'
              }}>
                <option>GAN-v2 (Hyper-Realism)</option>
                <option>Voxel-Net (Structural)</option>
                <option>NeRF-Studio (Radiance Fields)</option>
                <option>Diffusion-3D (Artistic)</option>
              </select>
              <span className="material-symbols-outlined" style={{
                position: 'absolute',
                right: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--on-surface-variant)',
                pointerEvents: 'none',
                fontSize: 20
              }}>expand_more</span>
            </div>
          </div>

          <div className="detail-config-slider">
            <div className="label-row">
              <label>Target Resolution</label>
              <span className="value font-code-md">1024 px</span>
            </div>
            <input type="range" min={256} max={2048} defaultValue={1024} />
          </div>

          <div className="detail-config-slider">
            <div className="label-row">
              <label>Latent Density</label>
              <span className="value font-code-md">0.82</span>
            </div>
            <input type="range" min={0} max={100} defaultValue={82} />
          </div>

          <div className="detail-config-slider">
            <div className="label-row">
              <label>Detail Sharpness</label>
              <span className="value font-code-md">0.45</span>
            </div>
            <input type="range" min={0} max={100} defaultValue={45} />
          </div>
        </div>

        {/* Generate Button */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: 'var(--sp-lg)' }}>
          <button
            onClick={handleGenerate}
            disabled={generating}
            className="btn btn-primary btn-block btn-lg glow-cyan"
            style={{ gap: 8 }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 20 }}>bolt</span>
            {generating ? 'Starting Pipeline...' : 'Initialize AI Pipeline'}
          </button>
        </div>

        {/* Task Status */}
        {currentTaskId && (
          <TaskStatus taskId={currentTaskId} onComplete={handleTaskComplete} />
        )}
      </section>

      {/* Center: 3D Viewport + Console */}
      <section className="detail-center">
        <div className="detail-viewport">
          {/* Scanline effect when generating */}
          {currentTaskId && <div className="scanline-effect" />}

          {/* Viewport controls overlay */}
          <div style={{
            position: 'absolute',
            top: 16,
            right: 16,
            zIndex: 20,
            display: 'flex',
            flexDirection: 'column',
            gap: 8
          }}>
            <button className="glass-panel" style={{
              width: 40,
              height: 40,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid var(--glass-border)',
              borderRadius: 'var(--radius-lg)',
              background: 'var(--glass-bg)',
              color: 'var(--on-surface-variant)',
              cursor: 'pointer'
            }}>
              <span className="material-symbols-outlined">videocam</span>
            </button>
            <button className="glass-panel" style={{
              width: 40,
              height: 40,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid var(--glass-border)',
              borderRadius: 'var(--radius-lg)',
              background: 'var(--glass-bg)',
              color: 'var(--on-surface-variant)',
              cursor: 'pointer'
            }}>
              <span className="material-symbols-outlined">grid_on</span>
            </button>
            <button className="glass-panel" style={{
              width: 40,
              height: 40,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid var(--glass-border)',
              borderRadius: 'var(--radius-lg)',
              background: 'var(--glass-bg)',
              color: 'var(--on-surface-variant)',
              cursor: 'pointer'
            }}>
              <span className="material-symbols-outlined">layers</span>
            </button>
          </div>

          <ModelViewer modelUrl={selectedModelUrl ?? '/models/textured_mesh.glb'} />
        </div>

        {/* Console Log */}
        <div className="detail-console">
          <div className="detail-console-header">
            <span className="material-symbols-outlined" style={{ fontSize: 14 }}>terminal</span>
            <span>Process Log: aether3d_core</span>
          </div>
          {logs.map((log, i) => (
            <p key={i} className={
              log.type === 'system' ? 'log-system' :
              log.type === 'highlight' ? 'log-highlight' : 'log-info'
            }>
              &gt;&gt; {log.text}
            </p>
          ))}
          {logs.length === 0 && (
            <p className="log-info" style={{ opacity: 0.4 }}>&gt;&gt; Waiting for pipeline initialization...</p>
          )}
        </div>

        {/* Export Bar */}
        {selectedModelId && (
          <div className="export-bar">
            <div className="export-bar-info">
              <span className="material-symbols-outlined" style={{ fontSize: 16, color: 'var(--on-surface-variant)' }}>layers</span>
              <span>FORMAT:</span>
              <select
                value={exportFormat}
                onChange={(e) => setExportFormat(e.target.value)}
              >
                <option value="glb">GLB</option>
                <option value="obj">OBJ</option>
                <option value="stl">STL</option>
                <option value="fbx">FBX</option>
              </select>
            </div>
            <button onClick={handleExport} className="btn btn-primary btn-round">
              <span className="material-symbols-outlined" style={{ fontSize: 18 }}>download</span>
              Export Project
            </button>
          </div>
        )}
      </section>

      {/* Right Panel: Models */}
      <aside className="detail-right-panel">
        <div className="right-panel-section" style={{ flex: 1 }}>
          <h3>
            Generated Models
            <span style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 10,
              color: 'var(--on-surface-variant)',
              opacity: 0.6
            }}>
              {models.length}
            </span>
          </h3>

          {models.length === 0 ? (
            <p className="muted-text">No models yet. Upload a file and generate.</p>
          ) : (
            <div className="models-list">
              {models.map((m) => (
                <button
                  key={m.id}
                  onClick={() => handleSelectModel(m)}
                  className={`model-list-item ${selectedModelId === m.id ? 'active' : ''}`}
                >
                  <div className="model-list-icon">
                    <span className="material-symbols-outlined" style={{ fontSize: 18 }}>deployed_code</span>
                  </div>
                  <div className="model-list-info">
                    <span className="model-list-name">{m.name}</span>
                    <span className="model-list-meta">
                      {m.file_format.toUpperCase()} · {m.file_size ? `${(m.file_size / 1024 / 1024).toFixed(1)} MB` : '—'}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Realtime engine status */}
        <div style={{
          padding: 'var(--sp-md)',
          borderTop: '1px solid rgba(255,255,255,0.1)',
          background: 'var(--surface-container-low)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span className="font-label-caps" style={{ color: 'var(--on-surface-variant)', fontSize: 11 }}>
              Realtime Engine
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-xs)' }}>
              <div style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: 'var(--secondary-fixed-dim)',
                animation: 'pulse 2s ease-in-out infinite',
                boxShadow: '0 0 8px #00e639'
              }} />
              <span className="font-code-md" style={{ fontSize: 12, color: 'var(--secondary-fixed-dim)' }}>
                Online
              </span>
            </div>
          </div>
        </div>
      </aside>
    </div>
  )
}
