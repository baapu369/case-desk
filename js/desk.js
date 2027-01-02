// Case Desk engine. Reads one chapter's data and runs it: papers, decisions, voiced scenes,
// the law desk with full bare text, and the supervisor's review.
import { CHAPTER as C, CLUES, DOCS, STEPS, REVIEW } from './data/ch1.js';
import { LAW } from './data/law.js';
import * as V from './voice.js';
import { openProgress } from './progress.js';

const $ = (s, r = document) => r.querySelector(s);
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KEY = 'caseDesk.' + C.id;
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const ms = (a) => Array.isArray(a) ? new Date(a[0], a[1], a[2], a[3] || 0, a[4] || 0).getTime() : a;
const pad = (n) => String(n).padStart(2, '0');
const PORTRAIT = { mehra: 1, sood: 1, bajaj: 1, judge: 1, ps: 1 };

// Seeded shuffle so the order of answers is mixed but stays put on reload.
function mix(arr, seed) {
  let h = 2166136261; for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { h = Math.imul(h ^ (h >>> 13), 1274126177); const j = Math.abs(h) % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// ---------- state ----------
let S;
function fresh() {
  return { done: [], cur: null, clock: ms(C.start), flags: {}, found: new Set(), marked: new Set(), read: new Set(), unlock: [], diary: [], score: {}, notes: [], sub: {}, started: false };
}
function helpers(s) {
  s.fmt = (t) => { const d = new Date(ms(t)); return `${DAYS[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]}, ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  s.fmtDay = (t) => { const d = new Date(ms(t)); return `${DAYS[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}`; };
  s.addDays = (t, n) => { const d = new Date(ms(t)); d.setDate(d.getDate() + n); return d.getTime(); };
  s.clockDay = () => { const d = new Date(s.clock); return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(); };
  return s;
}
function save() {
  const o = { ...S, found: [...S.found], marked: [...S.marked], read: [...S.read] };
  for (const k of ['fmt', 'fmtDay', 'addDays', 'clockDay']) delete o[k];
  try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { /* private mode */ }
}
function load() {
  try {
    const o = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (!o) return null;
    o.found = new Set(o.found); o.marked = new Set(o.marked); o.read = new Set(o.read);
    return helpers(o);
  } catch (e) { return null; }
}

// ---------- portraits (drawn, or a photo the player chose) ----------
function photo(k) { try { return localStorage.getItem('caseDesk.photo.' + k); } catch (e) { return null; } }
function face(k, cls = '') {
  const src = photo(k) || (PORTRAIT[k] ? `img/${k}.svg` : null);
  const name = C.cast[k] || k;
  if (!src) return `<div class="face none ${cls}" aria-hidden="true"><span>${esc(name.split(/[ ,]/).filter(Boolean).map((w) => w[0]).slice(0, 2).join(''))}</span></div>`;
  return `<div class="face ${cls}"><img src="${esc(src)}" alt="${esc(name)}"></div>`;
}

// ---------- scoring ----------
function add(cat, got, max) { const c = S.score[cat] || (S.score[cat] = [0, 0]); c[0] += got; c[1] += max; }
function addObj(got = {}, max = {}) { for (const k of new Set([...Object.keys(got), ...Object.keys(max)])) add(k, got[k] || 0, max[k] || 0); }
function note(step, text, good) { S.notes.push({ step, text, good }); }
function diary(text) { S.diary.push({ t: S.clock, text }); }
const sum = (o = {}) => Object.values(o).reduce((a, b) => a + b, 0);

// ---------- step order ----------
const byId = Object.fromEntries(STEPS.map((s) => [s.id, s]));
function timeOf(st) {
  if (st.at) return ms(st.at);
  if (st.atFlag && S.flags[st.atFlag]) return ms(S.flags[st.atFlag]) + (st.plus || 0) * 60000;
  return null;
}
function nextStep() {
  const left = STEPS.filter((st) => !S.done.includes(st.id) && (!st.when || st.when(S)));
  if (!left.length) return null;
  if (timeOf(left[0]) == null) return left[0];
  let best = null;
  for (const st of left) { const t = timeOf(st); if (t == null) break; if (!best || t < timeOf(best)) best = st; }
  return best;
}
function finish(id) {
  if (!S.done.includes(id)) S.done.push(id);
  S.cur = null; S.sub = {};
  save(); go();
}
function go() {
  let st = S.cur ? byId[S.cur] : nextStep();
  while (st && st.when && !st.when(S)) { S.done.push(st.id); S.cur = null; st = nextStep(); }
  if (!st) return;
  if (S.cur !== st.id) {
    S.cur = st.id; S.sub = {};
    const t = timeOf(st); if (t && t > S.clock) S.clock = t;
    save();
  }
  view = 'step'; render();
}

// ---------- rendering ----------
let view = 'step';
let openDoc = null;
let played = ''; // key of the last thing voiced, so a re-render does not replay it

const txt = (v) => (typeof v === 'function' ? v(S) : v);
const who = (k) => C.cast[k] || k;

function lawChip(k) { const L = LAW[k]; return `<button class="chip" data-law="${k}">${esc(L.t)}${L.old && L.old !== 'new' && !/Court|Bench|J$|JJ$|Constitution|savings|added/.test(L.old) ? ` <span>${esc(L.old)}</span>` : ''}</button>`; }
function strip(keys = []) {
  if (!keys.length) return '';
  return `<div class="strip" aria-label="Sections under discussion"><span class="lbl">In play <i>tap one for old beside new</i></span>${keys.map(lawChip).join('')}</div>`;
}

function deadline() {
  const f = S.flags;
  if (f.fled) return { t: 'Accused abroad', bad: true };
  if (f.released) return { t: 'Accused released', bad: true };
  if (f.remandAt) return { t: `Charge sheet due by ${S.fmtDay(S.addDays(f.remandAt, 89))}` };
  if (f.arrested && f.arrestAt) return { t: `Produce before Magistrate by ${S.fmt(ms(f.arrestAt) + 86400000)}`, hot: true };
  if (S.found.has('flight')) return { t: 'Bajaj flies Fri 16 Jan, 03:15', hot: true };
  if (f.registered) return { t: 'Case registered' };
  return { t: 'Complaint received Thu 8 Jan' };
}

function header() {
  const d = deadline();
  $('#clock').textContent = S.fmt(S.clock);
  $('#due').textContent = d.t;
  $('#due').className = 'due' + (d.hot ? ' hot' : '') + (d.bad ? ' bad' : '');
  $('#chap').textContent = `Chapter ${C.no} · ${C.stage}`;
  const p = $('#pause');
  p.textContent = V.paused() ? 'Resume' : 'Pause';
  p.setAttribute('aria-pressed', V.paused());
  p.disabled = !V.ready();
}

function tray() {
  const docs = Object.entries(DOCS).filter(([k, d]) => !d.hidden || S.unlock.includes(k));
  $('#tray').innerHTML = `<h2>The file</h2><ul class="docs">${docs.map(([k, d]) => {
    const n = [...S.marked].filter((m) => m.startsWith(k + ':')).length;
    return `<li><button data-doc="${k}" class="${openDoc === k ? 'on' : ''}"><b>${esc(d.title)}</b><span>${esc(d.kind)} · ${esc(d.date)}${S.read.has(k) ? '' : ' · <i>unread</i>'}${n ? ` · ${n} flagged` : ''}</span></button></li>`;
  }).join('')}</ul><button class="lawbtn" data-law="*">Law desk: full bare text</button>
  <h2 class="cast">The people</h2><ul class="castlist">${['mehra', 'ps', 'bajaj', 'sood', 'judge'].map((k) => `<li>${face(k, 'sm')}<span>${esc(C.cast[k])}<i>${esc(C.roles[k])}</i></span></li>`).join('')}</ul>`;
}

function notes() {
  const flagged = [...S.marked].map((m) => { const clue = CLUES[m.split(':')[1]]; return clue ? `<li>${esc(clue.label)}</li>` : ''; }).join('');
  const others = [...S.marked].filter((m) => !CLUES[m.split(':')[1]]).length;
  $('#notes').innerHTML = `<h2>Case notes</h2>${flagged ? `<ul class="flags">${flagged}</ul>` : '<p class="muted">Nothing flagged yet. Click a line in any paper to flag it.</p>'}${others ? `<p class="muted">${others} other line${others > 1 ? 's' : ''} flagged.</p>` : ''}
  <h2>Case diary</h2>${S.diary.length ? `<ol class="diary">${S.diary.map((d) => `<li><time>${esc(S.fmt(d.t))}</time>${esc(d.text)}</li>`).join('')}</ol>` : '<p class="muted">No entries yet.</p>'}`;
}

function docHTML(k) {
  const d = DOCS[k];
  let i = 0;
  const body = d.html.replace(/\[\[([^|\]]+)\|([\s\S]*?)\]\]/g, (_, id, t) => {
    const key = id === '~' ? `${k}:~${i++}` : `${k}:${id}`;
    return `<span class="ln${S.marked.has(key) ? ' fl' : ''}" data-mark="${key}" tabindex="0" role="button" aria-pressed="${S.marked.has(key)}">${t}</span>`;
  }).replace(/\{\{rc\}\}/g, C.rc);
  return `<div class="docbar"><button class="back" data-back>Back to the case</button><span>${esc(d.kind)} · ${esc(d.date)}</span></div><article class="paper">${body}</article><p class="hint">Click a line to flag it. Click again to clear it.</p>`;
}

function voiceBanner() {
  if (!V.prefsGet().on || S.sub.noBanner) return '';
  if (!V.ready()) return `<div class="banner"><p>This browser cannot speak, so the case runs as text.</p><button class="ghost" data-set>Voice settings</button></div>`;
  if (!V.fallback() || V.prefsGet().hideTip) return '';
  return `<div class="banner"><p>The voices use this device's own English voice. Indian English voices sound best: on a tablet or phone, add English (India) in the device's text-to-speech settings, then reopen the case. On a computer, Microsoft Edge has them.</p><button class="ghost" data-set>Choose voices</button> <button class="ghost" data-nobanner="1">Hide this</button></div>`;
}

function stage() {
  const el = $('#stage');
  if (view === 'doc' && openDoc) { el.innerHTML = docHTML(openDoc); el.scrollTop = 0; return; }
  if (!S.started) { el.innerHTML = cover(); return; }
  const st = byId[S.cur];
  if (!st) { el.innerHTML = ''; return; }
  let body = R[st.type](st);
  // a question: a button by it that opens only the sections it turns on, new law beside old
  if (ASKS.has(st.type)) { const ks = qKeys(st); if (ks.length) { const btn = `<button class="qlaw ghost" data-lawset="${ks.join(',')}">Old and new sections for this question</button>`; body = body.includes('</h2>') ? body.replace('</h2>', '</h2>' + btn) : body.replace('<p class="cue">', btn + '<p class="cue">'); } }
  el.innerHTML = voiceBanner() + strip(inPlay(st)) + body;
  after(st);
}
const ASKS = new Set(['choose', 'check', 'pick', 'calc', 'draft', 'court']);
// the sections a question turns on: this round's first (in court), then the step's; sections with old and new text first
function qKeys(st) {
  const r = st.type === 'court' && st.rounds[S.sub.r || 0] ? st.rounds[S.sub.r || 0].law || [] : [];
  const ks = [...new Set([...r, ...(st.law || [])])].filter((k) => LAW[k]);
  return [...ks.filter((k) => LAW[k].pair), ...ks.filter((k) => !LAW[k].pair)];
}
function inPlay(st) {
  const k = [...(st.law || [])];
  if (st.type === 'court' && st.rounds[S.sub.r || 0]) for (const x of st.rounds[S.sub.r || 0].law || []) if (!k.includes(x)) k.push(x);
  return k;
}

function render() { header(); tray(); notes(); stage(); }

// ---------- views per step type ----------
const R = {};

function cover() {
  return `<div class="cover">
    <div class="folder">
      <div class="tab">${esc(C.rc)}</div>
      <p class="k">Central Bureau of Investigation · Bank Securities and Fraud Branch, Mumbai</p>
      <h1>${esc(C.title)}</h1>
      <p class="case">${esc(C.caseName)} · ₹212.64 crore</p>
      <div class="red">SECRET</div>
      <div class="faces">${['mehra', 'bajaj', 'sood'].map((k) => face(k, 'md')).join('')}</div>
      <p>A bank fraud complaint has reached your desk. Over four days you will register the case, choose your first moves, make an arrest and defend it before a Magistrate. Every choice goes into the case diary, and the accused's counsel will read all of it.</p>
      <p class="muted">Chapter ${C.no}: ${esc(C.stage)}. The people and the case are made up. The law is real and current as of December 2026. ${!V.ready() ? 'This browser cannot speak, so the case runs as text.' : V.hasIndian() ? 'Voices are on.' : "Voices are on, in this device's own English voice."}</p>
      <button class="primary" id="begin">${S.done.length ? 'Resume the case' : 'Open the file'}</button>
      ${S.done.length ? '<button class="ghost" id="restart">Start over</button>' : ''}
    </div></div>`;
}

function words(t, n = -1) {
  // Split a line into word spans so the spoken word can be lit up.
  let i = 0;
  return t.split(/(\s+)/).map((w) => { const s = i; i += w.length; return /\s/.test(w) ? w : `<span class="w" data-at="${s}">${esc(w)}</span>`; }).join('');
}

function lineHTML(w, t, cls = '') {
  return `<div class="line ${w === 'you' ? 'me' : ''} ${w === 'judge' ? 'bench' : ''} ${cls}"><b>${esc(who(w))}</b><p>${esc(t)}</p></div>`;
}

function speaker(w, t, id) {
  return `<div class="speaker ${w === 'you' ? 'me' : ''}" id="${id}">
    ${w === 'you' ? '<div class="face none big"><span>You</span></div>' : face(w, 'big')}
    <div class="said"><b>${esc(who(w))}</b>${C.roles[w] ? `<i>${esc(C.roles[w])}</i>` : ''}<p class="sub">${words(t)}</p></div></div>`;
}

function controls(more, endAct, endLabel) {
  const v = V.ready();
  return `<div class="act">${more ? `<button class="primary" data-act="more">${v ? 'Next line' : 'Continue'}</button>` : `<button class="primary" data-act="${endAct}">${endLabel}</button>`}
    ${v ? '<button class="ghost" data-act="replay">Hear it again</button>' : ''}
    ${more ? '<button class="ghost" data-act="all">Show all</button>' : ''}</div>`;
}

R.scene = (st) => {
  const lines = txt(st.lines);
  const n = Math.min(S.sub.n || 1, lines.length);
  const prev = lines.slice(0, n - 1);
  const [w, t] = lines[n - 1];
  const more = n < lines.length;
  return `<div class="scene">
    <p class="slug">${esc(txt(st.place) || '')} · ${esc(S.fmt(S.clock))}</p>
    ${prev.length ? `<div class="log">${prev.map(([a, b]) => lineHTML(a, b)).join('')}</div>` : ''}
    ${speaker(w, t, 'now')}
    ${controls(more, 'endscene', 'Go on')}
  </div>`;
};

R.desk = (st) => {
  const unread = st.docs.filter((d) => !S.read.has(d)).length;
  return `<div class="panel">
    <h2>${esc(st.head)}</h2><p>${esc(st.text)}</p>
    <ul class="docgrid">${st.docs.map((k) => `<li><button data-doc="${k}" class="papercard${S.read.has(k) ? ' rd' : ''}"><b>${esc(DOCS[k].title)}</b><span>${esc(DOCS[k].kind)} · about ${DOCS[k].read} min</span>${S.read.has(k) ? '<em>Read</em>' : ''}</button></li>`).join('')}</ul>
    <div class="act"><button class="primary" data-act="advance">${esc(st.button)}</button><span class="muted">${unread ? `${unread} paper${unread > 1 ? 's' : ''} unread. You can still decide.` : 'All papers read.'}</span></div>
  </div>`;
};

const verdict = (k) => ({ good: 'Sound', part: 'Partly right', bad: 'Wrong' }[k]);

function remark(text) {
  return `<div class="remark">${face('mehra', 'sm')}<div><b>DIG Mehra</b><p id="fbtxt">${words(text)}</p></div></div>`;
}

R.choose = (st) => {
  const pick = S.sub.pick;
  const opts = mix(st.options, st.id);
  if (!pick) {
    return `<div class="panel"><p class="slug">${esc(S.fmt(S.clock))}</p><h2>${esc(st.head)}</h2><p id="ask">${esc(txt(st.text))}</p>
    <div class="opts">${opts.map((o) => `<button class="opt" data-pick="${o.id}">${esc(o.text)}</button>`).join('')}</div></div>`;
  }
  const o = st.options.find((x) => x.id === pick);
  const best = Math.max(...st.options.map((x) => sum(x.score)));
  const k = sum(o.score) >= best ? 'good' : sum(o.score) > 0 ? 'part' : 'bad';
  return `<div class="panel"><h2>${esc(st.head)}</h2>
    <div class="opts">${opts.map((x) => `<div class="opt done${x.id === pick ? ' me ' + k : ''}">${esc(x.text)}</div>`).join('')}</div>
    <div class="fb ${k}"><b>${verdict(k)}</b></div>${remark(o.fb)}
    <div class="act"><button class="primary" data-act="next">Continue</button></div></div>`;
};

R.pick = (st) => {
  const sel = S.sub.sel || [];
  const opts = mix(st.options, st.id);
  if (!S.sub.ok) {
    return `<div class="panel"><p class="slug">${esc(S.fmt(S.clock))}</p><h2>${esc(st.head)}</h2><p>${esc(st.text)}</p>
    <div class="opts">${opts.map((o) => `<button class="opt tick${sel.includes(o.id) ? ' sel' : ''}" data-tog="${o.id}" aria-pressed="${sel.includes(o.id)}">${esc(o.text)}</button>`).join('')}</div>
    <div class="act"><button class="primary" data-act="confirm" ${sel.length === st.max ? '' : 'disabled'}>Commit the team</button><span class="muted">${sel.length} of ${st.max} chosen</span></div></div>`;
  }
  const ok = sel.every((x) => st.best.includes(x));
  return `<div class="panel"><h2>${esc(st.head)}</h2>
    <div class="opts">${opts.map((o) => {
      const me = sel.includes(o.id), good = st.best.includes(o.id);
      const k = me ? (good ? 'good' : 'bad') : (good ? 'miss' : '');
      return `<div class="opt done ${k}">${esc(o.text)}${k === 'miss' ? '<em>You left this out</em>' : ''}</div>`;
    }).join('')}</div>
    <div class="fb ${ok ? 'good' : 'part'}"><b>${ok ? 'Sound' : 'Partly right'}</b></div>${remark(st.fb)}
    <div class="act"><button class="primary" data-act="next">Continue</button></div></div>`;
};

R.check = (st) => {
  const sel = S.sub.sel || [];
  const opts = mix(st.options, st.id);
  if (!S.sub.ok) {
    return `<div class="panel"><p class="slug">${esc(S.fmt(S.clock))}</p><h2>${esc(st.head)}</h2><p>${esc(txt(st.text))}</p>
    <div class="opts">${opts.map((o) => `<button class="opt tick${sel.includes(o.id) ? ' sel' : ''}" data-tog="${o.id}" aria-pressed="${sel.includes(o.id)}">${esc(o.text)}</button>`).join('')}</div>
    <div class="act"><button class="primary" data-act="confirm" ${sel.length ? '' : 'disabled'}>Done</button><span class="muted">Tick all that apply</span></div></div>`;
  }
  const right = st.options.filter((o) => o.ok).map((o) => o.id);
  const hits = sel.filter((x) => right.includes(x)).length, wrong = sel.filter((x) => !right.includes(x)).length;
  return `<div class="panel"><h2>${esc(st.head)}</h2>
    <div class="opts">${opts.map((o) => {
      const me = sel.includes(o.id);
      const k = me ? (o.ok ? 'good' : 'bad') : (o.ok ? 'miss' : '');
      const why = me && !o.ok ? `<em>${esc(o.why)}</em>` : (k === 'miss' ? '<em>You left this out</em>' : '');
      return `<div class="opt done ${k}">${esc(o.text)}${why}</div>`;
    }).join('')}</div>
    <div class="fb ${hits === right.length && !wrong ? 'good' : 'part'}"><b>${hits} of ${right.length} steps done${wrong ? `, ${wrong} wrong` : ''}</b></div>
    <div class="act"><button class="primary" data-act="next">Continue</button></div></div>`;
};

function fillDoc(st, sel, checked) {
  const extra = st.fill ? st.fill(S) : {};
  return st.doc.replace(/\{\{(\w+)\}\}/g, (_, k) => {
    if (k === 'rc') return esc(C.rc);
    if (extra[k] != null) return `<b>${esc(extra[k])}</b>`;
    const b = st.blanks[k];
    if (!b) return '';
    if (checked) return `<span class="blank ${sel[k] === b.opts[0] ? 'good' : 'bad'}">${esc(sel[k] || '(blank)')}</span>`;
    return `<select class="blank" id="b-${k}" data-blank="${k}"><option value="">Choose…</option>${mix(b.opts, st.id + k).map((o) => `<option${sel[k] === o ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
  });
}

R.draft = (st) => {
  const sel = S.sub.sel || {};
  const keys = Object.keys(st.blanks);
  if (!S.sub.ok) {
    return `<div class="panel"><p class="slug">${esc(S.fmt(S.clock))}</p><h2>${esc(st.head)}</h2><p>${esc(st.text)}</p>
    <article class="paper form">${fillDoc(st, sel, false)}</article>
    <div class="act"><button class="primary" data-act="confirm" ${keys.every((k) => sel[k]) ? '' : 'disabled'}>Sign and submit</button><span class="muted">${keys.filter((k) => sel[k]).length} of ${keys.length} filled</span></div></div>`;
  }
  const wrong = keys.filter((k) => sel[k] !== st.blanks[k].opts[0]);
  return `<div class="panel"><h2>${esc(st.head)}</h2>
    <article class="paper form">${fillDoc(st, sel, true)}</article>
    <div class="fb ${wrong.length ? 'part' : 'good'}"><b>${wrong.length ? `${keys.length - wrong.length} of ${keys.length} right` : 'Clean draft'}</b>
    ${wrong.map((k) => `<p><b>Should read:</b> ${esc(st.blanks[k].opts[0])}. ${esc(st.blanks[k].fix)}</p>`).join('') || '<p>Every particular is right.</p>'}</div>
    <div class="act"><button class="primary" data-act="next">Continue</button></div></div>`;
};

// The court as one running transcript; lines are voiced in order and the replies appear after.
function courtLines(st) {
  const out = [...st.intro];
  for (const e of S.sub.log || []) out.push(...e);
  const r = S.sub.r || 0;
  if (!S.sub.ended && r < st.rounds.length) out.push(['sood', st.rounds[r].say]);
  return out;
}
R.court = (st) => {
  const lines = courtLines(st);
  const heard = V.ready() ? Math.min(S.sub.heard || 0, lines.length) : lines.length;
  const cur = Math.min(heard, lines.length - 1);
  const r = S.sub.r || 0;
  const round = st.rounds[r];
  let tail = '';
  const allHeard = heard >= lines.length;
  if (allHeard) {
    if (S.sub.ended || r >= st.rounds.length) tail = `<div class="act"><button class="primary" data-act="endcourt">${S.flags.released ? 'Leave the court' : 'Court rises'}</button></div>`;
    else tail = `<p class="cue">Your reply:</p><div class="opts">${mix(round.options.filter((o) => !o.when || o.when(S)), st.id + r).map((o) => `<button class="opt" data-reply="${o.id}">${esc(o.text)}</button>`).join('')}</div>`;
  } else tail = controls(true, '', '').replace('data-act="more"', 'data-act="courtnext"').replace(/<button class="ghost" data-act="all">Show all<\/button>/, '<button class="ghost" data-act="courtall">Skip to my reply</button>');
  const shown = allHeard ? lines : lines.slice(0, cur);
  const last = allHeard ? null : lines[cur];
  return `<div class="scene court"><p class="slug">${esc(st.place)} · ${esc(S.fmt(S.clock))}</p>
    <div class="bench-row">${face('judge', 'md')}${face('sood', 'md')}</div>
    <div class="log">${(allHeard ? shown.slice(0, -1) : shown).map(([w, t]) => lineHTML(w, t)).join('')}</div>
    ${allHeard ? speaker(...lines[lines.length - 1], 'now') : speaker(last[0], last[1], 'now')}
    ${tail}</div>`;
};

R.calc = (st) => {
  const ans = S.sub.ans || {};
  return `<div class="panel"><h2>${esc(st.head)}</h2><p id="ask">${esc(txt(st.text))}</p>
    ${st.qs.map((q) => {
      const right = q.right(S); const a = ans[q.id];
      return `<div class="q"><p><b>${esc(q.q)}</b></p><div class="opts row">${mix(q.opts(S), st.id + q.id).map((o) => {
        const k = a ? (o === right ? 'good' : (o === a ? 'bad' : '')) : '';
        return a ? `<div class="opt done ${k}">${esc(o)}</div>` : `<button class="opt" data-ans="${q.id}" data-v="${esc(o)}">${esc(o)}</button>`;
      }).join('')}</div>${a ? `<div class="fb ${a === right ? 'good' : 'bad'}"><b>${a === right ? 'Right' : 'Wrong'}</b><p>${esc(q.fix)}</p></div>` : ''}</div>`;
    }).join('')}
    <div class="act"><button class="primary" data-act="next" ${st.qs.every((q) => ans[q.id]) ? '' : 'disabled'}>Continue</button></div></div>`;
};

function reviewData() {
  const avail = Object.entries(CLUES).filter(([, c]) => !DOCS[c.doc].hidden || S.unlock.includes(c.doc));
  const got = avail.filter(([id]) => S.found.has(id));
  const sc = JSON.parse(JSON.stringify(S.score));
  sc.evidence = sc.evidence || [0, 0];
  sc.evidence[0] += got.length; sc.evidence[1] += avail.length;
  if (S.flags.fled) { sc.foresight = sc.foresight || [0, 0]; sc.foresight[1] += 4; }
  const cats = Object.keys(REVIEW.cats).filter((k) => sc[k] && sc[k][1] > 0);
  const pct = (k) => Math.max(0, Math.min(100, Math.round((100 * sc[k][0]) / sc[k][1])));
  let all = Math.round(cats.reduce((a, k) => a + pct(k), 0) / (cats.length || 1));
  if (S.flags.fled || S.flags.released) all = Math.min(all, 40);
  let grade = all >= 85 ? 'Commendation' : all >= 65 ? 'Satisfactory' : all >= 45 ? 'Needs improvement' : 'Adverse remarks';
  let lead;
  if (S.flags.fled) { grade = 'Adverse remarks'; lead = 'The main accused left the country on the fourth night. Everything else in this file is now a request to another government.'; }
  else if (S.flags.released) { grade = 'Adverse remarks'; lead = 'The court released the accused on the first point Sood raised. The arrest was lawful in substance and lost on paper.'; }
  else lead = S.flags.pc >= 7 ? `The accused is in police custody for ${S.flags.pc} days on specific grounds the court accepted.` : S.flags.pc ? `The court gave only ${S.flags.pc} days of police custody.` : 'The court refused police custody. He is in judicial custody.';
  return { avail, cats, pct, all, grade, lead, missed: avail.filter(([id]) => !S.found.has(id)), bad: S.notes.filter((n) => !n.good) };
}
R.review = () => {
  const d = reviewData();
  return `<div class="panel review"><article class="paper memo">
    <div class="lh"><b>CENTRAL BUREAU OF INVESTIGATION</b><span>Office of the DIG, Bank Securities and Fraud Branch, Mumbai</span></div>
    <p class="ref">Supervisory note · ${esc(C.rc)} · ${esc(S.fmtDay(S.clock))}</p>
    <p class="grade">${esc(d.grade)}<span>${d.all} / 100</span></p>
    <p id="ask">${esc(d.lead)}</p>
    <table class="t sc">${d.cats.map((k) => `<tr><td>${esc(REVIEW.cats[k])}</td><td><div class="bar"><i style="width:${d.pct(k)}%"></i></div></td><td>${d.pct(k)}</td></tr>`).join('')}</table>
    ${d.bad.length ? `<h3>Where the file is weak</h3><ol>${d.bad.map((n) => `<li>${esc(n.text)}</li>`).join('')}</ol>` : '<h3>No weak points recorded.</h3>'}
    ${d.missed.length ? `<h3>What you did not flag</h3><ul>${d.missed.map(([, c]) => `<li>${esc(c.label)}</li>`).join('')}</ul>` : ''}
    <h3>For the next stage</h3><ul>${REVIEW.carry.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
    <p class="sign">${esc(REVIEW.by)}</p>
  </article>
  <div class="act"><button class="primary" id="restart">Play the chapter again</button><span class="muted">Chapter 2, investigation and the charge sheet, follows from this file.</span></div></div>`;
};

// ---------- voice after each render ----------
function lightWord(el, at) {
  if (!el) return;
  let hit = null;
  for (const w of el.querySelectorAll('.w')) { if (+w.dataset.at <= at) hit = w; else break; }
  for (const w of el.querySelectorAll('.w.on')) w.classList.remove('on');
  if (hit) { hit.classList.add('on'); hit.scrollIntoView?.({ block: 'nearest' }); }
}
function voice(key, text, w, el, then) {
  if (!V.ready() || played === key) return;
  played = key;
  header();
  V.say(text, w, (at) => lightWord(el, at)).then((ok) => { header(); if (ok && then) then(); });
}
function after(st) {
  if (view !== 'step') return;
  const now = $('#now .sub');
  if (st.type === 'scene') {
    const lines = txt(st.lines); const n = Math.min(S.sub.n || 1, lines.length);
    voice(`${st.id}:${n}`, lines[n - 1][1], lines[n - 1][0], now, () => {
      if (S.cur !== st.id) return;
      if (n < lines.length) setTimeout(() => { if (S.cur === st.id && (S.sub.n || 1) === n) { S.sub.n = n + 1; save(); stage(); } }, 450);
    });
  } else if (st.type === 'court') {
    const lines = courtLines(st); const h = S.sub.heard || 0;
    if (h < lines.length) {
      voice(`${st.id}:${h}:${lines.length}`, lines[h][1], lines[h][0], now, () => {
        if (S.cur !== st.id) return;
        setTimeout(() => { if (S.cur === st.id && (S.sub.heard || 0) === h) { S.sub.heard = h + 1; save(); stage(); } }, 350);
      });
    }
  } else if (st.type === 'review') {
    const d = reviewData();
    voice(`${st.id}:lead`, `${d.grade}. ${d.lead}`, 'mehra', $('#ask'));
  } else {
    const fb = $('#fbtxt');
    if (fb) voice(`${st.id}:fb`, fb.textContent, 'mehra', fb);
    else if ($('#ask')) voice(`${st.id}:ask`, `${st.head}. ${$('#ask').textContent}`, 'narrator', null);
  }
}

// ---------- actions ----------
function resolveChoose(st, id) {
  const o = st.options.find((x) => x.id === id);
  const max = {};
  for (const x of st.options) for (const [k, v] of Object.entries(x.score || {})) max[k] = Math.max(max[k] || 0, v);
  addObj(o.score, max);
  const best = Math.max(...st.options.map((x) => sum(x.score)));
  note(st.id, sum(o.score) >= best ? st.head : `${st.head} ${o.fb}`, sum(o.score) >= best);
  if (st.on) st.on(S, o);
  if (st.diary) diary(st.diary(o, S));
  S.sub.pick = id;
}
function resolvePick(st, sel) {
  const got = {}, max = {};
  for (const o of st.options) for (const [k, v] of Object.entries(o.score || {})) {
    if (sel.includes(o.id)) got[k] = (got[k] || 0) + v;
    if (st.best.includes(o.id)) max[k] = (max[k] || 0) + Math.max(0, v);
  }
  addObj(got, max);
  const ok = sel.every((x) => st.best.includes(x));
  note(st.id, ok ? st.head : st.fb, ok);
  if (st.on) st.on(S, sel);
  diary('First moves: ' + sel.map((x) => st.options.find((o) => o.id === x).text.replace(/\.$/, '')).join('; ') + '.');
}
function resolveCheck(st, sel) {
  const right = st.options.filter((o) => o.ok).map((o) => o.id);
  const hits = sel.filter((x) => right.includes(x)).length;
  const wrong = sel.filter((x) => !right.includes(x));
  add(st.cat || 'legal', Math.max(0, hits - wrong.length), right.length);
  const ok = hits === right.length && !wrong.length;
  if (!ok) {
    const missed = st.options.filter((o) => o.ok && !sel.includes(o.id)).map((o) => o.text.replace(/\.$/, ''));
    const w = st.options.filter((o) => wrong.includes(o.id)).map((o) => o.why);
    note(st.id, [missed.length ? `${st.head}: you left out: ${missed.join('; ')}.` : '', ...w].filter(Boolean).join(' '), false);
  } else note(st.id, st.head, true);
  if (st.on) st.on(S, ok, sel);
  if (st.diary) diary(st.diary(S));
}
function resolveDraft(st, sel) {
  for (const k of Object.keys(st.blanks)) {
    const b = st.blanks[k]; const ok = sel[k] === b.opts[0];
    add(b.cat || 'draft', ok ? 1 : 0, 1);
    if (!ok) note(st.id, `${st.head}: ${b.fix}`, false);
  }
  diary(st.id === 'fir' ? `FIR registered as ${C.rc}.` : 'Remand application filed.');
}
function resolveReply(st, id) {
  const r = S.sub.r || 0;
  const round = st.rounds[r];
  const o = round.options.find((x) => x.id === id);
  const res = round.rule(S, o);
  addObj(res.score, round.max);
  if (sum(res.score) < sum(round.max)) note(st.id, `At the remand hearing, Sood said: "${round.say.slice(0, 90)}…" Your answer was "${o.text}" The court: ${res.judge}`, false);
  const entry = [['sood', round.say], ['you', o.text]];
  if (res.sood) entry.push(['sood', res.sood]);
  entry.push(['judge', res.judge]);
  const before = courtLines(st).length; // lines heard so far, including Sood's question
  S.sub.log = [...(S.sub.log || []), entry];
  S.sub.r = r + 1;
  if (res.lose) { S.flags.released = true; S.sub.ended = true; }
  S.sub.heard = before; // Sood's question was already heard; voice the reply onward
}

function togglePause() {
  if (V.paused()) V.resume(); else if (V.speaking()) V.pause();
  header();
}

document.addEventListener('click', (e) => {
  const t = e.target.closest('button, [data-mark]');
  if (!t) return;
  const st = S.cur ? byId[S.cur] : null;
  if (t.id === 'pause') { togglePause(); return; }
  if (t.id === 'settings' || t.hasAttribute('data-set')) { openSettings(); return; }
  if (t.dataset.nobanner) { V.prefsSet({ hideTip: true }); render(); return; }
  if (t.id === 'progress') { openProgress(() => { save(); if (V.speaking()) { V.pause(); header(); } }); return; }
  if (t.id === 'begin') { S.started = true; save(); go(); return; }
  if (t.id === 'restart') {
    if (S.done.length && S.cur !== 'review' && t.dataset.sure !== '1') { t.dataset.sure = '1'; t.textContent = 'Click again to clear your progress'; return; }
    V.stop(); localStorage.removeItem(KEY); S = helpers(fresh()); S.started = true; played = ''; save(); view = 'step'; openDoc = null; go(); return;
  }
  if (t.dataset.doc) {
    const k = t.dataset.doc;
    V.stop();
    if (!S.read.has(k)) { S.read.add(k); if (S.cur === 'read1' || S.cur === 'read2') S.clock += DOCS[k].read * 60000; save(); }
    openDoc = k; view = 'doc'; render(); $('#stage').focus(); showPane('stage'); return;
  }
  if (t.hasAttribute('data-back')) { view = 'step'; openDoc = null; render(); return; }
  if (t.dataset.mark) { toggleMark(t); return; }
  if (t.dataset.lawset) { openLawSet(t.dataset.lawset.split(','), st && (st.type === 'court' ? 'the reply in court' : st.head)); return; }
  if (t.dataset.law) { openLaw(t.dataset.law); return; }
  if (t.dataset.close) { closeDlg(t.closest('dialog')); return; }
  if (t.dataset.test) { V.test(t.dataset.test); return; }
  if (t.dataset.clearphoto) { try { localStorage.removeItem('caseDesk.photo.' + t.dataset.clearphoto); } catch (er) { /* none */ } paintSettings(); render(); return; }
  if (!st) return;
  const a = t.dataset.act;
  if (a === 'more') { V.stop(); S.sub.n = (S.sub.n || 1) + 1; save(); stage(); return; }
  if (a === 'all') { V.stop(); S.sub.n = 99; played = `${st.id}:${txt(st.lines).length}`; save(); stage(); return; }
  if (a === 'replay') { played = ''; V.stop(); stage(); return; }
  if (a === 'courtnext') { V.stop(); S.sub.heard = (S.sub.heard || 0) + 1; save(); stage(); return; }
  if (a === 'courtall') { V.stop(); S.sub.heard = 999; save(); stage(); return; }
  if (a === 'endscene') { V.stop(); if (st.on) st.on(S); if (st.diary) diary(st.diary(S)); finish(st.id); return; }
  if (a === 'advance' || a === 'next') { V.stop(); finish(st.id); return; }
  if (t.dataset.pick && st.type === 'choose') { V.stop(); resolveChoose(st, t.dataset.pick); save(); render(); return; }
  if (t.dataset.tog) {
    const sel = S.sub.sel || (S.sub.sel = []);
    const i = sel.indexOf(t.dataset.tog);
    if (i >= 0) sel.splice(i, 1); else if (st.type !== 'pick' || sel.length < st.max) sel.push(t.dataset.tog);
    save(); stage(); return;
  }
  if (a === 'confirm') {
    V.stop();
    if (st.type === 'pick') resolvePick(st, S.sub.sel);
    if (st.type === 'check') resolveCheck(st, S.sub.sel);
    if (st.type === 'draft') resolveDraft(st, S.sub.sel);
    S.sub.ok = true; save(); render(); return;
  }
  if (t.dataset.reply) { V.stop(); resolveReply(st, t.dataset.reply); save(); render(); return; }
  if (a === 'endcourt') { V.stop(); if (st.on) st.on(S); diary(S.flags.released ? 'Remand refused; arrest held illegal; A-2 released.' : S.flags.pc ? `A-2 remanded to CBI custody for ${S.flags.pc} days.` : 'A-2 remanded to judicial custody for 14 days.'); finish(st.id); return; }
  if (t.dataset.ans) {
    const q = st.qs.find((x) => x.id === t.dataset.ans);
    const ans = S.sub.ans || (S.sub.ans = {});
    ans[q.id] = t.dataset.v;
    const ok = t.dataset.v === q.right(S);
    add('time', ok ? 1 : 0, 1);
    if (!ok) note(st.id, q.fix, false);
    save(); stage(); return;
  }
});

document.addEventListener('change', (e) => {
  const s = e.target.closest('select[data-blank]');
  if (s) {
    const sel = S.sub.sel || (S.sub.sel = {});
    sel[s.dataset.blank] = s.value; save();
    const st = byId[S.cur]; const keys = Object.keys(st.blanks);
    const btn = document.querySelector('[data-act="confirm"]');
    if (btn) btn.disabled = !keys.every((k) => sel[k]);
    const m = btn && btn.nextElementSibling; if (m) m.textContent = `${keys.filter((k) => sel[k]).length} of ${keys.length} filled`;
    return;
  }
  const v = e.target.closest('[data-voicefor]');
  if (v) { const p = V.prefsGet(); p.pick[v.dataset.voicefor] = v.value || undefined; V.prefsSet(p); header(); return; }
  if (e.target.id === 'vOn') { V.prefsSet({ on: e.target.checked }); if (!e.target.checked) V.stop(); render(); return; }
  if (e.target.id === 'vSpeed') { V.prefsSet({ speed: +e.target.value }); return; }
  const f = e.target.closest('input[type=file][data-photo]');
  if (f && f.files[0]) setPhoto(f.dataset.photo, f.files[0]);
});
document.addEventListener('input', (e) => {
  if (e.target.id === 'lawq') paintLawList(e.target.value);
});

document.addEventListener('keydown', (e) => {
  const tag = (e.target.tagName || '').toLowerCase();
  if (e.key === ' ' && !['input', 'select', 'textarea', 'button'].includes(tag) && !e.target.closest('[data-mark]') && !$('dialog[open]')) {
    e.preventDefault(); togglePause(); return;
  }
  if (e.key === 'Enter' || e.key === ' ') {
    const m = e.target.closest && e.target.closest('[data-mark]');
    if (m) { e.preventDefault(); toggleMark(m); }
  }
});

function toggleMark(el) {
  const key = el.dataset.mark;
  const id = key.split(':')[1];
  if (S.marked.has(key)) { S.marked.delete(key); if (CLUES[id]) S.found.delete(id); }
  else { S.marked.add(key); if (CLUES[id]) S.found.add(id); }
  el.classList.toggle('fl', S.marked.has(key));
  el.setAttribute('aria-pressed', S.marked.has(key));
  save(); header(); tray(); notes();
}

// ---------- law desk ----------
function marked(t) {
  return esc(t).replace(/\[\[([\s\S]*?)\]\]/g, '<mark>$1</mark>').split('\n').map((p) => `<p>${p}</p>`).join('');
}
function lawEntry(k, open) {
  const L = LAW[k];
  const p = L.pair;
  return `<details class="lawent" ${open ? 'open' : ''}><summary><b>${esc(L.t)}</b>${L.old ? ` <span>${esc(L.old)}</span>` : ''}</summary>
    <p class="gist">${esc(L.g)}</p>
    ${p ? `<div class="pair ${p.b ? '' : 'one'}"><section class="new"><h4>${esc(p.a.no)}</h4><p class="hd">${esc(p.a.head)}</p>${marked(p.a.text)}</section>
    ${p.b ? `<section class="old"><h4>${esc(p.b.no)}</h4><p class="hd">${esc(p.b.head)}</p>${marked(p.b.text)}</section>` : ''}</div>
    <p class="lnote">${esc(p.note)}</p>` : ''}</details>`;
}
const GROUPS = [['BNSS and CrPC', /^bnss/], ['Evidence: BSA and Evidence Act', /^bsa/], ['Offences: IPC and BNS', /^ipc/], ['Prevention of Corruption Act', /^pc/], ['Constitution and rulings', /^(art|lalita|mihir|antil|suda|wadhawan|agarwal|neogy|kulkarni)/]];
function paintLawList(q = '') {
  const ql = q.trim().toLowerCase();
  const keys = Object.keys(LAW).filter((k) => !ql || JSON.stringify(LAW[k]).toLowerCase().includes(ql));
  $('#lawbody').innerHTML = GROUPS.map(([g, re]) => { const ks = keys.filter((k) => re.test(k)); if (g.startsWith('Offences')) ks.sort((x, y) => parseInt(x.slice(3)) - parseInt(y.slice(3)) || x.localeCompare(y)); return ks.length ? `<h3 class="grp">${esc(g)}</h3>${ks.map((k) => lawEntry(k, !!ql && ks.length < 3)).join('')}` : ''; }).join('') || '<p class="muted">Nothing matches.</p>';
}
function openLawSet(keys, title) {
  const ks = keys.filter((k) => LAW[k]); if (!ks.length) return;
  $('#lawtitle').textContent = title ? `Sections for: ${title}` : 'Sections for this question';
  $('#lawsearch').hidden = true;
  $('#lawbody').innerHTML = `<p class="muted small">Only the sections this question turns on. New law on the left, old on the right; changed words are marked.</p>` + ks.map((k) => lawEntry(k, !!LAW[k].pair)).join('') + '<p><button class="ghost" data-law="*">Open the whole law desk</button></p>';
  if (V.speaking()) V.pause(), header();
  openDlg($('#law')); $('#lawbody').scrollTop = 0;
}
function openLaw(k) {
  const d = $('#law');
  if (k === '*') {
    $('#lawtitle').textContent = 'Law desk';
    $('#lawsearch').hidden = false; $('#lawq').value = '';
    paintLawList('');
  } else {
    $('#lawtitle').textContent = LAW[k].t;
    $('#lawsearch').hidden = true;
    $('#lawbody').innerHTML = lawEntry(k, true);
  }
  if (V.speaking()) V.pause(), header();
  openDlg(d);
}
function openDlg(d) { if (d.showModal) d.showModal(); else d.setAttribute('open', ''); }
function closeDlg(d) { if (d.close) d.close(); else d.removeAttribute('open'); }

// ---------- cast and voices ----------
function paintSettings() {
  const p = V.prefsGet();
  const vs = V.allVoices();
  const ind = V.hasIndian();
  const ppl = ['narrator', 'you', 'mehra', 'ps', 'bajaj', 'sood', 'judge', 'imm'];
  $('#setbody').innerHTML = `
    <p class="${ind ? '' : 'warn'}">${ind ? `Indian English voices found: ${esc(V.indian().map((v) => v.name.replace(/^Microsoft /, '').replace(/ Online \(Natural\)/, '')).join(', '))}.` : 'No Indian English voice on this device, so its own English voice is used. On a tablet or phone, add English (India) in the device\'s text-to-speech settings. On a computer, Microsoft Edge has Neerja and Prabhat. You can also pick voices below.'}</p>
    <label class="row"><input type="checkbox" id="vOn" ${p.on ? 'checked' : ''}> Speak the scenes</label>
    <label class="row">Speed <input type="range" id="vSpeed" min="0.8" max="1.3" step="0.05" value="${p.speed}"></label>
    <table class="t cast"><tr><th>Who</th><th>Voice</th><th></th></tr>
    ${ppl.map((k) => { const cur = V.voiceFor(k).v; return `<tr><td>${esc(k === 'narrator' ? 'Narrator' : C.cast[k])}</td><td><select data-voicefor="${k}" id="vf-${k}"><option value="">Automatic${cur ? ` (${esc(cur.name.replace(/^Microsoft /, ''))})` : ''}</option>${vs.map((v) => `<option value="${esc(v.name)}" ${p.pick[k] === v.name ? 'selected' : ''}>${esc(v.name.replace(/^Microsoft /, ''))} · ${esc(v.lang)}</option>`).join('')}</select></td><td><button class="ghost sm" data-test="${k}">Hear</button></td></tr>`; }).join('')}</table>
    <h3>Faces</h3>
    <p class="muted">The faces are drawn. To use a photo instead, choose one for any character; it stays in this browser only.</p>
    <ul class="photos">${Object.keys(PORTRAIT).map((k) => `<li>${face(k, 'sm')}<span>${esc(C.cast[k])}</span><label class="ghost sm file">Choose photo<input type="file" accept="image/*" data-photo="${k}" id="ph-${k}"></label>${photo(k) ? `<button class="ghost sm" data-clearphoto="${k}">Use drawing</button>` : ''}</li>`).join('')}</ul>`;
}
function openSettings() { paintSettings(); openDlg($('#set')); }
function setPhoto(k, file) {
  const img = new Image();
  const url = URL.createObjectURL(file);
  img.onload = () => {
    const c = document.createElement('canvas');
    const w = 400, h = 500, s = Math.max(w / img.width, h / img.height);
    c.width = w; c.height = h;
    c.getContext('2d').drawImage(img, (w - img.width * s) / 2, (h - img.height * s) / 2, img.width * s, img.height * s);
    try { localStorage.setItem('caseDesk.photo.' + k, c.toDataURL('image/jpeg', 0.82)); } catch (e) { /* storage full */ }
    URL.revokeObjectURL(url); paintSettings(); render();
  };
  img.src = url;
}
V.onVoices(() => { if (S) { header(); if ($('#set')?.open) paintSettings(); if (!S.started || byId[S.cur]?.type) stage(); } });

// Phone layout: three panes behind tabs.
function showPane(p) {
  document.body.dataset.pane = p;
  for (const b of document.querySelectorAll('[data-pane]')) b.setAttribute('aria-pressed', b.dataset.pane === p);
}
document.addEventListener('click', (e) => { const b = e.target.closest('[data-pane]'); if (b) showPane(b.dataset.pane); });

// Test hook for automated play-throughs.
globalThis.CaseDesk = { get S() { return S; }, STEPS, CLUES, DOCS, LAW, go, render, V };

S = load() || helpers(fresh());
S.started = false;
showPane('stage');
render();
