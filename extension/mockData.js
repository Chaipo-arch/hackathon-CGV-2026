// ============================================================
// CGV Guard — mockData.js
// Données mockées pour la démo (en attendant le backend)
// ============================================================

const CLAUSE_LABELS = {
  personal_data: "Données personnelles",
  third_party:   "Revente à des tiers",
  abusive:       "Clause abusive",
  retention:     "Durée de conservation",
  recourse:      "Droits de recours",
};

const CLAUSE_ICONS = {
  personal_data: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
    <circle cx="12" cy="7" r="4"/>
  </svg>`,
  third_party: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
    <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>
    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/>
    <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
  </svg>`,
  abusive: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
    <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
  </svg>`,
  retention: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
    <circle cx="12" cy="12" r="10"/>
    <polyline points="12 6 12 12 16 14"/>
  </svg>`,
  recourse: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
    <polyline points="9 22 9 12 15 12 15 22"/>
  </svg>`,
};

const MOCK_ANALYSES = {
  "amazon.fr": {
    site: "amazon.fr",
    analyzed_at: "2026-03-20T10:30:00Z",
    global_score: 42,
    rating: "red",
    clauses: [
      {
        type: "personal_data",
        content: "Amazon collecte vos données de navigation, achats et interactions pour personnaliser les publicités.",
        severity: "high",
        score_impact: -20,
      },
      {
        type: "third_party",
        content: "Vos données peuvent être partagées avec des partenaires publicitaires tiers sans consentement explicite.",
        severity: "high",
        score_impact: -20,
      },
      {
        type: "retention",
        content: "Les données sont conservées indéfiniment, même après la suppression du compte.",
        severity: "high",
        score_impact: -20,
      },
      {
        type: "abusive",
        content: "Amazon se réserve le droit de modifier unilatéralement les CGV sans notification préalable.",
        severity: "medium",
        score_impact: -10,
      },
      {
        type: "recourse",
        content: "En cas de litige, la juridiction compétente est celle de l'État du Luxembourg.",
        severity: "medium",
        score_impact: -10,
      },
    ],
  },

  "spotify.com": {
    site: "spotify.com",
    analyzed_at: "2026-03-21T14:15:00Z",
    global_score: 68,
    rating: "orange",
    clauses: [
      {
        type: "personal_data",
        content: "Spotify collecte vos habitudes d'écoute pour personnaliser les recommandations musicales.",
        severity: "low",
        score_impact: -3,
      },
      {
        type: "third_party",
        content: "Les données peuvent être partagées avec des partenaires pour des publicités ciblées.",
        severity: "medium",
        score_impact: -10,
      },
      {
        type: "retention",
        content: "Les données sont conservées 2 ans après la clôture du compte.",
        severity: "medium",
        score_impact: -10,
      },
      {
        type: "recourse",
        content: "Spotify propose une médiation indépendante accessible en ligne en cas de litige.",
        severity: "low",
        score_impact: -3,
      },
    ],
  },

  "netflix.com": {
    site: "netflix.com",
    analyzed_at: "2026-03-22T09:00:00Z",
    global_score: 75,
    rating: "green",
    clauses: [
      {
        type: "personal_data",
        content: "Netflix collecte uniquement les données nécessaires à la fourniture du service de streaming.",
        severity: "low",
        score_impact: -3,
      },
      {
        type: "recourse",
        content: "Un droit de rétractation de 14 jours est explicitement mentionné et facilement exercable.",
        severity: "low",
        score_impact: -3,
      },
      {
        type: "retention",
        content: "Les données sont supprimées dans les 12 mois suivant la résiliation du compte.",
        severity: "low",
        score_impact: -3,
      },
      {
        type: "abusive",
        content: "Netflix peut modifier le prix de l'abonnement avec un préavis d'un mois.",
        severity: "medium",
        score_impact: -10,
      },
    ],
  },

  // Données par défaut pour tout site non reconnu
  "default": {
    site: "Site inconnu",
    analyzed_at: new Date().toISOString(),
    global_score: 50,
    rating: "orange",
    clauses: [
      {
        type: "personal_data",
        content: "Ce site collecte des données personnelles via des cookies et formulaires.",
        severity: "medium",
        score_impact: -10,
      },
      {
        type: "abusive",
        content: "Les CGV peuvent être modifiées à tout moment sans notification préalable.",
        severity: "medium",
        score_impact: -10,
      },
      {
        type: "recourse",
        content: "Aucune information claire sur les droits de recours n'est mentionnée.",
        severity: "medium",
        score_impact: -10,
      },
    ],
  },
};
