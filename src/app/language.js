// A fresh tab starts in English regardless of the browser locale or old
// persistent preferences. An explicit choice follows the reader through
// navigation, reloads and the full-page simulator in this tab.
export function sessionLanguage() {
  try { return sessionStorage.getItem('hub_lang') === 'zh' ? 'zh' : 'en'; }
  catch { return 'en'; }
}

export function rememberLanguage(lang) {
  try { sessionStorage.setItem('hub_lang', lang === 'zh' ? 'zh' : 'en'); }
  catch { /* The active view still changes when storage is disabled. */ }
}
