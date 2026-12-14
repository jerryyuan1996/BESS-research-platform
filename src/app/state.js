/* ---------------------------------------------------------------------------
   Shared application state.

   Owns only what is genuinely global: language, theme, the investor lens, and
   the re-render hook.
   Everything else is page-local (home cockpit) or market-local (each market
   module keeps its own state object) so that adding a market never widens this
   file.

   A language choice lasts for the current tab. The theme remains persistent.
   --------------------------------------------------------------------------- */
import { sessionLanguage, rememberLanguage } from './language.js';
import { LS } from '../utils/storage.js';


/** The investor a first visit reads as. The briefing's own default, repeated here to keep the method layer out of the first load. */
export const DEFAULT_LENS = 'infraFund';

// Explicit bilingual links (including the simulator's return link) win
// over this tab's language. A copied link without lang starts in English.
const linkLanguage = new URLSearchParams(globalThis.location?.search).get('lang');
const fromLink = linkLanguage === 'en' || linkLanguage === 'zh';
if (fromLink) rememberLanguage(linkLanguage);
export const app = {
  lang: fromLink ? linkLanguage : sessionLanguage(),   // 'en' | 'zh'
  theme: LS.get('hub_theme') === 'light' ? 'light' : 'dark',
  lens: DEFAULT_LENS,
};
// Old bookmarks and preferences must not change the fund mandate.
if (LS.get('hub_lens') !== DEFAULT_LENS) LS.set('hub_lens', DEFAULT_LENS);

/* The active renderer, installed by app.js on boot. Components call
   requestRender() after mutating state; they never reach for the router or the
   page function themselves. */
let renderer = () => {};

export function setRenderer(fn){ renderer = fn; }

/* Re-render the current page in place.

   Deliberately does NOT touch scroll position. The prototype's call sites differ:
   language and theme toggles re-render and let the browser keep scrollY, tab
   switches follow with scrollTo(0, 0), and the exit-year / waterfall selectors
   capture and restore scrollY explicitly. Each call site keeps its own behaviour. */
export function requestRender(options){ renderer(options); }

export function setLang(lang){
  app.lang = lang === 'zh' ? 'zh' : 'en';
  rememberLanguage(app.lang);
  if (globalThis.location?.href && globalThis.history?.replaceState) {
    const url = new URL(location.href);
    if (url.searchParams.has('lang') && url.searchParams.get('lang') !== app.lang) {
      url.searchParams.set('lang', app.lang);
      history.replaceState(history.state, '', url);
    }
  }
}


/* "Since your last visit": two marks in this browser (briefing/since.js says
   what they mean). Raw numbers here; the briefing works out the rest. */
export function readSeen(){
  return {
    at: Number(LS.get('hub_seen_at')) || null,
    prev: Number(LS.get('hub_seen_prev')) || null,
    first: LS.get('hub_seen_first') === '1',
  };
}

export function writeSeen({ at, prev, firstVisit }){
  if (at) LS.set('hub_seen_at', String(at));
  if (prev) LS.set('hub_seen_prev', String(prev)); else LS.del('hub_seen_prev');
  if (firstVisit) LS.set('hub_seen_first', '1'); else LS.del('hub_seen_first');
}

export function toggleLang(){
  setLang(app.lang === 'en' ? 'zh' : 'en');
}
