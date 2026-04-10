'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import PhotoUpload from '@/components/PhotoUpload'
import ArticleForm from '@/components/ArticleForm'

type Step = 'upload' | 'form' | 'generating'

const STEPS = [
  { label: 'Photo', index: 0 },
  { label: 'Infos', index: 1 },
  { label: 'Annonce', index: 2 },
]

export default function NewArticlePage() {
  const [step, setStep] = useState<Step>('upload')
  const [analysis, setAnalysis] = useState<any>(null)
  const [storageUrl, setStorageUrl] = useState<string>('')
  const [generating, setGenerating] = useState(false)
  const router = useRouter()

  function handleAnalysis(data: any, url: string) {
    setAnalysis(data)
    setStorageUrl(url)
    setStep('form')
  }

  async function handleFormSubmit(formData: any) {
    setGenerating(true)
    setStep('generating')
    const res = await fetch('/api/generate-listing', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...formData,
        storage_url: storageUrl,
        matiere: analysis?.matiere || null,
        coupe: analysis?.coupe || null,
        style_article: analysis?.style || null,
        details: analysis?.details || null,
      })
    })
    const data = await res.json()
    if (data.listing_id) {
      router.push(`/articles/${data.listing_id}`)
    }
    setGenerating(false)
  }

  const stepIndex = step === 'upload' ? 0 : step === 'form' ? 1 : 2

  return (
    <div className="min-h-screen py-8 px-4" style={{ background: '#f4f4f4', fontFamily: 'Mulish, sans-serif' }}>
      <div className="max-w-lg mx-auto">

        {/* Header + stepper */}
        <div className="mb-6">
          <h1 className="text-2xl font-extrabold text-gray-900 mb-4">Nouvel article</h1>
          <div className="flex items-center gap-0">
            {STEPS.map((s, i) => (
              <div key={i} className="flex items-center">
                <div className="flex items-center gap-2">
                  <div
                    className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-extrabold transition-all"
                    style={{
                      backgroundColor: i <= stepIndex ? '#4852e8' : '#e5e7eb',
                      color: i <= stepIndex ? 'white' : '#9ca3af',
                    }}
                  >
                    {i + 1}
                  </div>
                  <span
                    className="text-sm font-bold"
                    style={{
                      color: i === stepIndex ? '#252525' : '#9ca3af',
                    }}
                  >
                    {s.label}
                  </span>
                </div>
                {i < STEPS.length - 1 && (
                  <div
                    className="w-8 h-px mx-3"
                    style={{ backgroundColor: i < stepIndex ? '#4852e8' : '#e5e7eb' }}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Content card */}
        <div className="bg-white rounded-2xl p-6" style={{ border: '1px solid #e5e7eb', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
          {step === 'upload' && (
            <div>
              <h2 className="font-extrabold text-gray-900 mb-1">Upload ta photo</h2>
              <p className="text-gray-400 text-sm mb-4">L'IA analyse ton article automatiquement</p>
              <PhotoUpload onAnalysisComplete={handleAnalysis} />
            </div>
          )}

          {(step === 'form' || step === 'generating') && analysis && (
            <div>
              <h2 className="font-extrabold text-gray-900 mb-1">Vérifie les infos</h2>
              <p className="text-gray-400 text-sm mb-4">Corrige si nécessaire, puis génère tes annonces</p>
              <ArticleForm
                initialData={analysis}
                onSubmit={handleFormSubmit}
                loading={generating}
              />
            </div>
          )}

          {step === 'generating' && (
            <div className="mt-4 text-center py-4">
              <div className="flex items-center justify-center gap-2 text-sm font-semibold" style={{ color: '#4852e8' }}>
                <div className="w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin" />
                Génération pour Vinted, Leboncoin, eBay et Facebook...
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
