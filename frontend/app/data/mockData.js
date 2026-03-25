// ============================================================
// CGV Guard — app/data/mockData.js
// Données mockées partagées entre Dashboard, Compare, SiteDetail
// TODO: Remplacer par des appels API réels
// ============================================================

export const SITES = [
  {
    id: 1,
    name: "amazon.fr",
    score: 42,
    rating: "red",
    highClauses: 3,
    analyzedAt: "20 Mar 2026",
  },
  {
    id: 2,
    name: "spotify.com",
    score: 68,
    rating: "orange",
    highClauses: 1,
    analyzedAt: "21 Mar 2026",
  },
  {
    id: 3,
    name: "netflix.com",
    score: 75,
    rating: "green",
    highClauses: 0,
    analyzedAt: "22 Mar 2026",
  },
  {
    id: 4,
    name: "cdiscount.com",
    score: 55,
    rating: "orange",
    highClauses: 2,
    analyzedAt: "19 Mar 2026",
  },
  {
    id: 5,
    name: "fnac.com",
    score: 80,
    rating: "green",
    highClauses: 0,
    analyzedAt: "18 Mar 2026",
  },
  {
    id: 6,
    name: "dropbox.com",
    score: 35,
    rating: "red",
    highClauses: 4,
    analyzedAt: "17 Mar 2026",
  },
];

export const COMPARE_DATA = {
  sites: [
    {
      name: "amazon.fr",
      score: 42,
      rating: "red",
      clauses: [
        { severity: "high",   text: "Collecte extensive de données de navigation et d'achat." },
        { severity: "high",   text: "Partage avec des partenaires publicitaires tiers." },
        { severity: "high",   text: "Conservation indéfinie après suppression du compte." },
        { severity: "medium", text: "Modification unilatérale des CGV sans préavis." },
        { severity: "medium", text: "Juridiction au Luxembourg uniquement." },
      ],
    },
    {
      name: "netflix.com",
      score: 75,
      rating: "green",
      clauses: [
        { severity: "low",    text: "Collecte limitée aux données nécessaires au service." },
        { severity: "low",    text: "Pas de revente à des tiers identifiée." },
        { severity: "low",    text: "Suppression dans les 12 mois après résiliation." },
        { severity: "medium", text: "Modification de prix avec préavis d'un mois." },
        { severity: "low",    text: "Droit de rétractation de 14 jours garanti." },
      ],
    },
  ],
};

export const SITE_DETAIL = {
  clauses: [
    { id: 1, type: "Data Privacy",        severity: "high",   pts: -20, text: "Amazon collecte vos données de navigation, achats et interactions pour personnaliser les publicités." },
    { id: 2, type: "Third-Party Sharing", severity: "high",   pts: -20, text: "Vos données peuvent être partagées avec des partenaires publicitaires tiers sans consentement explicite." },
    { id: 3, type: "Abusive Clauses",     severity: "medium", pts: -10, text: "Amazon peut modifier unilatéralement les CGV sans notification préalable." },
    { id: 4, type: "Data Retention",      severity: "high",   pts: -20, text: "Les données sont conservées indéfiniment, même après suppression du compte." },
    { id: 5, type: "Data Privacy",        severity: "low",    pts: -3,  text: "Les cookies nécessaires au fonctionnement du service sont utilisés." },
  ],
  scoreBreakdown: [
    { label: "Données personnelles", pts: -23, pct: 75, color: "var(--red)" },
    { label: "Revente à des tiers",  pts: -20, pct: 65, color: "var(--red)" },
    { label: "Clauses abusives",     pts: -10, pct: 40, color: "var(--orange)" },
    { label: "Conservation données", pts: -20, pct: 65, color: "var(--red)" },
    { label: "Droits de recours",    pts: 0,   pct: 10, color: "var(--text-muted)" },
  ],
};