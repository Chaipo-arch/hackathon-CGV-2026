// ============================================================
// CGV Guard — content.js
// Détection automatique de CGV sur la page active
// ============================================================

(function () {
  const keywords = [
    "conditions générales",
    "conditions d'utilisation",
    "cgv",
    "cgu",
    "terms of service",
    "terms and conditions",
    "privacy policy",
    "politique de confidentialité",
    "mentions légales",
  ];

  const bodyText = document.body?.innerText?.toLowerCase() || "";
  const found = keywords.some((k) => bodyText.includes(k));

  // Envoie le résultat au background service worker
  chrome.runtime.sendMessage({ type: "CGV_DETECTED", found });
})();

// ── SCRAPING : répond aux demandes du popup ──────────────────
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "getPageMarkdown") {
    try {
      const text = extractPageText();
      sendResponse({ success: true, data: text });
    } catch (error) {
      sendResponse({ success: false, error: error.message });
    }
  }
  return true; // keep message channel open for async response
});

function extractPageText() {
  const main = document.querySelector('main, article, [role="main"]') || document.body;
  const clone = main.cloneNode(true);
  clone.querySelectorAll('script, style, nav, header, footer, noscript, aside').forEach(el => el.remove());
  return clone.textContent.replace(/\s+/g, ' ').trim();
}
