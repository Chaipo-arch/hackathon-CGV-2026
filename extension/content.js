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
