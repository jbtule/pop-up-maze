// Names and link codes are put in by the game, so iOS has nothing to undo when the device is shaken. It has to type as a box would.
import test from 'node:test';
import assert from 'node:assert/strict';
import { typed } from '../js/typing.js';

const t = (text, kind, data, from = text.length, to = from, max) => { const r = typed(text, from, to, kind, data, max); return r && [r.text, r.at]; };
test('letters go in at the caret, or over what is selected', () => {
  assert.deepEqual(t('An', 'insertText', 'n'), ['Ann', 3]);
  assert.deepEqual(t('Bn', 'insertText', 'e', 1), ['Ben', 2]);
  assert.deepEqual(t('Anna', 'insertText', 'B', 0, 4), ['B', 1]);
  assert.deepEqual(t('x', 'insertFromPaste', 'a\nb'), ['xa b', 4]);
});
test('never past the most a name can hold, and never half an emoji', () => {
  assert.deepEqual(t('abc', 'insertText', 'd', 3, 3, 3), ['abc', 3]);
  assert.deepEqual(t('ab', 'insertFromPaste', 'cdef', 2, 2, 4), ['abcd', 4]);
  assert.deepEqual(t('ab', 'insertText', '🐉', 2, 2, 3), ['ab', 2]);
});
test('deleting takes one letter, a whole emoji, a word, or what is selected', () => {
  assert.deepEqual(t('Anna', 'deleteContentBackward', null), ['Ann', 3]);
  assert.deepEqual(t('', 'deleteContentBackward', null), ['', 0]);
  assert.deepEqual(t('A👩‍👧', 'deleteContentBackward', null), ['A', 1]);
  assert.deepEqual(t('Ann Bee', 'deleteWordBackward', null), ['Ann ', 4]);
  assert.deepEqual(t('Ann Bee', 'deleteSoftLineBackward', null), ['', 0]);
  assert.deepEqual(t('Anna', 'deleteContentForward', null, 0), ['nna', 0]);
  assert.deepEqual(t('Anna', 'deleteByCut', null, 1, 3), ['Aa', 1]);
});
test('anything else is left to the browser', () => { assert.equal(t('a', 'historyUndo', null), null); assert.equal(t('a', 'insertCompositionText', 'b'), null); });
