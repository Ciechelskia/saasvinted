'use client'
import { useState, useCallback } from 'react'

interface PhotoUploadProps {
  onAnalysisComplete: (analysis: any, storageUrl: string) => void
}

export default function PhotoUpload({ onAnalysisComplete }: PhotoUploadProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [preview, setPreview] = useState<string | null>(null)
  const [progress, setProgress] = useState(0)
  const [dragOver, setDragOver] = useState(false)

  const handleFile = useCallback(async (file: File) => {
    setError('')
    setPreview(URL.createObjectURL(file))
    setLoading(true)
    setProgress(30)

    const formData = new FormData()
    formData.append('photo', file)

    try {
      setProgress(60)
      const res = await fetch('/api/analyze-photo', { method: 'POST', body: formData })
      setProgress(90)
      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Analyse échouée')
        setLoading(false)
        return
      }

      setProgress(100)
      onAnalysisComplete(data.analysis, data.storage_url)
    } catch {
      setError('Une erreur est survenue. Réessaie.')
      setLoading(false)
    }
  }, [onAnalysisComplete])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }, [handleFile])

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
  }

  return (
    <div className="w-full" style={{ fontFamily: 'Mulish, sans-serif' }}>
      {!preview ? (
        <label
          className="flex flex-col items-center justify-center w-full h-64 rounded-xl cursor-pointer transition-all"
          style={{
            border: `2px dashed ${dragOver ? '#4852e8' : '#d1d5db'}`,
            backgroundColor: dragOver ? '#ebedff' : '#fafafa',
          }}
          onDrop={handleDrop}
          onDragOver={e => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
        >
          <div className="text-center p-6">
            <div
              className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-3"
              style={{ backgroundColor: '#ebedff' }}
            >
              <svg className="w-6 h-6" style={{ color: '#4852e8' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <p className="text-sm font-bold text-gray-700">Glisse ta photo ici</p>
            <p className="text-xs text-gray-400 mt-1">ou clique pour sélectionner</p>
            <p
              className="text-xs font-bold mt-3 px-3 py-1.5 rounded-full inline-block"
              style={{ backgroundColor: '#ebedff', color: '#4852e8' }}
            >
              JPG, PNG, WebP · Max 10MB
            </p>
          </div>
          <input type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" className="hidden" onChange={handleInput} />
        </label>
      ) : (
        <div className="relative w-full h-64 rounded-xl overflow-hidden bg-gray-100">
          <img src={preview} alt="Preview" className="w-full h-full object-cover" />
          {loading && (
            <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center px-8">
              <p className="text-white text-sm font-bold mb-4 text-center">Analyse de ton article en cours...</p>
              <div className="w-full h-1.5 bg-white/20 rounded-full overflow-hidden mb-2">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${progress}%`, backgroundColor: '#4852e8' }}
                />
              </div>
              <p className="text-white/60 text-xs">{progress}%</p>
            </div>
          )}
          {!loading && (
            <button
              onClick={() => { setPreview(null); setError('') }}
              className="absolute top-2 right-2 w-8 h-8 bg-black/50 text-white rounded-full flex items-center justify-center text-sm hover:bg-black/70 transition-all"
            >
              ✕
            </button>
          )}
        </div>
      )}
      {error && (
        <div className="mt-3 p-3 rounded-xl" style={{ backgroundColor: '#fef2f2', border: '1px solid #fca5a5' }}>
          <p className="text-red-600 text-sm font-semibold">{error}</p>
          <button
            onClick={() => { setPreview(null); setError('') }}
            className="text-red-500 text-xs underline mt-1 font-bold"
          >
            Réessayer avec une autre photo
          </button>
        </div>
      )}
    </div>
  )
}
