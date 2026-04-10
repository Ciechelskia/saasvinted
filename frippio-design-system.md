# Frippio — Design System & UX Blueprint
## Inspiré de Vendoo, adapté au marché français

---

## 1. IDENTITÉ VISUELLE

### Palette de couleurs (inspirée Vendoo, adaptée Frippio)

| Token | Couleur | Usage |
|---|---|---|
| `primary` | `#4852e8` | Boutons CTA, liens, accents actifs |
| `primary-hover` | `#3640d4` | Hover sur CTA |
| `primary-light` | `#ebedff` | Backgrounds subtils, badges |
| `primary-text` | `#4852e8` | Titres colorés, labels de plan |
| `text-dark` | `#252525` | Corps de texte principal |
| `text-muted` | `#6c757d` | Sous-titres, descriptions secondaires |
| `text-light` | `#9ca3af` | Placeholders, info tertiaire |
| `background` | `#f4f4f4` | Fond de page général |
| `surface` | `#ffffff` | Cards, modales, panels |
| `border` | `#e5e7eb` | Bordures légères de cards |
| `border-input` | `#cccccc` | Champs de formulaire |
| `success` | `#22c55e` | Check vert, confirmations |
| `warning` | `#f59e0b` | Alertes douces |
| `danger` | `#ef4444` | Erreurs, limites dépassées |
| `recommended` | `#ef4444` | Badge "RECOMMANDÉ" (rouge vif) |

### Typographie

- **Police principale** : `Mulish` (Google Fonts) — propre, moderne, lisible
- **Police secondaire** : `Inter` (fallback sans-serif)
- **Base** : 14px / line-height 1.5
- **Titres** : font-weight 700
- **Corps** : font-weight 400
- **Letter-spacing** : 0.5px sur éléments uppercase

```css
@import url('https://fonts.googleapis.com/css2?family=Mulish:wght@400;500;600;700;800&display=swap');

body {
  font-family: 'Mulish', sans-serif;
  font-size: 14px;
  color: #252525;
  background: #f4f4f4;
}
```

### Effets & Ombres

```css
/* Card standard */
box-shadow: 0px 3px 12px rgba(0, 0, 0, 0.08);
border-radius: 12px;

/* Card elevated (hover, focus) */
box-shadow: 0px 8px 24px rgba(0, 0, 0, 0.12);

/* Bouton primary */
border-radius: 8px;
padding: 12px 24px;
font-weight: 700;
```

---

## 2. COMPOSANTS UI CLÉS

### Bouton Primary (style Vendoo)
```
Background: #4852e8
Texte: blanc, bold
Border-radius: 8px
Padding: 12px 24px
Width: 100% (dans les cards de pricing)
Hover: #3640d4 + légère ombre
Transition: 150ms ease
```

### Card de Plan (pricing)
```
Background: blanc
Border: 1px solid #e5e7eb
Border-radius: 12px
Padding: 28px 24px
Shadow: standard
Plan "Recommandé" : border 2px solid #4852e8 + badge rouge
```

### Badge "RECOMMANDÉ"
```
Background: #ef4444
Couleur: blanc
Font-size: 11px
Font-weight: 700
Letter-spacing: 0.5px
Border-radius: 4px
Padding: 3px 8px
```

### Progress Steps (onboarding)
```
Cercle actif: background #4852e8, texte blanc
Cercle inactif: background #e5e7eb, texte #9ca3af
Ligne de connexion: 1px, gris → bleu si complété
Texte step: "Choose your Plan" / "Checkout"
```

---

## 3. PARCOURS UTILISATEUR COMPLET

### 3.1 Landing Page (/)
- Hero : titre impact + sous-titre + CTA "Commencer gratuitement — 14 jours offerts"
- Section "Comment ça marche" (3 étapes avec icônes)
- Pricing preview
- FAQ
- Footer

### 3.2 Inscription (/signup)
Formulaire standard email + mot de passe → puis **Onboarding en 3 étapes**

### 3.3 Onboarding (/onboarding) — À CRÉER
**Étape 1 : Ton profil de vendeur**
Question : "Comment tu revends ?"
- 🚀 C'est mon activité principale (revendeur pro)
- ⚡ C'est un complément de revenus (temps partiel)
- 🕐 Je vide mes placards (occasionnel)

**Étape 2 : Tes produits**
Question : "Qu'est-ce que tu vends principalement ?"
Dropdown multi-sélection :
- 👗 Vêtements femme
- 👔 Vêtements homme
- 👶 Vêtements enfant
- 👟 Chaussures & Sneakers
- 👜 Sacs & Accessoires
- 🏠 Maison & Déco
- 📱 High-tech & Électronique
- 📚 Livres & Médias
- 🧸 Jouets & Jeux
- 🎨 Autre

**Étape 3 : Tes plateformes**
Question : "Où est-ce que tu vends ?"
(multi-sélection avec logos)
- Vinted
- Leboncoin
- Facebook Marketplace
- eBay
- Vestiaire Collective
- Autre

→ CTA : "Choisir mon plan"

### 3.4 Choix du plan (/onboarding/plan)
Interface identique à Vendoo :
- Stepper en haut : ① Choisir mon plan → ② Paiement
- 3 cards de plan côte à côte
- Bouton "Démarrer l'essai gratuit" sur chaque
- Texte en bas : "14 jours d'accès gratuit au plan [X]"

**Plans Frippio :**

| | Starter | Croissance ⭐ | Pro |
|---|---|---|---|
| Prix mensuel | 9€/mois | 19€/mois | 39€/mois |
| Prix annuel | 7€/mois | 15€/mois | 32€/mois |
| Tagline | Tout pour commencer | Idéal pour les revendeurs actifs | Pour les pros du cross-listing |
| Articles illimités | ✓ | ✓ | ✓ |
| Cross-listing (Vinted + Leboncoin + FB) | ✓ | ✓ | ✓ |
| Génération IA basique | ✓ | ✓ | ✓ |
| Détection vente auto | ✗ | ✓ | ✓ |
| Génération IA avancée (3 styles) | ✗ | ✓ | ✓ |
| Suppression fond photo (100/mois) | ✗ | ✓ | ✓ |
| Bulk upload (20 photos → 20 annonces) | ✗ | ✓ | ✓ |
| Suivi performance & analytics | ✗ | ✓ | ✓ |
| Notifications Telegram | ✗ | ✓ | ✓ |
| Suppression fond photo (500/mois) | ✗ | ✗ | ✓ |
| Republication automatique | ✗ | ✗ | ✓ |
| Export comptable | ✗ | ✗ | ✓ |

### 3.5 Checkout (/onboarding/checkout)
Layout 2 colonnes :
- **Gauche** : Récap plan sélectionné + toggle Mensuel/Annuel + formulaire Stripe
- **Droite** : "Comment fonctionne l'essai gratuit" (timeline 3 étapes comme Vendoo)

Timeline :
1. "Aujourd'hui" — Accès immédiat à toutes les fonctionnalités
2. "Jour 7" — Rappel email : il reste 7 jours
3. "Jour 14" — Ton abonnement démarre. Annulable à tout moment avant.

---

## 4. DASHBOARD PRINCIPAL (/dashboard)

### Layout (inspiré Vendoo)
- Sidebar gauche fixe (desktop) : logo + navigation
- Header : breadcrumb + nom utilisateur + avatar
- Contenu principal : 3/4 de largeur

### Navigation sidebar
```
📊 Dashboard
📦 Mes articles
➕ Nouvel article
🔀 Cross-listing
📈 Analytics
⚙️ Paramètres
  └ Abonnement
  └ Notifications
  └ Intégrations
```

### Stats dashboard (style cards Vendoo)
- Total articles actifs
- Vendus ce mois
- Revenu total
- Taux de conversion

---

## 5. PAGE ARTICLE (listing detail)

### Onglets
1. **Contenu** — Titre, description (3 styles), mots-clés
2. **Plateformes** — Statut sur chaque plateforme (actif/vendu/retiré)
3. **Performance** — Vues, favoris, clics (si dispo)
4. **Photo** — Image principale + suppression fond

### Actions rapides
- "Copier pour Vinted"
- "Copier pour Leboncoin"
- "Copier pour eBay"
- "Marquer comme vendu" → retire des autres plateformes

---

## 6. FLUX "MARQUER COMME VENDU"

Quand l'utilisateur clique "Vendu" :
1. Modal : "Sur quelle plateforme ?" → sélection
2. Confirmation : "Retire automatiquement des autres plateformes ?"
3. Si Vinted/Leboncoin : notification "Pense à retirer manuellement sur [plateforme] →" avec lien direct
4. Si eBay : API retire automatiquement
5. Mise à jour dashboard : article passe en "Vendu", CA mis à jour

---

## 7. IMPLÉMENTATION TECHNIQUE

### Stack CSS
```
Tailwind CSS avec couleurs custom :
primary: '#4852e8',
'primary-light': '#ebedff',
```

### Tailwind config extension
```js
// tailwind.config.js
colors: {
  primary: {
    DEFAULT: '#4852e8',
    hover: '#3640d4',
    light: '#ebedff',
    text: '#4852e8',
  }
}
```

### Composants à créer (ordre prioritaire)
1. `PricingCard` — card de plan avec badge recommandé
2. `OnboardingStep` — stepper progress
3. `StatsCard` — métriques dashboard
4. `PlatformBadge` — logo + statut par plateforme
5. `SoldModal` — workflow "marquer vendu"
6. `TrialBanner` — bandeau essai gratuit

---

## 8. ORDRE D'IMPLÉMENTATION

### Phase 1 — Onboarding & Pricing (cette semaine)
- [ ] Page onboarding 3 étapes (/onboarding)
- [ ] Page pricing avec cards style Vendoo (/onboarding/plan)
- [ ] Page checkout avec timeline trial (/onboarding/checkout)
- [ ] Mise à jour Stripe avec 3 plans

### Phase 2 — Cross-listing (semaine suivante)
- [ ] Génération contenu multi-plateforme (Vinted + Leboncoin + eBay)
- [ ] Interface copie par plateforme
- [ ] Workflow "marquer vendu"

### Phase 3 — Extension Chrome (mois prochain)
- [ ] Extension publie sur Vinted depuis Frippio
- [ ] Extension détecte ventes Vinted
- [ ] Sync automatique inventaire

### Phase 4 — Analytics & Pro features
- [ ] Dashboard performance
- [ ] Bulk upload
- [ ] Export comptable
- [ ] Republication automatique
