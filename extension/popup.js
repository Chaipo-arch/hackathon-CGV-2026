// ============================================================
// CGV Guard — popup.js
// Logique de la popup branchée sur l'API réelle
// ============================================================

const WEB_PLATFORM_URL = "http://localhost:5173";
const API_BASE_URL     = "http://localhost/api";

// ── INITIALISATION ──────────────────────────────────────────
document.addEventListener("DOMContentLoaded", async () => {
  await initPopup();
  setupToggle();
  setupButtons();
});

// ── INIT PRINCIPALE ─────────────────────────────────────────
async function initPopup() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const domain = extractDomain(tab?.url || "");

    updateSiteInfo(domain, tab?.url);
    await loadAnalysisByDomain(domain);
  } catch (err) {
    console.error("Erreur init popup:", err);
    showState("detecting");
  }
}

// ── CHARGEMENT DE L'ANALYSE PAR DOMAINE ─────────────────────
// Cherche si le site a déjà été analysé via GET /sites
async function loadAnalysisByDomain(domain) {
  showState("detecting");

  try {
    // Cherche dans la liste des sites déjà analysés
    const res = await fetch(`${API_BASE_URL}/sites?search=${encodeURIComponent(domain)}`);

    if (!res.ok) throw new Error("API non disponible");

    const json = await res.json();
    const site = json.sites?.[0];

    if (!site) {
      // Site jamais analysé → affiche état vide
      showState("noCGV");
      return;
    }

    // Récupère le détail complet du site
    const detail = await fetchSiteDetail(site.id);
    if (detail) renderAnalysis(detail);
    else showState("noCGV");

  } catch (err) {
    console.warn("API indisponible, bascule sur les données mockées :", err.message);
    // Fallback mock si le backend n'est pas encore prêt
    const data = getMockData(domain);
    if (!data || data.clauses.length === 0) {
      showState("noCGV");
    } else {
      renderAnalysis(data);
    }
  }
}

// ── RÉCUPÈRE LE DÉTAIL D'UN SITE ────────────────────────────
async function fetchSiteDetail(siteId) {
  const res = await fetch(`${API_BASE_URL}/sites/${siteId}`);
  if (!res.ok) return null;
  return res.json();
}

// // ── ANALYSE PAR URL ─────────────────────────────────────────
// async function analyzeByUrl(url) {
//   showState("detecting");

//   try {
//     const res = await fetch(`${API_BASE_URL}/analyze/url`, {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({
//         url,
//         site_name: extractDomain(url),
//       }),
//     });

//     if (!res.ok) {
//       const err = await res.json();
//       throw new Error(err?.error?.message || "Erreur lors de l'analyse");
//     }

//     const data = await res.json();
//     renderAnalysis(data);

//   } catch (err) {
//     console.error("Erreur analyse URL :", err.message);
//     showState("noCGV");
//   }
// }

// ── ANALYSE PAR TEXTE (page courante scrapée) ───────────────
async function analyzeByText(text, domain, cgvUrl){
  showState("detecting");

  try {
    const res = await fetch(`${API_BASE_URL}/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cgv_text: text, site_url: domain, cgv_url: cgvUrl}),
    });

    if (!res.ok) throw new Error("Erreur lors de l'analyse");

    const data = await res.json();
    renderAnalysis(data);

  } catch (err) {
    console.error("Erreur analyse texte :", err.message);
    showState("noCGV");
  }
}

// ── ANALYSE PAR FICHIER ─────────────────────────────────────
async function analyzeByFile(file) {
  showState("detecting");

  try {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("site_name", file.name.replace(/\.(txt|pdf)$/, ""));

    const res = await fetch(`${API_BASE_URL}/analyze/upload`, {
      method: "POST",
      body: formData,
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err?.error?.message || "Erreur lors de l'analyse du fichier");
    }

    const data = await res.json();
    updateSiteInfo(file.name.replace(/\.(txt|pdf)$/, ""), "");
    renderAnalysis(data);

  } catch (err) {
    console.error("Erreur analyse fichier :", err.message);
    // Fallback mock
    const data = getMockData("amazon.fr");
    updateSiteInfo(file.name.replace(/\.(txt|pdf)$/, ""), "");
    renderAnalysis(data);
  }
}

// ── MOCK DATA FALLBACK ───────────────────────────────────────
function getMockData(domain) {
  const key = Object.keys(MOCK_ANALYSES).find(k => domain.includes(k));
  return MOCK_ANALYSES[key] || MOCK_ANALYSES["default"];
}

// ── RENDU DE L'ANALYSE ──────────────────────────────────────
function renderAnalysis(data) {
  updateScore(data.global_score, data.rating);

  const dateEl = document.getElementById("siteDate");
  dateEl.textContent = `Analysé le ${formatDate(data.analyzed_at)}`;

  const list = document.getElementById("clausesList");
  list.innerHTML = "";

  data.clauses.forEach((clause, i) => {
    const card = createClauseCard(clause, i);
    list.appendChild(card);
  });

  showState("clauses");
}

// ── CRÉATION D'UNE CARTE CLAUSE ─────────────────────────────
function createClauseCard(clause, index) {
  const card = document.createElement("div");
  card.className = "clause-card";
  card.style.animationDelay = `${index * 60}ms`;

  const severityLabel = {
    high:   "ÉLEVÉ",
    medium: "MOYEN",
    low:    "FAIBLE",
  }[clause.severity] || clause.severity.toUpperCase();

  card.innerHTML = `
    <div class="clause-icon ${clause.severity}">
      ${CLAUSE_ICONS[clause.type] || CLAUSE_ICONS["personal_data"]}
    </div>
    <div class="clause-body">
      <div class="clause-type">${CLAUSE_LABELS[clause.type] || clause.type}</div>
      <div class="clause-content">${clause.content}</div>
    </div>
    <span class="clause-severity ${clause.severity}">${severityLabel}</span>
  `;

  return card;
}

// ── MISE À JOUR DU SCORE ────────────────────────────────────
function updateScore(score, rating) {
  const dot   = document.getElementById("scoreDot");
  const value = document.getElementById("scoreValue");
  dot.className   = `score-dot ${rating}`;
  value.textContent = `${score}/100`;
}

// ── AFFICHAGE DES ÉTATS ─────────────────────────────────────
function showState(state) {
  document.getElementById("stateDetecting").classList.add("hidden");
  document.getElementById("stateNoCGV").classList.add("hidden");
  document.getElementById("clausesContainer").classList.add("hidden");

  if (state === "detecting") {
    document.getElementById("stateDetecting").classList.remove("hidden");
  } else if (state === "noCGV") {
    document.getElementById("stateNoCGV").classList.remove("hidden");
  } else if (state === "clauses") {
    document.getElementById("clausesContainer").classList.remove("hidden");
  }
}

// ── TOGGLE URL / UPLOAD ─────────────────────────────────────
function setupToggle() {
  const toggle      = document.getElementById("modeToggle");
  const urlZone     = document.getElementById("urlZone");
  const uploadZone  = document.getElementById("uploadZone");
  const labelUrl    = document.getElementById("modeLabelUrl");
  const labelUpload = document.getElementById("modeLabelUpload");

  toggle.addEventListener("change", () => {
    const isUpload = toggle.checked;
    urlZone.classList.toggle("hidden", isUpload);
    uploadZone.classList.toggle("hidden", !isUpload);
    labelUrl.classList.toggle("active", !isUpload);
    labelUpload.classList.toggle("active", isUpload);
  });

  labelUrl.classList.add("active");

  document.getElementById("fileInput").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (file) analyzeByFile(file);
  });
}

// ── BOUTONS ─────────────────────────────────────────────────
function setupButtons() {
  // Analyser la page courante (scrape → API)
  document.getElementById("btnAnalyze").addEventListener("click", async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const domain = extractDomain(tab?.url || "");
    const urlCGV = tab?.url || "";
    updateSiteInfo(domain, tab?.url);
    showState("detecting");
    //alert("Analyse en cours... Cette opération peut prendre quelques secondes.\n\n CGV Guard est en cours d'analyse pour l'URL : " + urlCGV);



    try {
      const [result] = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => {
          const main = document.querySelector('main, article, [role="main"]') || document.body;
          const clone = main.cloneNode(true);
          clone.querySelectorAll('script, style, nav, header, footer, noscript, aside').forEach(el => el.remove());
          let text = clone.textContent.replace(/\s+/g, ' ').trim();
          console.log("Texte extrait de la page :", text.substring(0, 200) + "...");
          return text;
        },
        

      });

      const text = result?.result;
      if (!text || text.length < 50) throw new Error("Contenu insuffisant sur cette page");
      //alert("Contenu de la page récupéré avec succès. L'analyse peut maintenant commencer.");
      await analyzeByText(text, domain, urlCGV);
    } catch (err) {
      
      //await analyzeByUrl(url);
      console.error("Erreur scraping :", err.message);
      showState("noCGV");
      alert("Impossible de récupérer le contenu de cette page. Essayez d'analyser via l'URL ou en téléchargeant un fichier CGV.");
    }
  });

  // // Analyser une URL saisie manuellement
  // document.getElementById("btnUrlAnalyze").addEventListener("click", async () => {
  //   const url = document.getElementById("urlInput").value.trim();
  //   if (!url) return;
  //   const domain = extractDomain(url);
  //   updateSiteInfo(domain, url);
  //   await analyzeByUrl(url);
  // });

  // Lien historique → ouvre le dashboard sur le bon site
  document.getElementById("linkHistory").addEventListener("click", async (e) => {
    e.preventDefault();
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const domain = extractDomain(tab?.url || "");
    chrome.tabs.create({ url: `${WEB_PLATFORM_URL}/sites/${domain}` });
  });
}

// ── HELPERS ──────────────────────────────────────────────────
function extractDomain(url) {
  try {
    return new URL(url).hostname.replace("www.", "");
  } catch {
    return url || "inconnu";
  }
}

function updateSiteInfo(domain, url) {
  document.getElementById("siteDomain").textContent = domain || "Page inconnue";
  document.getElementById("linkHistory").href = `${WEB_PLATFORM_URL}/sites/${domain}`;
}

function formatDate(isoString) {
  try {
    return new Date(isoString).toLocaleDateString("fr-FR", {
      day: "2-digit", month: "long", year: "numeric",
    });
  } catch {
    return "--";
  }
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}