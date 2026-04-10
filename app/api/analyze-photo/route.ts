import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'
import { createClient } from '@/lib/supabase/server'

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })

  try {
    const formData = await request.formData()
    const file = formData.get('photo') as File
    if (!file) return NextResponse.json({ error: 'Aucune photo' }, { status: 400 })

    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: 'Photo trop lourde (max 10MB)' }, { status: 400 })
    }
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'].includes(file.type)) {
      return NextResponse.json({ error: 'Format non supporté (JPG, PNG, WebP)' }, { status: 400 })
    }

    const fileExt = file.name.split('.').pop()
    const fileName = `${user.id}/${Date.now()}.${fileExt}`
    const buffer = await file.arrayBuffer()
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('listing-images')
      .upload(fileName, buffer, { contentType: file.type })

    if (uploadError) throw uploadError

    const { data: { publicUrl } } = supabase.storage
      .from('listing-images')
      .getPublicUrl(uploadData.path)

    const bytes = Buffer.from(buffer).toString('base64')
    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      max_tokens: 800,
      messages: [{
        role: 'user',
        content: [
          {
            type: 'text',
            text: `Tu es un expert en mode et en vente sur Vinted. Analyse cette photo d'un article à vendre.

Identifie avec précision :
- La MARQUE exacte si visible (logo, étiquette, style reconnaissable). Si tu n'es pas sûr, mets null.
- La CATÉGORIE Vinted exacte parmi : T-shirt, Chemise, Pull, Sweat, Veste, Manteau, Doudoune, Bomber, Parka, Blazer, Robe, Jupe, Jean, Pantalon, Short, Combinaison, Legging, Maillot de bain, Sneakers, Baskets, Bottes, Bottines, Sandales, Escarpins, Mocassins, Sac à main, Sac à dos, Tote bag, Ceinture, Écharpe, Casquette, Bonnet, Bijoux, Montre, Accessoire
- La COULEUR principale (sois précis : "bleu marine", "beige sable", "bordeaux", pas juste "bleu")
- La MATIÈRE si identifiable (coton, laine, cuir, synthétique, denim...)
- L'ÉTAT estimé en te basant sur ce que tu vois visuellement
- Des DÉTAILS supplémentaires utiles : coupe (oversize, slim, regular, crop...), style (vintage, sportswear, casual, formel...), particularités (broderie, imprimé, zips...)

États possibles :
- "neuf_avec_etiquette" : étiquette visible ou article manifestement jamais porté
- "neuf_sans_etiquette" : comme neuf mais sans étiquette visible
- "tres_bon_etat" : très peu de traces d'utilisation
- "bon_etat" : usure légère mais correcte
- "satisfaisant" : usure visible

Réponds UNIQUEMENT en JSON valide, sans markdown, sans texte avant ou après :
{
  "marque": "string ou null",
  "categorie": "string",
  "couleur": "string précis",
  "matiere": "string ou null",
  "etat_estime": "neuf_avec_etiquette|neuf_sans_etiquette|tres_bon_etat|bon_etat|satisfaisant",
  "coupe": "string ou null (ex: oversize, slim, regular, crop, loose)",
  "style": "string ou null (ex: casual, streetwear, vintage, sportswear, formel)",
  "details": "string ou null (détails notables : broderie, imprimé, zips, col, fermeture...)",
  "confiance": "haute|moyenne|faible",
  "avertissement": "string ou null (si photo peu lisible, angle mauvais, etc.)"
}`
          },
          {
            type: 'image_url',
            image_url: { url: `data:${file.type};base64,${bytes}`, detail: 'high' }
          }
        ]
      }]
    })

    const content = response.choices[0].message.content || '{}'
    const analysis = JSON.parse(content)

    return NextResponse.json({
      success: true,
      analysis,
      storage_url: uploadData.path
    })

  } catch (error) {
    console.error('Analyze photo error:', error)
    return NextResponse.json({ error: 'Analyse échouée. Réessaie.' }, { status: 500 })
  }
}
