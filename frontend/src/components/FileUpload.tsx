import { useRef, useState } from 'react'

interface FileUploadProps {
  onUpload: (file: File) => Promise<void>
  disabled?: boolean
}

export function FileUpload({ onUpload, disabled }: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [fileName, setFileName] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setFileName(file.name)
      setSuccess(false)
    }
  }

  const handleUpload = async () => {
    const file = inputRef.current?.files?.[0]
    if (!file) return

    setUploading(true)
    try {
      await onUpload(file)
      setSuccess(true)
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="file-upload">
      <div className="file-upload-zone" onClick={() => inputRef.current?.click()}>
        <input
          ref={inputRef}
          type="file"
          accept=".glb,.gltf,.obj,.stl,.fbx"
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />
        <div className="file-upload-icon">↑</div>
        {fileName ? (
          <p className="file-upload-name">{fileName}</p>
        ) : (
          <p className="file-upload-label">Click to select a 3D file</p>
        )}
        <span className="file-upload-hint">.glb, .gltf, .obj, .stl, .fbx</span>
      </div>

      {fileName && (
        <button
          onClick={handleUpload}
          disabled={uploading || disabled}
          className="btn btn-primary btn-block"
        >
          {uploading ? 'Uploading...' : success ? '✓ Uploaded' : 'Upload File'}
        </button>
      )}

      {success && (
        <div className="file-upload-success">
          File uploaded successfully! You can now generate a model.
        </div>
      )}
    </div>
  )
}
