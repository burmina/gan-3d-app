import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { projectsApi } from '../api/client'
import type { ProjectListItem, ProjectCreate } from '../api/types'

export function ProjectsPage() {
  const [projects, setProjects] = useState<ProjectListItem[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [newName, setNewName] = useState('')
  const [newDesc, setNewDesc] = useState('')
  const [creating, setCreating] = useState(false)
  const [search, setSearch] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      setLoading(true)
      try {
        const data = await projectsApi.list()
        if (!cancelled) setProjects(data)
      } catch { /* ignore */ } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setCreating(true)
    try {
      const payload: ProjectCreate = { name: newName }
      if (newDesc.trim()) payload.description = newDesc.trim()
      const project = await projectsApi.create(payload)
      setShowCreate(false)
      navigate(`/projects/${project.id}`)
    } catch { /* ignore */ } finally {
      setCreating(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this project?')) return
    try {
      await projectsApi.delete(id)
      setProjects((prev) => prev.filter((p) => p.id !== id))
    } catch { /* ignore */ }
  }

  const filtered = projects.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="library-page">
      {/* Header */}
      <div className="library-header">
        <h1>Library &amp; History</h1>
        <p>Manage your generated 3D assets and workspace history.</p>
      </div>

      {/* Controls */}
      <div className="library-controls">
        <div className="library-search">
          <span className="material-symbols-outlined" style={{ fontSize: 20, color: 'var(--on-surface-variant)' }}>search</span>
          <input
            type="text"
            placeholder="Search projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="library-actions">
          <button
            onClick={() => setShowCreate(true)}
            className="btn btn-primary"
          >
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>add</span>
            New Project
          </button>
        </div>
      </div>

      {/* Create Modal */}
      {showCreate && (
        <div className="create-project-modal">
          <form onSubmit={handleCreate} className="create-project-form">
            <h3>Create New Project</h3>
            <div className="form-group">
              <label htmlFor="proj-name">Project Name</label>
              <input
                id="proj-name"
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="My 3D Project"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="proj-desc">Description (optional)</label>
              <textarea
                id="proj-desc"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Brief description..."
                rows={3}
              />
            </div>
            <div className="form-actions">
              <button type="submit" disabled={creating} className="btn btn-primary">
                {creating ? 'Creating...' : 'Create'}
              </button>
              <button type="button" onClick={() => setShowCreate(false)} className="btn btn-ghost">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Grid */}
      {loading ? (
        <div className="loading-state">
          <div className="spinner" style={{ margin: '0 auto 16px' }} />
          <p>Loading projects...</p>
        </div>
      ) : (
        <div className="models-grid">
          {filtered.map((project) => (
            <div key={project.id} className="model-card">
              <Link
                to={`/projects/${project.id}`}
                style={{ textDecoration: 'none', display: 'flex', flexDirection: 'column', flex: 1 }}
              >
                <div className="model-card-preview" style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'var(--surface-container-high)'
                }}>
                  <span className="material-symbols-outlined" style={{
                    fontSize: 56,
                    color: 'var(--primary-container)',
                    opacity: 0.4
                  }}>deployed_code</span>
                  <div className="model-card-status done">
                    <div className="dot" />
                    PROJECT
                  </div>
                </div>
                <div className="model-card-body">
                  <div className="model-card-title">{project.name}</div>
                  <div className="model-card-meta">
                    <span>PROJECT</span>
                    <span style={{ width: 4, height: 4, borderRadius: '50%', background: 'rgba(255,255,255,0.2)' }} />
                    <span>{new Date(project.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                  </div>
                  <div className="model-card-footer">
                    <div className="model-card-tags">
                      <div className="model-card-tag" style={{ background: 'rgba(0,240,255,0.2)', color: 'var(--primary-container)' }}>3D</div>
                    </div>
                    <span className="model-card-polys">Aether3D</span>
                  </div>
                </div>
              </Link>
              <div style={{ padding: '0 16px 12px', display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  onClick={(e) => { e.preventDefault(); handleDelete(project.id) }}
                  className="btn btn-danger btn-sm"
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 14 }}>delete</span>
                </button>
              </div>
            </div>
          ))}

          {/* Add New Card */}
          <button className="model-card-add" onClick={() => setShowCreate(true)}>
            <div className="model-card-add-icon">
              <span className="material-symbols-outlined" style={{ fontSize: 32 }}>add</span>
            </div>
            <span className="font-label-caps" style={{ fontWeight: 700 }}>NEW PROJECT</span>
          </button>
        </div>
      )}

      {filtered.length === 0 && !loading && (
        <div className="empty-state">
          <div className="empty-icon">
            <span className="material-symbols-outlined" style={{ fontSize: 56 }}>search_off</span>
          </div>
          <h3>No projects found</h3>
          <p className="muted-text">Try adjusting your search or create a new project</p>
        </div>
      )}
    </div>
  )
}
