// 0–999,999 සංඛ්‍යා සිංහල අකුරෙන් (ලක්ෂ ක්‍රමය)
// වචන වෙනස් කිරීමට අවශ්‍ය නම් මෙම වගු පමණක් සංස්කරණය කරන්න.
(function (root) {
  const ONES = ['', 'එක', 'දෙක', 'තුන', 'හතර', 'පහ', 'හය', 'හත', 'අට', 'නවය'];
  const TEENS = ['දහය', 'එකොළහ', 'දොළහ', 'දහතුන', 'දාහතර', 'පහළොව', 'දහසය', 'දහහත', 'දහඅට', 'දහනවය'];
  const TENS = ['', '', 'විස්ස', 'තිහ', 'හතළිහ', 'පනහ', 'හැට', 'හැත්තෑව', 'අසූව', 'අනූව'];
  const TENS_JOIN = ['', '', 'විසි', 'තිස්', 'හතළිස්', 'පනස්', 'හැට', 'හැත්තෑ', 'අසූ', 'අනූ'];

  // "දහස්" / "ලක්ෂ" ට පෙර යෙදෙන ස්වරූප
  const PRE_ONES = ['', 'එක්', 'දෙ', 'තුන්', 'හාර', 'පන්', 'හය', 'හත්', 'අට', 'නව'];
  const PRE_TEENS = ['දස', 'එකොළොස්', 'දොළොස්', 'දහතුන්', 'දාහතර', 'පහළොස්', 'දහසය', 'දහහත්', 'දහඅට', 'දහනව'];

  const HUNDREDS = ['', 'එකසිය', 'දෙසිය', 'තුන්සිය', 'හාරසිය', 'පන්සිය', 'හයසිය', 'හත්සිය', 'අටසිය', 'නවසිය'];

  function underHundred(n) {
    if (n < 10) return ONES[n];
    if (n < 20) return TEENS[n - 10];
    const t = Math.floor(n / 10), u = n % 10;
    return u === 0 ? TENS[t] : TENS_JOIN[t] + ONES[u];
  }

  function prefix(n) { // 1–99
    if (n < 10) return PRE_ONES[n];
    if (n < 20) return PRE_TEENS[n - 10];
    const t = Math.floor(n / 10), u = n % 10;
    if (u === 0) return TENS_JOIN[t];
    return TENS_JOIN[t] + PRE_ONES[u];
  }

  // වචන කොටස් (tiles) ලෙස
  function parts(n) {
    if (!Number.isInteger(n) || n < 0 || n > 999999) throw new RangeError('0–999999');
    if (n === 0) return ['බිංදුව'];
    const lakh = Math.floor(n / 100000);
    const thou = Math.floor((n % 100000) / 1000);
    const hund = Math.floor((n % 1000) / 100);
    const rest = n % 100;
    const out = [];
    if (lakh) out.push(PRE_ONES[lakh] + 'ලක්ෂ' + (n % 100000 === 0 ? 'ය' : ''));
    if (thou) out.push(prefix(thou) + (n % 1000 === 0 ? 'දහස' : 'දහස්'));
    if (hund) out.push(HUNDREDS[hund] + (rest === 0 ? 'ය' : ''));
    if (rest) out.push(underHundred(rest));
    return out;
  }

  const api = { parts, words: (n) => parts(n).join(' ') };
  if (typeof module !== 'undefined') module.exports = api; else root.SinhalaNumbers = api;
})(this);
