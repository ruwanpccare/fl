const test = require('node:test');
const assert = require('node:assert');
const { words } = require('../public/numbers.js');

test('known numbers', () => {
  const cases = {
    0: 'බිංදුව', 7: 'හත', 15: 'පහළොව', 20: 'විස්ස', 21: 'විසිඑක', 100: 'එකසියය', 205: 'දෙසිය පහ',
    1000: 'එක්දහස', 2500: 'දෙදහස් පන්සියය', 10000: 'දසදහස', 25000: 'විසිපන්දහස',
    100000: 'එක්ලක්ෂය', 325000: 'තුන්ලක්ෂ විසිපන්දහස', 400009: 'හාරලක්ෂ නවය',
    999999: 'නවලක්ෂ අනූනවදහස් නවසිය අනූනවය',
  };
  for (const [n, w] of Object.entries(cases)) assert.strictEqual(words(Number(n)), w, n);
});

test('every number 0–999999 has a unique, complete name', () => {
  const seen = new Set();
  for (let n = 0; n <= 999999; n++) {
    const w = words(n);
    assert.ok(w && !w.includes('undefined'), String(n));
    seen.add(w);
  }
  assert.strictEqual(seen.size, 1000000);
});
