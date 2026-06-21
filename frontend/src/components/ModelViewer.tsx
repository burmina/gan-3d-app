import { Suspense, useState, useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, useGLTF, Environment, Grid } from '@react-three/drei'
import api from '../api/client'

interface ModelProps {
  url: string
}

function Model({ url }: ModelProps) {
  const { scene } = useGLTF(url)
  return <primitive object={scene} scale={1.5} position={[0, 0, 0]} />
}

/**
 * Fetches the model file via axios (which includes the JWT auth header),
 * creates a blob URL, then renders the GLTF from that blob URL.
 */
function AuthenticatedModel({ url }: ModelProps) {
  const [blobUrl, setBlobUrl] = useState<string | null>(null)

  useEffect(() => {
    let objectUrl: string | undefined

    api.get(url, { responseType: 'blob' })
      .then((response) => {
        objectUrl = URL.createObjectURL(response.data)
        setBlobUrl(objectUrl)
      })
      .catch(() => {
        setBlobUrl(null)
      })

    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [url])

  if (!blobUrl) return null

  return <Model url={blobUrl} />
}

function isApiModelUrl(url: string) {
  return url.startsWith('/api/') || url.startsWith('api/') || url.startsWith('export/') || url.startsWith('/export/')
}

interface ModelViewerProps {
  modelUrl?: string | null
}

export function ModelViewer({ modelUrl }: ModelViewerProps) {
  if (!modelUrl) {
    return (
      <div className="viewer-empty">
        <div style={{
          width: 80,
          height: 80,
          borderRadius: '50%',
          background: 'var(--surface-container-highest)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 12
        }}>
          <span className="material-symbols-outlined" style={{ fontSize: 40, color: 'var(--primary-container)', opacity: 0.4 }}>
            deployed_code
          </span>
        </div>
        <p style={{ fontSize: 16, fontWeight: 600, color: 'var(--on-surface)' }}>No model loaded</p>
        <span style={{ fontSize: 13, color: 'var(--on-surface-variant)' }}>
          Upload a file and generate a model to see it here
        </span>
      </div>
    )
  }

  return (
    <div className="model-viewer">
      <Canvas
        camera={{ position: [3, 2, 5], fov: 50 }}
        shadows
      >
        <ambientLight intensity={0.4} />
        <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
        <pointLight position={[-5, 5, -5]} intensity={0.5} />

        <Suspense fallback={null}>
          {isApiModelUrl(modelUrl) ? (
            <AuthenticatedModel url={modelUrl.replace(/^\/api\//, '')} />
          ) : (
            <Model url={modelUrl} />
          )}
          <Environment preset="city" />
        </Suspense>

        <Grid
          args={[10, 10]}
          cellSize={0.5}
          cellThickness={0.5}
          cellColor="#6f6f6f"
          sectionSize={2}
          sectionThickness={1}
          sectionColor="#9d4b4b"
          fadeDistance={25}
          fadeStrength={1}
          followCamera={false}
          infiniteGrid
        />

        <OrbitControls
          enableDamping
          dampingFactor={0.1}
          minDistance={1}
          maxDistance={20}
        />
      </Canvas>
    </div>
  )
}
