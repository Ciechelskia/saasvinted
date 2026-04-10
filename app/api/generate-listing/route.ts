import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'
import { createClient } from '@/lib/supabase/server'

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

// ─── Contraintes par plateforme ──────────────────────────────────────────────

const VINTED_STYLES = {
  simple: `
STYLE VINTED — Simple & Factuel
RÈGLES STRICTES :
- Titre : utilise les 140 caractères disponibles — format : [Marque] [type vêtement] [couleur] [matière/style] [taille] [état]
  Exemple : "Hugo Boss veste zippée beige sable coton col montant taille L très bon état portée quelques fois"
- Description : 400 à 600 caractères — l'algo Vinted récompense les descriptions riches en mots-clés
- Ton : direct, naturel, comme une vraie vendeuse Vinted
- Structure : état précis → taille + fit → matière/détails → mode d'envoi
- Inclure des variations de mots-clés que les acheteurs tapent (ex: "veste", "blouson", "zippée")
- Pas de superlatifs creux ("magnifique", "sublime")
- Mots-clés : 5 à 8 tags pertinents (type, marque, style, matière, couleur, taille)`,

  premium: `
STYLE VINTED — Premium & Valorisant
RÈGLES STRICTES :
- Titre : utilise les 140 caractères disponibles — format : [Marque] [type vêtement] [couleur] [matière/style] [taille] [état]
  Exemple : "Hugo Boss veste zippée beige sable coton col montant taille L très bon état portée quelques fois"
- Description : 700 à 1000 caractères — description riche, storytelling léger
- Ton : soigné, met en valeur la pièce, créé l'envie
- Mentionner : marque, matière, coupe, style, détails distinctifs, état précis
- Terminer par : "Foyer sans animal, sans fumée. Envoi soigné."
- Mots-clés : 6 à 8 tags (style, matière, occasion, marque, couleur, taille)`,

  vente_rapide: `
STYLE VINTED — Vente Rapide
RÈGLES STRICTES :
- Titre : utilise les 140 caractères disponibles — format : [Marque] [type vêtement] [couleur] [taille] [état] [argument prix]
  Exemple : "Hugo Boss veste beige sable taille L très bon état prix cassé bonne affaire envoi rapide Mondial Relay"
- Description : 200 à 350 caractères — percutant, orienté bon plan
- Ton : dynamique, urgent, rapport qualité/prix mis en avant
- Mentionner : envoi rapide, état, taille, pourquoi c'est une affaire
- Mots-clés : 4 à 6 tags efficaces`,
}

const LEBONCOIN_INSTRUCTIONS = `
PLATEFORME : Leboncoin
RÈGLES STRICTES :
- Titre : maximum 100 caractères — format : [Marque] – [type vêtement] [couleur] – Taille [X] – [état]
  Exemple : "Hugo Boss – Veste zippée beige sable – Taille L – Très bon état"
- Description : 600 à 1200 caractères — structurée, lisible, professionnelle
- Ton : FORMEL et professionnel (Leboncoin = audience généraliste, pas mode comme Vinted)
- PAS d'emojis
- PAS de HTML (balises ignorées)
- Structure obligatoire :
  1. Présentation de l'article (type, marque, couleur, matière)
  2. État détaillé (honnête, précis)
  3. Taille et mensurations approximatives si possible
  4. Mode d'envoi (Mondial Relay / La Poste / remise en main propre)
- Mots-clés : termes de recherche généralistes français (pas de jargon mode)
- Exemple titre : "Hugo Boss – Veste zippée beige – Taille L – Très bon état"
- Exemple description : "Veste Hugo Boss en très bon état général. Modèle zippée col montant, coloris beige sable, taille L (coupe normale). Portée quelques fois, aucun défaut notable. Matière coton/polyester, agréable à porter. Envoi possible en Mondial Relay à la charge de l'acheteur, ou remise en main propre région parisienne."`

const EBAY_INSTRUCTIONS = `
PLATEFORME : eBay France
RÈGLES STRICTES (CRITIQUES POUR LES VENTES) :
- Titre : EXACTEMENT 75 à 80 caractères — les titres courts (< 65 chars) vendent 1,5x MOINS
  Format : [Marque] [type exact] [couleur] [matière] Taille [X] [état en français]
  Exemple : "Hugo Boss Veste Zippée Beige Sable Coton Col Montant Taille L Très Bon État"
  RÈGLES TITRE eBay :
  • Mettre les mots-clés les plus importants EN PREMIER (brand + type)
  • Aucun emoji, aucun caractère spécial inutile
  • Aucun mot vide ("look", "super", "beau")
  • Utiliser les 75-80 caractères disponibles
- Description : HTML structuré avec bullet points, 400 à 800 caractères de texte réel
  Format HTML : <ul><li>...</li></ul> pour les caractéristiques
  Structure :
  • État précis de l'article
  • Caractéristiques : marque, taille, couleur, matière
  • Défauts éventuels (honnêteté = moins de litiges)
  • Expédition et délai d'envoi
  • Paiement sécurisé PayPal
- Mots-clés SEO : 5 à 8 termes (inclure termes anglais si style vintage/streetwear/Y2K)`

const FACEBOOK_INSTRUCTIONS = `
PLATEFORME : Facebook Marketplace
RÈGLES STRICTES :
- Titre : 60 à 100 caractères — format : [état] [couleur] [type vêtement] [Marque] [taille]
  Exemple : "Très bon état - Veste Hugo Boss beige taille L"
  Ton titre doit être DESCRIPTIF et SEARCHABLE (pas de prix dans le titre)
  Aucun emoji dans le titre
- Description : 150 à 300 caractères maximum — les acheteurs FB lisent très peu
  Ton CONVERSATIONNEL, comme si tu parlais à quelqu'un de ta communauté
  Répondre aux questions avant qu'elles soient posées : état ? taille ? envoi ou RDV ?
  1 à 2 emojis max
  Exemple : "Veste Hugo Boss portée 3 fois, état impeccable 👌 Taille L standard. Envoi Mondial Relay ou RDV Paris possible."
- Mots-clés : 3 à 5 tags naturels que les gens tapent sur Facebook`

// ─── Utilitaires ─────────────────────────────────────────────────────────────

const ETAT_LABELS: Record<string, string> = {
  neuf_avec_etiquette: 'Neuf avec étiquette (jamais porté, étiquette attachée)',
  neuf_sans_etiquette: 'Neuf sans étiquette (jamais ou quasi-jamais porté)',
  tres_bon_etat: 'Très bon état (porté quelques fois, comme neuf)',
  bon_etat: 'Bon état (porté régulièrement, légères traces)',
  satisfaisant: 'Satisfaisant (usure visible, prix ajusté)',
}

function buildArticleDesc(body: any) {
  const { marque, categorie, taille, condition, couleur } = body
  return [
    marque ? `Marque : ${marque}` : null,
    `Catégorie : ${categorie}`,
    `Taille : ${taille}`,
    `État : ${ETAT_LABELS[condition] || condition}`,
    couleur ? `Couleur : ${couleur}` : null,
    body.matiere ? `Matière : ${body.matiere}` : null,
    body.coupe ? `Coupe : ${body.coupe}` : null,
    body.style_article ? `Style : ${body.style_article}` : null,
    body.details ? `Détails : ${body.details}` : null,
  ].filter(Boolean).join('\n')
}

function systemPrompt(platform: string, condition: string) {
  return `Tu es un expert en vente sur ${platform}. Tu génères des annonces qui se vendent rapidement.
RÈGLES ABSOLUES :
- Jamais d'informations inventées — seulement ce qui est fourni
- Jamais de majuscules excessives, pas de "!!!", pas de superlatifs vides
- Adapter la description à l'état réel : ${ETAT_LABELS[condition] || condition}
- Répondre UNIQUEMENT en JSON valide, sans markdown`
}

function parseJSON(content: string, fallback: object) {
  try {
    // Strip markdown code blocks if GPT wraps the JSON
    const cleaned = (content || '{}')
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```\s*$/i, '')
      .trim()
    const parsed = JSON.parse(cleaned)
    // Validate it has the expected shape
    if (parsed && typeof parsed.titre === 'string' && typeof parsed.description === 'string') {
      return parsed
    }
    return fallback
  } catch {
    return fallback
  }
}

// ─── Handler ─────────────────────────────────────────────────────────────────

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })

  const body = await request.json()
  const { marque, categorie, taille, condition, couleur, storage_url } = body

  if (!categorie || !taille || !condition) {
    return NextResponse.json({ error: 'Données manquantes' }, { status: 400 })
  }

  // Créer le listing en base
  const { data: listing, error: listingError } = await supabase
    .from('listings')
    .insert({
      user_id: user.id,
      brand: marque || null,
      category: categorie,
      size: taille,
      condition,
      color: couleur || null,
      status: 'draft',
    })
    .select()
    .single()

  if (listingError) return NextResponse.json({ error: 'Erreur création article' }, { status: 500 })

  if (storage_url) {
    await supabase.from('listing_images').insert({
      listing_id: listing.id,
      storage_url,
      is_primary: true,
    })
  }

  const articleDesc = buildArticleDesc(body)

  try {
    // ── 6 appels en parallèle : 3 styles Vinted + Leboncoin + eBay + Facebook ──
    const [simpleRes, premiumRes, venteRes, leboncoinRes, ebayRes, facebookRes] = await Promise.all([
      // Vinted Simple
      openai.chat.completions.create({
        model: 'gpt-4o',
        max_tokens: 700,
        messages: [
          { role: 'system', content: systemPrompt('Vinted France', condition) },
          { role: 'user', content: `Article :\n${articleDesc}\n\n${VINTED_STYLES.simple}\n\nRéponds UNIQUEMENT en JSON valide, sans markdown :\n{"titre":"string (utilise 100-140 chars, riche en mots-clés)","description":"string (400-600 chars)","mots_cles":["5-8 mots-clés"]}` },
        ],
      }),
      // Vinted Premium
      openai.chat.completions.create({
        model: 'gpt-4o',
        max_tokens: 900,
        messages: [
          { role: 'system', content: systemPrompt('Vinted France', condition) },
          { role: 'user', content: `Article :\n${articleDesc}\n\n${VINTED_STYLES.premium}\n\nRéponds UNIQUEMENT en JSON valide, sans markdown :\n{"titre":"string (utilise 100-140 chars, riche en mots-clés)","description":"string (700-1000 chars)","mots_cles":["6-8 mots-clés"]}` },
        ],
      }),
      // Vinted Vente rapide
      openai.chat.completions.create({
        model: 'gpt-4o',
        max_tokens: 500,
        messages: [
          { role: 'system', content: systemPrompt('Vinted France', condition) },
          { role: 'user', content: `Article :\n${articleDesc}\n\n${VINTED_STYLES.vente_rapide}\n\nRéponds UNIQUEMENT en JSON valide, sans markdown :\n{"titre":"string (utilise 100-140 chars)","description":"string (200-350 chars)","mots_cles":["4-6 mots-clés"]}` },
        ],
      }),
      // Leboncoin
      openai.chat.completions.create({
        model: 'gpt-4o',
        max_tokens: 800,
        messages: [
          { role: 'system', content: systemPrompt('Leboncoin', condition) },
          { role: 'user', content: `Article :\n${articleDesc}\n\n${LEBONCOIN_INSTRUCTIONS}\n\nRéponds UNIQUEMENT en JSON valide, sans markdown :\n{"titre":"string (60-100 chars, format: Marque – Type couleur – Taille X – État)","description":"string (600-1200 chars, structurée, professionnelle, sans HTML)","mots_cles":["3-5 mots-clés généralistes"]}` },
        ],
      }),
      // eBay
      openai.chat.completions.create({
        model: 'gpt-4o',
        max_tokens: 900,
        messages: [
          { role: 'system', content: systemPrompt('eBay France', condition) },
          { role: 'user', content: `Article :\n${articleDesc}\n\n${EBAY_INSTRUCTIONS}\n\nRéponds UNIQUEMENT en JSON valide, sans markdown :\n{"titre":"string (EXACTEMENT 75-80 chars, keywords en premier, zéro emoji)","description":"string (HTML avec <ul><li> pour les caractéristiques, 400-800 chars de texte)","mots_cles":["5-8 mots-clés SEO"]}` },
        ],
      }),
      // Facebook Marketplace
      openai.chat.completions.create({
        model: 'gpt-4o',
        max_tokens: 500,
        messages: [
          { role: 'system', content: systemPrompt('Facebook Marketplace', condition) },
          { role: 'user', content: `Article :\n${articleDesc}\n\n${FACEBOOK_INSTRUCTIONS}\n\nRéponds UNIQUEMENT en JSON valide, sans markdown :\n{"titre":"string (60-100 chars, descriptif et searchable)","description":"string (150-300 chars, conversationnel, max 2 emojis)","mots_cles":["3-5 tags naturels"]}` },
        ],
      }),
    ])

    const fallback = (platform: string) => ({
      titre: `${marque || categorie} ${taille}`,
      description: `${categorie} ${taille} en ${condition}.`,
      mots_cles: [categorie, marque || '', taille].filter(Boolean),
    })

    const generations = {
      vinted: {
        simple: parseJSON(simpleRes.choices[0].message.content || '{}', fallback('vinted')),
        premium: parseJSON(premiumRes.choices[0].message.content || '{}', fallback('vinted')),
        vente_rapide: parseJSON(venteRes.choices[0].message.content || '{}', fallback('vinted')),
      },
      leboncoin: parseJSON(leboncoinRes.choices[0].message.content || '{}', fallback('leboncoin')),
      ebay: parseJSON(ebayRes.choices[0].message.content || '{}', fallback('ebay')),
      facebook: parseJSON(facebookRes.choices[0].message.content || '{}', fallback('facebook')),
    }

    // Sauvegarder en base
    await supabase.from('ai_generations').insert({
      listing_id: listing.id,
      raw_output: generations,
      style: 'all',
    })

    await supabase.from('listings').update({
      title: generations.vinted.simple.titre,
      description: generations.vinted.simple.description,
      keywords: generations.vinted.simple.mots_cles,
      style: 'simple',
    }).eq('id', listing.id)

    return NextResponse.json({ listing_id: listing.id, generations })

  } catch (error) {
    console.error('Generation error:', error)
    return NextResponse.json({ error: 'Génération échouée. Réessaie.' }, { status: 500 })
  }
}
