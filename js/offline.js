// Sets up playing without internet. sw.js does the work. Only the published game has it: while working on the game, saved
// files would only be in the way.
const version = new URL(import.meta.url).searchParams.get('v');
export const canSave = !!version && 'serviceWorker' in navigator;
// Its address never has a version in it: the browser looks there for a newer one.
if (canSave) navigator.serviceWorker.register(new URL('sw.js', new URL('../', import.meta.url)), { type: 'module' }).catch(() => { /* the game still plays, online */ });
