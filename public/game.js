const { words, parts } = SinhalaNumbers;
const LIMIT = 30 * 60; // තත්පර

const LEVELS = [
  { name: 'මල් උයන', icon: '🌼', range: '100 – 999', color: '#1fa65a', min: 100, max: 999 },
  { name: 'නිල් ගඟ', icon: '🛶', range: '1,000 – 9,999', color: '#2f6fed', min: 1000, max: 9999 },
  { name: 'ඝන වනය', icon: '🐘', range: '10,000 – 99,999', color: '#d9730d', min: 10000, max: 99999 },
  { name: 'උස් කන්ද', icon: '⛰️', range: '100,000 – 999,999', color: '#7c4dff', min: 100000, max: 999999 },
  { name: 'නිධන් ගුහාව', icon: '💎', range: 'බිංදු සහිත අභියෝග', color: '#d6336c', min: 10000, max: 999999, zeros: true },
];
const SKILLS = {
  read: 'සංඛ්‍යාව කියවා හඳුනා ගැනීම',
  digits: 'ඉලක්කමෙන් ලිවීම',
  write: 'අකුරෙන් ලිවීම',
  aloud: 'හඬ නගා කියවීම',
};

const $ = (s) => document.querySelector(s);
const app = $('#app');
const fmt = (n) => n.toLocaleString('en-US');
const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = rand(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

let S = null, ticker = null;

function newNumber(level, used) {
  for (;;) {
    let n = rand(level.min, level.max);
    if (level.zeros) {
      const d = String(n).split('');
      shuffle([...d.keys()].slice(1)).slice(0, rand(2, 3)).forEach((i) => (d[i] = '0'));
      n = Number(d.join(''));
    }
    if (!used.has(n)) { used.add(n); return n; }
  }
}

// ළමයින් බහුලව කරන වැරදි: ඉලක්කම් මාරු වීම, බිංදුවේ ස්ථානය වැරදීම
function similar(n, level) {
  const s = String(n), out = new Set();
  while (out.size < 3) {
    const d = s.split('');
    const i = rand(0, d.length - 1), j = rand(0, d.length - 1);
    if (Math.random() < 0.6) [d[i], d[j]] = [d[j], d[i]];
    else d[i] = String(rand(0, 9));
    const m = Number(d.join(''));
    if (m !== n && String(m).length === s.length) out.add(m);
  }
  return [...out];
}

function buildQuestions(withAloud) {
  const used = new Set(), qs = [];
  LEVELS.forEach((level, li) => {
    const types = ['read', 'read', 'digits', 'digits', 'write', 'write'];
    if (withAloud) types.push('aloud');
    types.forEach((type) => qs.push({ level: li, type, n: newNumber(level, used) }));
  });
  return qs;
}

function uuid() {
  return ([1e7] + -1e3 + -4e3 + -8e3 + -1e11).replace(/[018]/g, (c) =>
    (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16));
}

const elapsed = () => Math.round((Date.now() - S.start) / 1000);

function tick() {
  const left = LIMIT - elapsed(), a = Math.abs(left);
  const t = `${String(Math.floor(a / 60)).padStart(2, '0')}:${String(a % 60).padStart(2, '0')}`;
  $('#hudTime').textContent = left >= 0 ? `⏱ ${t}` : `⏱ කාලය ඉක්මවා ඇත +${t}`;
  $('#hudTime').classList.toggle('over', left < 0);
}

function screen(html) { app.innerHTML = `<section class="card">${html}</section>`; window.scrollTo(0, 0); }

function home() {
  $('#hud').hidden = $('#bar').hidden = true;
  document.documentElement.style.setProperty('--level', '#7c4dff');
  screen(`
    <h1>🗺️ සංඛ්‍යා වික්‍රමය</h1>
    <p>අදියර 5ක් ජය ගෙන නිධානය සොයා ගන්න!<br>කාලය: විනාඩි 30</p>
    <p class="words">🌼 → 🛶 → 🐘 → ⛰️ → 💎</p>
    <p><input type="text" id="name" maxlength="40" placeholder="ඔබේ නම" autocomplete="off"></p>
    <p><label><input type="checkbox" id="aloud"> වැඩිහිටියෙක් ළඟ සිටී (හඬ නගා කියවීමද පරීක්ෂා කරන්න)</label></p>
    <button id="go">🚀 ආරම්භ කරමු</button>
    <div id="pending"></div>`);
  $('#go').onclick = () => {
    const name = $('#name').value.trim();
    if (!name) return $('#name').focus();
    S = { id: uuid(), name, qs: buildQuestions($('#aloud').checked), i: 0, answers: [], start: Date.now() };
    $('#hud').hidden = $('#bar').hidden = false;
    $('#hudStars').textContent = '⭐ 0';
    clearInterval(ticker); ticker = setInterval(tick, 1000); tick();
    levelIntro();
  };
  retryPending();
}

function levelIntro() {
  const li = S.qs[S.i].level, L = LEVELS[li];
  document.documentElement.style.setProperty('--level', L.color);
  $('#hudLevel').textContent = `${L.icon} අදියර ${li + 1}/5`;
  screen(`<div class="big">${L.icon}</div><h1>අදියර ${li + 1}: ${L.name}</h1><h2>${L.range}</h2><button id="next">ඉදිරියට ➜</button>`);
  $('#next').onclick = question;
}

function question() {
  const q = S.qs[S.i];
  $('#bar i').style.width = `${(S.i / S.qs.length) * 100}%`;
  const head = `<h2>ප්‍රශ්නය ${S.i + 1} / ${S.qs.length}</h2>`;
  ({ read: qRead, digits: qDigits, write: qWrite, aloud: qAloud })[q.type](q, head);
}

function qRead(q, head) {
  const opts = shuffle([q.n, ...similar(q.n, LEVELS[q.level])]);
  screen(`${head}<h2>👀 මෙම සංඛ්‍යාව නිවැරදිව කියවන වචන තෝරන්න</h2><div class="big">${fmt(q.n)}</div>
    <div class="options">${opts.map((n) => `<button data-n="${n}">${words(n)}</button>`).join('')}</div><div id="fb"></div>`);
  app.querySelectorAll('.options button').forEach((b) => (b.onclick = () => {
    const n = Number(b.dataset.n);
    app.querySelectorAll('.options button').forEach((x) => {
      x.disabled = true;
      if (Number(x.dataset.n) === q.n) x.classList.add('right');
    });
    if (n !== q.n) b.classList.add('wrong');
    record(n === q.n, words(n), words(q.n));
  }));
}

function qDigits(q, head) {
  screen(`${head}<h2>✏️ මෙය ඉලක්කමෙන් ලියන්න</h2><div class="words">${words(q.n)}</div>
    <input type="text" id="ans" inputmode="none" maxlength="9" autocomplete="off" aria-label="පිළිතුර">
    <div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 'C', 0, '⌫'].map((k) => `<button data-k="${k}">${k}</button>`).join('')}</div>
    <button id="ok" class="good">✔ පිළිතුර යවන්න</button><div id="fb"></div>`);
  const input = $('#ans');
  app.querySelectorAll('.pad button').forEach((b) => (b.onclick = () => {
    const k = b.dataset.k;
    if (k === 'C') input.value = '';
    else if (k === '⌫') input.value = input.value.slice(0, -1);
    else if (input.value.length < 9) input.value += k;
  }));
  const submit = () => {
    const raw = input.value.replace(/[,\s]/g, '');
    if (!/^\d+$/.test(raw)) return input.focus();
    input.disabled = true;
    app.querySelectorAll('.pad button, #ok').forEach((b) => (b.disabled = true));
    record(Number(raw) === q.n && !raw.startsWith('0'), raw, fmt(q.n));
  };
  $('#ok').onclick = submit;
  input.onkeydown = (e) => { if (e.key === 'Enter') submit(); };
  input.focus();
}

function qWrite(q, head) {
  const right = parts(q.n);
  const extra = new Set();
  similar(q.n, LEVELS[q.level]).forEach((m) => parts(m).forEach((p) => { if (!right.includes(p)) extra.add(p); }));
  const tiles = shuffle([...right, ...shuffle([...extra]).slice(0, 3)]);
  const picked = [];
  screen(`${head}<h2>🧩 වචන කැට පිළිවෙළට තබා අකුරෙන් ලියන්න</h2><div class="big">${fmt(q.n)}</div>
    <div class="slot" id="slot"></div>
    <div class="tiles">${tiles.map((t, i) => `<button data-i="${i}">${t}</button>`).join('')}</div>
    <button id="ok" class="good">✔ පිළිතුර යවන්න</button><div id="fb"></div>`);
  const bank = [...app.querySelectorAll('.tiles button')];
  let done = false;
  const draw = () => {
    $('#slot').innerHTML = picked.map((i) => `<button data-i="${i}">${tiles[i]}</button>`).join('');
    bank.forEach((b, i) => (b.disabled = done || picked.includes(i)));
    $('#slot').querySelectorAll('button').forEach((b) => {
      b.disabled = done;
      b.onclick = () => { picked.splice(picked.indexOf(Number(b.dataset.i)), 1); draw(); };
    });
  };
  bank.forEach((b, i) => (b.onclick = () => { picked.push(i); draw(); }));
  $('#ok').onclick = () => {
    if (!picked.length) return;
    done = true; draw(); $('#ok').disabled = true;
    const given = picked.map((i) => tiles[i]).join(' ');
    record(given === words(q.n), given, words(q.n));
  };
}

function qAloud(q, head) {
  screen(`${head}<h2>🎤 මෙම සංඛ්‍යාව හඬ නගා කියවන්න</h2><div class="big">${fmt(q.n)}</div>
    <p>වැඩිහිටියා: දරුවා කියවූ පසු පමණක් බොත්තම ඔබන්න.</p><button id="show">පිළිතුර පෙන්වන්න</button><div id="fb"></div>`);
  $('#show').onclick = () => {
    $('#show').hidden = true;
    $('#fb').innerHTML = `<div class="words">${words(q.n)}</div><div class="row">
      <button class="good" id="y">✔ නිවැරදිව කියවීය</button><button class="bad" id="no">✘ වැරදිණි</button></div>`;
    $('#y').onclick = () => record(true, 'වැඩිහිටි තක්සේරුව', words(q.n));
    $('#no').onclick = () => record(false, 'වැඩිහිටි තක්සේරුව', words(q.n));
  };
}

function record(correct, given, expected) {
  const q = S.qs[S.i];
  S.answers.push({ level: q.level + 1, skill: q.type, number: q.n, given, correct });
  $('#hudStars').textContent = `⭐ ${S.answers.filter((a) => a.correct).length}`;
  $('#fb').innerHTML = `<div class="fb">${correct ? '🎉 නියමයි! නිවැරදියි.' : `🙂 නිවැරදි පිළිතුර: <b>${esc(expected)}</b>`}</div>
    <div class="row"><button id="next">ඊළඟ ➜</button></div>`;
  $('#next').onclick = () => {
    const prev = q.level;
    S.i++;
    if (S.i >= S.qs.length) finish();
    else if (S.qs[S.i].level !== prev) levelIntro();
    else question();
  };
  $('#next').scrollIntoView({ block: 'nearest' });
}

function grade(list) {
  if (!list.length) return { text: 'පරීක්ෂා නොවීය', icon: '⚪', pct: null };
  const pct = Math.round((list.filter((a) => a.correct).length / list.length) * 100);
  if (pct >= 80) return { text: 'සාධනය වී ඇත', icon: '🟢', pct };
  if (pct >= 50) return { text: 'අර්ධ වශයෙන් සාධනය වී ඇත', icon: '🟡', pct };
  return { text: 'තවත් පුහුණුව අවශ්‍යයි', icon: '🔴', pct };
}

function finish() {
  clearInterval(ticker);
  const secs = elapsed(), A = S.answers;
  const complete = A.length === S.qs.length;
  let overall = complete ? grade(A) : { text: 'ක්‍රියාකාරකම සම්පූර්ණ නොවීය', icon: '⚪' };
  // එක් කුසලතාවක් හෝ දුර්වල නම් සමස්තය "සාධනය වී ඇත" නොවේ
  const weak = Object.keys(SKILLS).some((k) => A.some((a) => a.skill === k) && grade(A.filter((a) => a.skill === k)).pct < 80);
  if (complete && weak && overall.pct >= 80) overall = { text: 'අර්ධ වශයෙන් සාධනය වී ඇත', icon: '🟡' };
  const result = {
    sessionId: S.id, studentName: S.name, totalPlanned: S.qs.length,
    durationSeconds: secs, timeLimitSeconds: LIMIT, competency: overall.text, answers: A,
  };
  $('#hud').hidden = $('#bar').hidden = true;
  const row = (label, list) => {
    const g = grade(list);
    return `<tr><td>${label}</td><td>${list.filter((a) => a.correct).length}/${list.length}</td><td>${g.icon} ${g.text}</td></tr>`;
  };
  const skills = Object.keys(SKILLS).filter((k) => S.qs.some((q) => q.type === k));
  screen(`<h1>🏆 ${esc(S.name)}, ඔබේ ප්‍රතිඵල</h1>
    <h2>${overall.icon} ${overall.text}</h2>
    <p>මුහුණ දුන් පරීක්ෂණ: <b>${A.length}</b> | සාර්ථක: <b>${A.filter((a) => a.correct).length}</b><br>
    ගත වූ කාලය: <b>විනාඩි ${Math.floor(secs / 60)} තත්පර ${secs % 60}</b> |
    නියමිත කාලය ඉක්මවූවාද: <b>${secs > LIMIT ? 'ඔව්' : 'නැත'}</b></p>
    <table><tr><th>නිපුණතාව</th><th>ලකුණු</th><th>තත්වය</th></tr>${skills.map((k) => row(SKILLS[k], A.filter((a) => a.skill === k))).join('')}</table>
    <table><tr><th>සංඛ්‍යා පරාසය</th><th>ලකුණු</th><th>තත්වය</th></tr>${LEVELS.map((L, i) => row(`${L.icon} ${L.range}`, A.filter((a) => a.level === i + 1))).join('')}</table>
    <p id="save">💾 තැන්පත් කරමින්…</p>
    <div class="row"><button id="again">🔁 නැවත ක්‍රීඩා කරන්න</button></div>`);
  $('#again').onclick = home;
  save(result);
}

$('#quit').onclick = () => { if (confirm('ක්‍රියාකාරකම අවසන් කරන්නද?')) finish(); };

// --- තැන්පත් කිරීම: අසාර්ථක වුවහොත් browser එකේ තබා පසුව නැවත යවයි ---
const KEY = 'sankhya-pending';
const readQ = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
const writeQ = (q) => { try { localStorage.setItem(KEY, JSON.stringify(q)); } catch { /* storage නැත */ } };

async function send(result) {
  const r = await fetch('/api/results', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(result) });
  if (!r.ok) throw new Error(r.status);
}

async function save(result) {
  const el = $('#save');
  try {
    await send(result);
    el.textContent = '✅ ප්‍රතිඵල database එකේ තැන්පත් විය.';
  } catch {
    writeQ([...readQ().filter((r) => r.sessionId !== result.sessionId), result]);
    el.innerHTML = '⚠️ දැනට තැන්පත් කළ නොහැකි විය. <button class="small" id="retry">නැවත උත්සාහ කරන්න</button>';
    $('#retry').onclick = async () => {
      el.textContent = '💾 තැන්පත් කරමින්…';
      await save(result);
    };
    return;
  }
  writeQ(readQ().filter((r) => r.sessionId !== result.sessionId));
}

async function retryPending() {
  for (const r of readQ()) {
    try { await send(r); writeQ(readQ().filter((x) => x.sessionId !== r.sessionId)); } catch { return; }
  }
}

home();
