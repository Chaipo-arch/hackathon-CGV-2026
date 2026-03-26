// ============================================================
// CGV Guard — frontend/app/services/api.js
// Centralisation de tous les appels API
// ============================================================
 
const BASE_URL = "http://localhost/api";
 
// ── HELPER FETCH ─────────────────────────────────────────────
// Wrapper générique qui parse le JSON et gère les erreurs
async function apiFetch(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, options);
 
  // Tente de parser le JSON même en cas d'erreur (pour récupérer le message)
  let data;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
 
  if (!res.ok) {
    const message = data?.error?.message || `Erreur ${res.status}`;
    const error = new Error(message);
    error.status = res.status;
    error.code   = data?.error?.code || null;
    throw error;
  }
 
  return data;
}
 
// ============================================================
// SITES
// ============================================================
 
/**
 * GET /sites
 * Retourne la liste des sites analysés
 * @param {Object} params — { rating, sort, order, search, limit, offset }
 */
export async function getSites(params = {}) {
  const query = new URLSearchParams(params).toString();
  return apiFetch(`/sites${query ? `?${query}` : ""}`);
}
 
/**
 * GET /sites/:id
 * Retourne le détail complet d'un site
 * @param {number} id
 */
export async function getSite(id) {
  return apiFetch(`/sites/${id}`);
}
 
/**
 * GET /sites/:id/score
 * Retourne le score détaillé d'un site
 * @param {number} id
 */
export async function getSiteScore(id) {
  return apiFetch(`/sites/${id}/score`);
}
 
/**
 * GET /sites/:id/history
 * Retourne l'historique des analyses d'un site
 * @param {number} id
 */
export async function getSiteHistory(id) {
  return apiFetch(`/sites/${id}/history`);
}
 
/**
 * GET /sites/:id/history/:analysisId
 * Retourne une analyse spécifique dans l'historique
 * @param {number} id
 * @param {string} analysisId
 */
export async function getSiteAnalysis(id, analysisId) {
  return apiFetch(`/sites/${id}/history/${analysisId}`);
}
 
// ============================================================
// ANALYZE
// ============================================================
 
/**
 * POST /analyze/url
 * Soumet une URL de CGV pour analyse
 * @param {string} url
 * @param {string} siteName — optionnel, déduit de l'URL si absent
 */
export async function analyzeUrl(url, siteName = "") {
  return apiFetch("/analyze/url", {
    method:  "POST",
    headers: { "Content-Type": "application/json" },
    body:    JSON.stringify({
      url,
      site_name: siteName || extractDomain(url),
    }),
  });
}
 
/**
 * POST /analyze/upload
 * Soumet un fichier .txt ou .pdf de CGV pour analyse
 * @param {File} file
 * @param {string} siteName — optionnel
 */
export async function analyzeFile(file, siteName = "") {
  const form = new FormData();
  form.append("file", file);
  if (siteName) form.append("site_name", siteName);
 
  return apiFetch("/analyze/upload", {
    method: "POST",
    body:   form,
    // Pas de Content-Type ici → le browser le définit automatiquement avec le boundary
  });
}

// GET /analyses
export async function getAnalyses() {
  return apiFetch('/analyses')
}

// GET /sites/:id/analyses
export async function getAnalysesBySite(siteId) {
  return apiFetch(`/sites/${siteId}/analyses`)
}

// GET /analyses/:id/clauses
export async function getClausesByAnalyse(analyseId) {
  return apiFetch(`/analyses/${analyseId}/clauses`)
}
 
// ============================================================
// HELPER INTERNE
// ============================================================
 
function extractDomain(url) {
  try {
    return new URL(url).hostname.replace("www.", "");
  } catch {
    return url || "inconnu";
  }
}
 