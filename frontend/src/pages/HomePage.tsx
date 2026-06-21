import { Link } from 'react-router-dom'
import { useAuthStore } from '../stores/auth'

export function HomePage() {
  const { isAuthenticated } = useAuthStore()

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <div className="hero-badge">
            <span className="material-symbols-outlined" style={{ fontSize: 14 }}>bolt</span>
            <span>Version 2.4.0 Stable</span>
          </div>

          <h1 className="hero-title">
            <span className="accent">Aether3D:</span> Generative AI<br />for 3D Assets
          </h1>

          <p className="hero-subtitle">
            Transform your creative workflow with our high-performance 3D Generative AI environment.
            Let computational power drive your artistic vision.
          </p>

          <div className="hero-actions">
            {isAuthenticated ? (
              <Link to="/projects" className="btn btn-primary btn-lg">
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>rocket_launch</span>
                Open Projects
              </Link>
            ) : (
              <>
                <Link to="/register" className="btn btn-primary btn-lg">
                  <span className="material-symbols-outlined" style={{ fontSize: 18 }}>bolt</span>
                  Start Generating
                </Link>
                <Link to="/login" className="btn btn-ghost btn-lg">Sign In</Link>
              </>
            )}
          </div>

          <div className="hero-stats">
            <div>
              <div className="hero-stat-value">2.4s</div>
              <div className="hero-stat-label">AVG GENERATION</div>
            </div>
            <div>
              <div className="hero-stat-value">4K</div>
              <div className="hero-stat-label">TEX RESOLUTION</div>
            </div>
            <div>
              <div className="hero-stat-value">V-GAN</div>
              <div className="hero-stat-label">ENGINE CORE</div>
            </div>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-3d-panel glass-panel">
            <div className="hero-viewport-badge">
              <div className="dot" />
              <span>INTERACTIVE VIEWPORT</span>
            </div>
            {/* Three.js canvas would go here — placeholder visual */}
            <div style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'radial-gradient(circle at 50% 50%, rgba(0,240,255,0.08) 0%, transparent 70%)'
            }}>
              <span className="material-symbols-outlined glow-cyan" style={{
                fontSize: 120,
                color: 'var(--primary-container)',
                opacity: 0.6
              }}>deployed_code</span>
            </div>
          </div>
        </div>
      </section>

      {/* Workflow Section */}
      <section className="workflow-section">
        <h2>Seamless Workflow Integration</h2>
        <div className="workflow-divider" />

        <div className="workflow-grid">
          {/* Step 1 */}
          <div className="workflow-card">
            <div className="workflow-card-icon">
              <span className="material-symbols-outlined">input</span>
            </div>
            <h3>1. Input Data</h3>
            <p>
              Upload reference images, mesh clouds, or provide descriptive prompts.
              Our AI interprets multifaceted data streams to understand your structural requirements.
            </p>
            <ul className="workflow-card-features">
              <li>
                <span className="material-symbols-outlined" style={{ fontSize: 14 }}>check</span>
                Multi-format support (OBJ, FBX, GLTF)
              </li>
              <li>
                <span className="material-symbols-outlined" style={{ fontSize: 14 }}>check</span>
                Semantic prompt engine
              </li>
            </ul>
          </div>

          {/* Step 2 - Large */}
          <div className="workflow-card workflow-card-lg">
            <div style={{ display: 'flex', gap: 'var(--sp-lg)', height: '100%' }}>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 'var(--sp-md)' }}>
                <div className="workflow-card-icon" style={{ background: 'rgba(0,240,255,0.2)' }}>
                  <span className="material-symbols-outlined">neurology</span>
                </div>
                <h3 style={{ fontSize: 32, fontWeight: 600, letterSpacing: '-0.02em' }}>
                  2. AI Generation (GAN)
                </h3>
                <p>
                  Our proprietary Generative Adversarial Network (V-GAN) synthesizes high-fidelity
                  3D geometry and PBR materials in real-time.
                </p>
                <div className="workflow-tags">
                  <span className="workflow-tag">LATENT DIFFUSION</span>
                  <span className="workflow-tag">MESH REFINEMENT</span>
                </div>
              </div>
              <div style={{
                flex: 1,
                background: 'var(--surface-container-lowest)',
                borderRadius: 'var(--radius-lg)',
                position: 'relative',
                overflow: 'hidden',
                minHeight: 200,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <span className="material-symbols-outlined" style={{
                  fontSize: 80,
                  color: 'var(--primary-container)',
                  opacity: 0.3
                }}>model_training</span>
                <div style={{
                  position: 'absolute',
                  bottom: 16,
                  left: 16,
                  right: 16,
                  height: 4,
                  background: 'var(--surface-container)',
                  borderRadius: 2,
                  overflow: 'hidden'
                }}>
                  <div style={{
                    height: '100%',
                    width: '65%',
                    background: 'var(--primary-container)',
                    filter: 'var(--glow-cyan)',
                    animation: 'pulse 2s ease-in-out infinite'
                  }} />
                </div>
              </div>
            </div>
          </div>

          {/* Step 3 - Full width */}
          <div className="workflow-card workflow-full">
            <div style={{ maxWidth: 480, display: 'flex', flexDirection: 'column', gap: 'var(--sp-md)' }}>
              <div className="workflow-card-icon">
                <span className="material-symbols-outlined">file_export</span>
              </div>
              <h3>3. Edit &amp; Export</h3>
              <p>
                Fine-tune topology, adjust material nodes, and export production-ready assets
                directly to your pipeline. One-click integration with major DCC tools.
              </p>
            </div>
            <div className="workflow-export-icons">
              <div className="workflow-export-icon">
                <span className="material-symbols-outlined" style={{ fontSize: 24 }}>view_in_ar</span>
                <span>UNREAL</span>
              </div>
              <div className="workflow-export-icon">
                <span className="material-symbols-outlined" style={{ fontSize: 24 }}>edit</span>
                <span>UNITY</span>
              </div>
              <div className="workflow-export-icon">
                <span className="material-symbols-outlined" style={{ fontSize: 24 }}>interests</span>
                <span>BLENDER</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="cta-card">
          <h2>Ready to redefine 3D creation?</h2>
          <p>
            Join thousands of artists and developers using Aether3D to accelerate
            their pipelines and unlock new creative frontiers.
          </p>
          <div style={{ position: 'relative', zIndex: 1 }}>
            <Link to="/register" className="btn btn-primary btn-lg btn-round">
              Get Started for Free
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="aether-footer">
        <div className="aether-footer-inner">
          <div className="aether-footer-brand">
            <span className="aether-brand" style={{ fontSize: 20 }}>Aether3D</span>
            <p>
              The next generation of asset creation powered by advanced
              Generative Adversarial Networks.
            </p>
          </div>
          <div className="aether-footer-links">
            <div>
              <h4>Product</h4>
              <a href="#">Features</a>
              <a href="#">Pricing</a>
              <a href="#">V-GAN Core</a>
            </div>
            <div>
              <h4>Resources</h4>
              <a href="#">Docs</a>
              <a href="#">API Reference</a>
              <a href="#">Community</a>
            </div>
            <div>
              <h4>Company</h4>
              <a href="#">About</a>
              <a href="#">Careers</a>
              <a href="#">Privacy</a>
            </div>
          </div>
        </div>
        <div className="aether-footer-bottom">
          <span>© 2024 Aether3D Technologies Inc. All rights reserved.</span>
          <div style={{ display: 'flex', gap: 'var(--sp-md)' }}>
            <span className="material-symbols-outlined" style={{ opacity: 0.4, cursor: 'pointer' }}>public</span>
            <span className="material-symbols-outlined" style={{ opacity: 0.4, cursor: 'pointer' }}>chat</span>
            <span className="material-symbols-outlined" style={{ opacity: 0.4, cursor: 'pointer' }}>code</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
