'use client'
import { useState } from 'react'

const CONDITIONS = [
  { value: 'neuf_avec_etiquette', label: 'Neuf avec étiquette' },
  { value: 'neuf_sans_etiquette', label: 'Neuf sans étiquette' },
  { value: 'tres_bon_etat', label: 'Très bon état' },
  { value: 'bon_etat', label: 'Bon état' },
  { value: 'satisfaisant', label: 'Satisfaisant' },
]

const CATEGORIES = [
  'Sneakers', 'Baskets', 'Bottes', 'Sandales', 'Escarpins',
  'T-shirt', 'Chemise', 'Pull', 'Sweat', 'Veste', 'Manteau', 'Doudoune', 'Bomber', 'Blazer',
  'Jean', 'Pantalon', 'Short', 'Robe', 'Jupe', 'Combinaison', 'Legging',
  'Sac à main', 'Sac à dos', 'Tote bag', 'Ceinture', 'Écharpe', 'Casquette', 'Bijoux',
  'Accessoire', 'Autre',
]

const inputStyle = {
  width: '100%',
  padding: '10px 12px',
  border: '1.5px solid #e5e7eb',
  borderRadius: '8px',
  fontSize: '14px',
  fontFamily: 'Mulish, sans-serif',
  outline: 'none',
  transition: 'border-color 0.15s',
}

interface ArticleFormProps {
  initialData: {
    marque?: string
    categorie?: string
    couleur?: string
    etat_estime?: string
    confiance?: string
    avertissement?: string
  }
  onSubmit: (data: any) => void
  loading?: boolean
}

export default function ArticleForm({ initialData, onSubmit, loading }: ArticleFormProps) {
  const [form, setForm] = useState({
    marque: initialData.marque || '',
    categorie: initialData.categorie || '',
    taille: '',
    condition: initialData.etat_estime || 'tres_bon_etat',
    couleur: initialData.couleur || '',
  })
  const [focused, setFocused] = useState<string | null>(null)

  const update = (field: string, value: string) => setForm(prev => ({ ...prev, [field]: value }))

  const fieldStyle = (name: string) => ({
    ...inputStyle,
    borderColor: focused === name ? '#4852e8' : '#e5e7eb',
    boxShadow: focused === name ? '0 0 0 3px rgba(72,82,232,0.1)' : 'none',
  })

  return (
    <div style={{ fontFamily: 'Mulish, sans-serif' }}>
      {initialData.confiance === 'faible' && (
        <div className="mb-4 p-3 rounded-xl" style={{ backgroundColor: '#fff8ed', border: '1px solid #fcd34d' }}>
          <p className="text-sm font-semibold" style={{ color: '#92400e' }}>⚠️ Photo peu lisible — résultats approximatifs. Vérifie les informations.</p>
        </div>
      )}

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1.5">Marque</label>
          <input
            value={form.marque}
            onChange={e => update('marque', e.target.value)}
            onFocus={() => setFocused('marque')}
            onBlur={() => setFocused(null)}
            placeholder="Nike, Zara, H&M..."
            style={fieldStyle('marque')}
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1.5">Catégorie</label>
          <select
            value={form.categorie}
            onChange={e => update('categorie', e.target.value)}
            onFocus={() => setFocused('categorie')}
            onBlur={() => setFocused(null)}
            style={fieldStyle('categorie')}
          >
            <option value="">Sélectionner...</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1.5">Taille</label>
            <input
              value={form.taille}
              onChange={e => update('taille', e.target.value)}
              onFocus={() => setFocused('taille')}
              onBlur={() => setFocused(null)}
              placeholder="S, M, L, 38..."
              style={fieldStyle('taille')}
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1.5">Couleur</label>
            <input
              value={form.couleur}
              onChange={e => update('couleur', e.target.value)}
              onFocus={() => setFocused('couleur')}
              onBlur={() => setFocused(null)}
              placeholder="Noir, Blanc..."
              style={fieldStyle('couleur')}
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1.5">État</label>
          <select
            value={form.condition}
            onChange={e => update('condition', e.target.value)}
            onFocus={() => setFocused('condition')}
            onBlur={() => setFocused(null)}
            style={fieldStyle('condition')}
          >
            {CONDITIONS.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
        </div>

        <button
          onClick={() => onSubmit(form)}
          disabled={loading || !form.categorie || !form.taille}
          className="w-full text-white py-3.5 rounded-xl font-extrabold text-sm transition-all disabled:opacity-40 mt-2"
          style={{ backgroundColor: '#4852e8' }}
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin inline-block" />
              Génération en cours...
            </span>
          ) : (
            '⚡ Générer mes annonces sur 4 plateformes →'
          )}
        </button>
      </div>
    </div>
  )
}
