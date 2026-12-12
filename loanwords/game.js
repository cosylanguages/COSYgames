// Guess the Loanword — entry point.
// The engine and the views are language-independent; this file only wires the
// shared COSYgames shell to the app and registers the offline cache.

import { startApp } from './ui/app.js';

const GAME_ID = 'loanwords';
const LEARNING_LANGUAGES = window.cosyLanguageLabels(["ru"]);
document.documentElement.setAttribute('data-learning-languages', LEARNING_LANGUAGES.join(','));

// The shared score store is the single source of truth for the setup counters.
window.COSYLoanwordScores = {
  save(result) {
    if (typeof window.COSYScores === 'undefined') return;
    window.COSYScores.save(GAME_ID, result.pairId || 'ru', 'B1-C2', result.score || 0);
    window.COSYScores.renderSetupScores(GAME_ID);
  },
};

(function applySavedTheme() {
  try {
    const theme = localStorage.getItem('cosy_theme');
    if (theme === 'dark' || theme === 'light') {
      document.documentElement.setAttribute('data-theme', theme);
      document.body.classList.toggle('lw-dark', theme === 'dark');
    }
  } catch (error) {
    // localStorage can be blocked; the light theme is the safe default.
  }
})();

const T = window.COSYGameStrings.forGame('loanwords');

function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  if (location.protocol !== 'http:' && location.protocol !== 'https:') return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {
      // Offline support is an enhancement; the game still works online.
    });
  });
}

registerServiceWorker();

const root = document.getElementById('lw-main');
startApp({ t: T, root }).catch((error) => {
  if (root) {
    root.innerHTML = `<div class="lw-card lw-stack" role="alert">
      <h1 class="lw-h2">${T('error_title', null, 'Something went wrong')}</h1>
      <p>${String(error && error.message ? error.message : error)}</p>
      <button class="lw-btn" type="button" onclick="location.reload()">${T('error_retry', null, 'Try again')}</button>
    </div>`;
  }
});
