// Meldet den Service Worker (public/sw.js) beim Browser an -> Offline-Modus.

export function registerOffline() {
  if (!('serviceWorker' in navigator)) return;
  const register = () =>
    navigator.serviceWorker
      .register('./sw.js')                       // relativ zur Seite public/index.html
      .catch((err) => console.warn('Offline-Modus konnte nicht aktiviert werden:', err));
  if (document.readyState === 'complete') register();
  else window.addEventListener('load', register);
}
