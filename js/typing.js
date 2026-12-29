// Typing that iOS can't undo. Moving the device swings the stars, and iOS takes a good swing for "shake to undo": it covers the
// game with an "Undo Typing" question if anyone has typed a name since the game opened. A page can't turn that off, but iOS only
// has something to undo if it did the typing. So each letter is stopped, and put in here instead.

const GONE = { deleteContentBackward: [/.$/su], deleteContentForward: [null, /^./su], deleteWordBackward: [/\S*\s*$/u], deleteWordForward: [null, /^\s*\S*/u],
  deleteSoftLineBackward: [/.*$/su], deleteHardLineBackward: [/.*$/su], deleteSoftLineForward: [null, /^.*/su], deleteHardLineForward: [null, /^.*/su], deleteByCut: [], deleteContent: [], deleteByDrag: [] };
const one = globalThis.Intl?.Segmenter ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;  // an emoji can be several characters

/** What a text box holds after some typing: { text, at }, with the caret at `at`. Null for a kind of typing left to the browser.
    from and to: what's selected. max: the most characters it takes. */
export function typed(text, from, to, kind, data, max = Infinity) {
  let head = text.slice(0, from), tail = text.slice(to);
  if (kind in GONE) {
    const [back, on] = GONE[kind];
    if (from === to) {
      if (kind === 'deleteContentBackward' && one) head = head.slice(0, [...one.segment(head)].at(-1)?.index ?? 0); else if (back) head = head.replace(back, '');
      if (on) tail = tail.replace(on, '');
    }
    return { text: head + tail, at: head.length };
  }
  if (!['insertText', 'insertFromPaste', 'insertReplacementText'].includes(kind) || data == null) return null;
  let add = data.replace(/[\r\n]+/g, ' ');
  const room = Math.max(0, max - head.length - tail.length);
  if (add.length > room) { let fits = ''; for (const c of one ? [...one.segment(add)].map(s => s.segment) : add) { if (fits.length + c.length > room) break; fits += c; } add = fits; }
  return { text: head + add + tail, at: head.length + add.length };
}
/** Makes a text box type this way. Its oninput still runs. */
export function noUndo(box) {
  box.setAttribute('autocorrect', 'off');                 // a correction is typing too
  box.addEventListener('beforeinput', e => {
    if (!e.cancelable || e.isComposing) return;           // some keyboards build a letter from several keys: that has to be left alone
    const now = typed(box.value, box.selectionStart, box.selectionEnd, e.inputType, e.data ?? e.dataTransfer?.getData('text/plain'), box.maxLength > 0 ? box.maxLength : Infinity);
    if (!now) return;
    e.preventDefault();
    if (now.text === box.value) return;
    box.value = now.text; box.setSelectionRange(now.at, now.at);
    box.dispatchEvent(new Event('input', { bubbles: true }));
  });
  return box;
}
