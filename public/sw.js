// Service worker Matchy.
// Étape 1 : rend l'appli installable. Les notifications push arrivent à l'étape 6.
// Volontairement sans cache : l'appli affiche toujours les données fraîches (places restantes, etc.).

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});
