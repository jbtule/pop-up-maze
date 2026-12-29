// Suggests adding the game to the Home Screen, for grown-ups: Safari can clear a website's saved progress after a week without a
// visit, and a game on the Home Screen is spared that. Which way a device can do it, and Safari's steps, are from sumgeon's js/install.js.

const $ = id => document.getElementById(id);
const make = (tag, set, ...inside) => { const o = Object.assign(document.createElement(tag), set); o.append(...inside); return o; };

/** How this device can add it: 'ios' (Safari on an iPhone or iPad, which only a person can tell to), 'prompt' (Chrome and the like,
    which gave us an event that asks), or null: it's on the Home Screen already, or can't be.
    env: { ua, touch (how many fingers), standalone, prompt (that event) } */
export function installWay({ ua, touch, standalone, prompt }) {
  if (standalone) return null;
  if (prompt) return 'prompt';
  const safari = /Safari\//.test(ua) && /Version\/\d/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|GSA\/|FBAN|FBAV|Instagram|Line\//.test(ua);
  return safari && (/iPhone|iPod/.test(ua) || isIPad(ua, touch)) ? 'ios' : null;
}
const isIPad = (ua, touch) => /iPad/.test(ua) || (/Macintosh/.test(ua) && touch > 1);  // an iPad says it's a Mac

/** Safari's steps: [picture, words]. From version 26 an iPhone has Share behind ⋯. */
export function iosSteps(ua, touch) {
  const v = +(/Version\/(\d+)/.exec(ua)?.[1] ?? 0), add = ['add', 'Tap "Add to Home Screen". If you don\'t see it, tap View More or scroll down.'], last = [null, v >= 26 ? 'Leave "Open as Web App" on, then tap Add.' : 'Tap Add.'];
  if (isIPad(ua, touch)) return [['share', 'Tap Share at the top of the screen.'], add, last];
  return v >= 26 ? [['more', 'Tap ⋯ by the address bar.'], ['share', 'Tap Share.'], add, last] : [['share', 'Tap Share in Safari\'s toolbar.'], add, last];
}
const ICONS = {                                          // as Safari shows them
  share: '<path d="M8 9H6.5A1.5 1.5 0 0 0 5 10.5v9A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5v-9A1.5 1.5 0 0 0 17.5 9H16M12 3v12M8 6.5 12 3l4 3.5"/>',
  more: '<circle cx="12" cy="12" r="9.5"/><path d="M7.6 12h.01M12 12h.01M16.4 12h.01"/>',
  add: '<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M12 8v8M8 12h8"/>',
};

let kept = null, changed = () => {};
globalThis.addEventListener?.('beforeinstallprompt', e => { e.preventDefault(); kept = e; changed(); });
globalThis.addEventListener?.('appinstalled', () => { kept = null; changed(); });
const env = () => ({ ua: navigator.userAgent, touch: navigator.maxTouchPoints || 0, prompt: kept, standalone: matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches || navigator.standalone === true });

// On the Home Screen it's an app, so two fingers or a double tap don't zoom it. In a browser they still can. The rest is in index.html.
if (globalThis.matchMedia && env().standalone) {
  document.querySelector('meta[name=viewport]').content += ',maximum-scale=1,user-scalable=no';
  document.documentElement.classList.add('app');
  for (const e of ['gesturestart', 'gesturechange']) addEventListener(e, g => g.preventDefault(), { passive: false });
}

/** Shows the suggestion while it can be done. "Not now" puts it away on this device for good, and it stays on the Players page.
    page: opens a page of js/linkpage.js. along(): buttons for whoever has played here, since the game on the Home Screen starts out empty. */
export function suggestHome(store, page, along) {
  changed = () => {
    const way = installWay(env()), desk = way === 'prompt' && !env().touch;
    $('home-tip').hidden = !way || store.device.get('homeHint') === 'later'; $('add-home').hidden = !way;
    $('home-go').textContent = way === 'prompt' ? (desk ? 'Install' : 'Add it') : 'Show how'; $('add-home').textContent = desk ? 'Install the game' : 'Add to Home Screen';
    $('home-tip').querySelector('b').textContent = desk ? 'Install the game to open it from its own icon.' : 'Add to Home Screen to keep progress.';
  };
  const go = () => {
    if (installWay(env()) === 'prompt') { const e = kept; kept = null; e.prompt(); Promise.resolve(e.userChoice).catch(() => {}).then(changed); changed(); return; }  // it asks only once
    const { ua, touch } = env(), steps = iosSteps(ua, touch).map(([icon, words]) => {
      const i = make('i'); if (icon) i.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[icon]}</svg>`;
      return make('li', {}, i, make('span', { textContent: words }));
    });
    const who = along();
    page('Add to Home Screen', make('p', { textContent: 'Safari can clear their progress after a week without playing. On the Home Screen it\'s kept, and the game has its own icon.' }),
      make('ol', {}, ...steps), ...(who.length ? [make('p', { textContent: 'The new one starts out empty. After adding it, come back here to bring a player along:' }), make('div', {}, ...who)] : []));
  };
  $('home-go').onclick = $('add-home').onclick = go;
  $('home-later').onclick = () => { store.device.set('homeHint', 'later'); changed(); };
  changed();
}
