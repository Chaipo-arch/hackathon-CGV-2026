// ============================================================
// CGV Guard — background.js
// Service worker de l'extension
// ============================================================

chrome.runtime.onInstalled.addListener(() => {
  console.log("CGV Guard installé avec succès.");
});

// Écoute les messages du content script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "CGV_DETECTED") {
    console.log(`CGV détectées sur ${sender.tab?.url} :`, message.found);
    // Stocke le résultat dans le storage local de l'extension
    chrome.storage.local.set({
      [`cgv_detected_${sender.tab?.id}`]: message.found
    });
    sendResponse({ status: "ok" });
  }
});
