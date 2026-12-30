// Case Desk engine. Reads one chapter's data and runs it.
import { CHAPTER as C, CLUES, DOCS, STEPS, REVIEW } from './data/ch1.js';
import { LAW } from './data/law.js';

const $ = (s, r = document) => r.querySelector(s);
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KEY = 'caseDesk.' + C.id;
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const ms = (a) => Array.isArray(a) ? new Date(a[0], a[1], a[2], a[3] || 0, a[4] || 0).getTime() : a;
const pad = (n) => String(n).padStart(2, '0');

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

// ---------- scoring ----------
function add(cat, got, max) {
  const c = S.score[cat] || (S.score[cat] = [0, 0]);
  c[0] += got; c[1] += max;
}
function addObj(got = {}, max = {}) {
  const cats = new Set([...Object.keys(got), ...Object.keys(max)]);
  for (const k of cats) add(k, got[k] || 0, max[k] || 0);
}
function note(step, text, good) { S.notes.push({ step, text, good }); }
function diary(text) { S.diary.push({ t: S.clock, text }); }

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
  for (const st of left) {
    const t = timeOf(st);
    if (t == null) break;
    if (!best || t < timeOf(best)) best = st;
  }
  return best;
}
function finish(id) {
  if (!S.done.includes(id)) S.done.push(id);
  S.cur = null; S.sub = {};
  save(); go();
}
function go() {
  let st = S.cur ? byId[S.cur] : nextStep();
  // Skip steps that no longer apply.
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
let lawOpen = null;

const txt = (v) => (typeof v === 'function' ? v(S) : v);
const who = (k) => C.cast[k] || k;

function lawChips(keys = []) {
  if (!keys.length) return '';
  return `<div class="chips">${keys.map((k) => `<button class="chip" data-law="${k}">${esc(LAW[k].t)}</button>`).join('')}</div>`;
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
}

function tray() {
  const docs = Object.entries(DOCS).filter(([k, d]) => !d.hidden || S.unlock.includes(k));
  $('#tray').innerHTML = `<h2>The file</h2><ul class="docs">${docs.map(([k, d]) => {
    const n = [...S.marked].filter((m) => m.startsWith(k + ':')).length;
    return `<li><button data-doc="${k}" class="${openDoc === k ? 'on' : ''}"><b>${esc(d.title)}</b><span>${esc(d.kind)} · ${esc(d.date)}${S.read.has(k) ? '' : ' · <i>unread</i>'}${n ? ` · ${n} flagged` : ''}</span></button></li>`;
  }).join('')}</ul><button class="lawbtn" data-law="*">Law desk</button>`;
}

function notes() {
  const flagged = [...S.marked].map((m) => {
    const [doc, id] = m.split(':');
    const clue = CLUES[id];
    return clue ? `<li>${esc(clue.label)}</li>` : '';
  }).join('');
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

function stage() {
  const el = $('#stage');
  if (view === 'doc' && openDoc) { el.innerHTML = docHTML(openDoc); el.scrollTop = 0; return; }
  if (!S.started) { el.innerHTML = cover(); return; }
  const st = byId[S.cur];
  if (!st) { el.innerHTML = ''; return; }
  el.innerHTML = R[st.type](st);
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
      <p>A bank fraud complaint has reached your desk. Over the next four days you will register the case, choose your first moves, make an arrest and defend it before a Magistrate. Every choice goes into the case diary, and the accused's counsel will read all of it.</p>
      <p class="muted">Chapter ${C.no} of the case: ${esc(C.stage)}. A work of fiction. The law is real and current as of December 2026.</p>
      <button class="primary" id="begin">${S.done.length ? 'Resume the case' : 'Open the file'}</button>
      ${S.done.length ? '<button class="ghost" id="restart">Start over</button>' : ''}
    </div></div>`;
}

R.scene = (st) => {
  const lines = txt(st.lines);
  const n = S.sub.n || 1;
  const shown = lines.slice(0, n);
  const more = n < lines.length;
  return `<div class="scene">
    <p class="slug">${esc(txt(st.place) || '')} · ${esc(S.fmt(S.clock))}</p>
    ${shown.map(([w, t], i) => `<div class="line ${w === 'you' ? 'me' : ''}${i === n - 1 ? ' new' : ''}"><b>${esc(who(w))}</b><p>${esc(t)}</p></div>`).join('')}
    <div class="act"><button class="primary" data-act="${more ? 'more' : 'endscene'}">${more ? 'Continue' : 'Go on'}</button>${more ? '<button class="ghost" data-act="all">Show all</button>' : ''}</div>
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

function verdict(kind) {
  return { good: 'Sound', part: 'Partly right', bad: 'Wrong' }[kind];
}

R.choose = (st) => {
  const pick = S.sub.pick;
  const opts = mix(st.options, st.id);
  if (!pick) {
    return `<div class="panel"><p class="slug">${esc(S.fmt(S.clock))}</p><h2>${esc(st.head)}</h2><p>${esc(txt(st.text))}</p>
    <div class="opts">${opts.map((o) => `<button class="opt" data-pick="${o.id}">${esc(o.text)}</button>`).join('')}</div>${lawChips(st.law)}</div>`;
  }
  const o = st.options.find((x) => x.id === pick);
  const best = Math.max(...st.options.map((x) => sum(x.score)));
  const k = sum(o.score) >= best ? 'good' : sum(o.score) > 0 ? 'part' : 'bad';
  return `<div class="panel"><h2>${esc(st.head)}</h2>
    <div class="opts">${opts.map((x) => `<div class="opt done${x.id === pick ? ' me ' + k : ''}">${esc(x.text)}</div>`).join('')}</div>
    <div class="fb ${k}"><b>${verdict(k)}</b><p>${esc(o.fb)}</p></div>${lawChips(st.law)}
    <div class="act"><button class="primary" data-act="next">Continue</button></div></div>`;
};
const sum = (o = {}) => Object.values(o).reduce((a, b) => a + b, 0);

R.pick = (st) => {
  const sel = S.sub.sel || [];
  const opts = mix(st.options, st.id);
  if (!S.sub.ok) {
    return `<div class="panel"><p class="slug">${esc(S.fmt(S.clock))}</p><h2>${esc(st.head)}</h2><p>${esc(st.text)}</p>
    <div class="opts">${opts.map((o) => `<button class="opt tick${sel.includes(o.id) ? ' sel' : ''}" data-tog="${o.id}" aria-pressed="${sel.includes(o.id)}">${esc(o.text)}</button>`).join('')}</div>
    ${lawChips(st.law)}
    <div class="act"><button class="primary" data-act="confirm" ${sel.length === st.max ? '' : 'disabled'}>Commit the team</button><span class="muted">${sel.length} of ${st.max} chosen</span></div></div>`;
  }
  return `<div class="panel"><h2>${esc(st.head)}</h2>
    <div class="opts">${opts.map((o) => {
      const me = sel.includes(o.id), good = st.best.includes(o.id);
      const k = me ? (good ? 'good' : 'bad') : (good ? 'miss' : '');
      return `<div class="opt done ${k}">${esc(o.text)}${k === 'miss' ? '<em>You left this out</em>' : ''}</div>`;
    }).join('')}</div>
    <div class="fb ${sel.every((x) => st.best.includes(x)) ? 'good' : 'part'}"><b>${sel.every((x) => st.best.includes(x)) ? 'Sound' : 'Partly right'}</b><p>${esc(st.fb)}</p></div>
    <div class="act"><button class="primary" data-act="next">Continue</button></div></div>`;
};

R.check = (st) => {
  const sel = S.sub.sel || [];
  const opts = mix(st.options, st.id);
  if (!S.sub.ok) {
    return `<div class="panel"><p class="slug">${esc(S.fmt(S.clock))}</p><h2>${esc(st.head)}</h2><p>${esc(txt(st.text))}</p>
    <div class="opts">${opts.map((o) => `<button class="opt tick${sel.includes(o.id) ? ' sel' : ''}" data-tog="${o.id}" aria-pressed="${sel.includes(o.id)}">${esc(o.text)}</button>`).join('')}</div>
    ${lawChips(st.law)}
    <div class="act"><button class="primary" data-act="confirm" ${sel.length ? '' : 'disabled'}>Done</button><span class="muted">Tick all that apply</span></div></div>`;
  }
  return `<div class="panel"><h2>${esc(st.head)}</h2>
    <div class="opts">${opts.map((o) => {
      const me = sel.includes(o.id);
      const k = me ? (o.ok ? 'good' : 'bad') : (o.ok ? 'miss' : '');
      const why = me && !o.ok ? `<em>${esc(o.why)}</em>` : (k === 'miss' ? '<em>You left this out</em>' : '');
      return `<div class="opt done ${k}">${esc(o.text)}${why}</div>`;
    }).join('')}</div>${lawChips(st.law)}
    <div class="act"><button class="primary" data-act="next">Continue</button></div></div>`;
};

function fillDoc(st, sel, checked) {
  const extra = st.fill ? st.fill(S) : {};
  return st.doc.replace(/\{\{(\w+)\}\}/g, (_, k) => {
    if (k === 'rc') return esc(C.rc);
    if (extra[k] != null) return `<b>${esc(extra[k])}</b>`;
    const b = st.blanks[k];
    if (!b) return '';
    if (checked) {
      const ok = sel[k] === b.opts[0];
      return `<span class="blank ${ok ? 'good' : 'bad'}">${esc(sel[k] || '(blank)')}</span>`;
    }
    const opts = mix(b.opts, st.id + k);
    return `<select class="blank" id="b-${k}" data-blank="${k}"><option value="">Choose…</option>${opts.map((o) => `<option${sel[k] === o ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
  });
}

R.draft = (st) => {
  const sel = S.sub.sel || {};
  const keys = Object.keys(st.blanks);
  const full = keys.every((k) => sel[k]);
  if (!S.sub.ok) {
    return `<div class="panel"><p class="slug">${esc(S.fmt(S.clock))}</p><h2>${esc(st.head)}</h2><p>${esc(st.text)}</p>
    <article class="paper form">${fillDoc(st, sel, false)}</article>${lawChips(st.law)}
    <div class="act"><button class="primary" data-act="confirm" ${full ? '' : 'disabled'}>Sign and submit</button><span class="muted">${keys.filter((k) => sel[k]).length} of ${keys.length} filled</span></div></div>`;
  }
  const wrong = keys.filter((k) => sel[k] !== st.blanks[k].opts[0]);
  return `<div class="panel"><h2>${esc(st.head)}</h2>
    <article class="paper form">${fillDoc(st, sel, true)}</article>
    <div class="fb ${wrong.length ? 'part' : 'good'}"><b>${wrong.length ? `${keys.length - wrong.length} of ${keys.length} right` : 'Clean draft'}</b>
    ${wrong.map((k) => `<p><b>Should read:</b> ${esc(st.blanks[k].opts[0])}. ${esc(st.blanks[k].fix)}</p>`).join('') || '<p>Every particular is right.</p>'}</div>
    ${lawChips(st.law)}<div class="act"><button class="primary" data-act="next">Continue</button></div></div>`;
};

R.court = (st) => {
  const log = S.sub.log || [];
  const r = S.sub.r || 0;
  const ended = S.sub.ended;
  const round = st.rounds[r];
  const intro = st.intro.map(([w, t]) => line(w, t)).join('');
  const past = log.map((e) => e.map(([w, t]) => line(w, t)).join('')).join('');
  let tail;
  if (ended || r >= st.rounds.length) {
    tail = `<div class="act"><button class="primary" data-act="endcourt">${S.flags.released ? 'Leave the court' : 'Court rises'}</button></div>`;
  } else {
    tail = `${line('sood', round.say)}<p class="cue">Your reply:</p>
      <div class="opts">${mix(round.options.filter((o) => !o.when || o.when(S)), st.id + r).map((o) => `<button class="opt" data-reply="${o.id}">${esc(o.text)}</button>`).join('')}</div>${lawChips(round.law)}`;
  }
  return `<div class="scene court"><p class="slug">${esc(st.place)} · ${esc(S.fmt(S.clock))}</p>${intro}${past}${tail}</div>`;
};
function line(w, t, cls = '') { return `<div class="line ${w === 'you' ? 'me' : ''} ${w === 'judge' ? 'bench' : ''} ${cls}"><b>${esc(who(w))}</b><p>${esc(t)}</p></div>`; }

R.calc = (st) => {
  const ans = S.sub.ans || {};
  return `<div class="panel"><h2>${esc(st.head)}</h2><p>${esc(txt(st.text))}</p>
    ${st.qs.map((q) => {
      const right = q.right(S); const a = ans[q.id];
      const opts = mix(q.opts(S), st.id + q.id);
      return `<div class="q"><p><b>${esc(q.q)}</b></p><div class="opts row">${opts.map((o) => {
        const k = a ? (o === right ? 'good' : (o === a ? 'bad' : '')) : '';
        return a ? `<div class="opt done ${k}">${esc(o)}</div>` : `<button class="opt" data-ans="${q.id}" data-v="${esc(o)}">${esc(o)}</button>`;
      }).join('')}</div>${a ? `<div class="fb ${a === right ? 'good' : 'bad'}"><b>${a === right ? 'Right' : 'Wrong'}</b><p>${esc(q.fix)}</p></div>` : ''}</div>`;
    }).join('')}
    ${lawChips(st.law)}
    <div class="act"><button class="primary" data-act="next" ${st.qs.every((q) => ans[q.id]) ? '' : 'disabled'}>Continue</button></div></div>`;
};

R.review = () => {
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
  const missed = avail.filter(([id]) => !S.found.has(id));
  const bad = S.notes.filter((n) => !n.good);
  return `<div class="panel review"><article class="paper memo">
    <div class="lh"><b>CENTRAL BUREAU OF INVESTIGATION</b><span>Office of the DIG, Bank Securities and Fraud Branch, Mumbai</span></div>
    <p class="ref">Supervisory note · ${esc(C.rc)} · ${esc(S.fmtDay(S.clock))}</p>
    <p class="grade">${esc(grade)}<span>${all} / 100</span></p>
    <p>${esc(lead)}</p>
    <table class="t sc">${cats.map((k) => `<tr><td>${esc(REVIEW.cats[k])}</td><td><div class="bar"><i style="width:${pct(k)}%"></i></div></td><td>${pct(k)}</td></tr>`).join('')}</table>
    ${bad.length ? `<h3>Where the file is weak</h3><ol>${bad.map((n) => `<li>${esc(n.text)}</li>`).join('')}</ol>` : '<h3>No weak points recorded.</h3>'}
    ${missed.length ? `<h3>What you did not flag</h3><ul>${missed.map(([, c]) => `<li>${esc(c.label)}</li>`).join('')}</ul>` : ''}
    <h3>For the next stage</h3><ul>${REVIEW.carry.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
    <p class="sign">${esc(REVIEW.by)}</p>
  </article>
  <div class="act"><button class="primary" id="restart">Play the chapter again</button><span class="muted">Chapter 2, investigation and the charge sheet, follows from this file.</span></div></div>`;
};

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
  for (const o of st.options) {
    for (const [k, v] of Object.entries(o.score || {})) {
      if (sel.includes(o.id)) got[k] = (got[k] || 0) + v;
      if (st.best.includes(o.id)) max[k] = (max[k] || 0) + Math.max(0, v);
    }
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
  const keys = Object.keys(st.blanks);
  for (const k of keys) {
    const b = st.blanks[k];
    const ok = sel[k] === b.opts[0];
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
  const best = sum(round.max);
  if (sum(res.score) < best) note(st.id, `At the remand hearing, Sood said: "${round.say.slice(0, 90)}…" Your answer was "${o.text}" The court: ${res.judge}`, false);
  const entry = [['you', o.text]];
  if (res.sood) entry.push(['sood', res.sood]);
  entry.push(['judge', res.judge]);
  S.sub.log = [...(S.sub.log || []), [['sood', round.say], ...entry]];
  S.sub.r = r + 1;
  if (res.lose) { S.flags.released = true; S.sub.ended = true; }
}

document.addEventListener('click', (e) => {
  const t = e.target.closest('button, [data-mark]');
  if (!t) return;
  const st = S.cur ? byId[S.cur] : null;
  if (t.id === 'begin') { S.started = true; save(); go(); return; }
  if (t.id === 'restart') { if (S.done.length && !S.cur?.startsWith('review') && t.dataset.sure !== '1') { t.dataset.sure = '1'; t.textContent = 'Click again to clear your progress'; return; } localStorage.removeItem(KEY); S = helpers(fresh()); S.started = true; save(); view = 'step'; openDoc = null; go(); return; }
  if (t.dataset.doc) {
    const k = t.dataset.doc;
    if (!S.read.has(k)) { S.read.add(k); if (!S.done.includes('read1') || S.cur === 'read1') S.clock += DOCS[k].read * 60000; save(); }
    openDoc = k; view = 'doc'; render(); $('#stage').focus(); showPane('stage'); return;
  }
  if (t.hasAttribute('data-back')) { view = 'step'; openDoc = null; render(); return; }
  if (t.dataset.mark) { toggleMark(t); return; }
  if (t.dataset.law) { openLaw(t.dataset.law); return; }
  if (t.id === 'lawclose') { $('#law').close(); return; }
  if (!st) return;
  const a = t.dataset.act;
  if (a === 'more') { S.sub.n = (S.sub.n || 1) + 1; save(); stage(); return; }
  if (a === 'all') { S.sub.n = 99; save(); stage(); return; }
  if (a === 'endscene') { if (st.on) st.on(S); if (st.diary) diary(st.diary(S)); finish(st.id); return; }
  if (a === 'advance') { finish(st.id); return; }
  if (a === 'next') { finish(st.id); return; }
  if (t.dataset.pick && st.type === 'choose') { resolveChoose(st, t.dataset.pick); save(); render(); return; }
  if (t.dataset.tog) {
    const sel = S.sub.sel || (S.sub.sel = []);
    const i = sel.indexOf(t.dataset.tog);
    if (i >= 0) sel.splice(i, 1); else if (st.type !== 'pick' || sel.length < st.max) sel.push(t.dataset.tog);
    save(); stage(); return;
  }
  if (a === 'confirm') {
    if (st.type === 'pick') resolvePick(st, S.sub.sel);
    if (st.type === 'check') resolveCheck(st, S.sub.sel);
    if (st.type === 'draft') resolveDraft(st, S.sub.sel);
    S.sub.ok = true; save(); render(); return;
  }
  if (t.dataset.reply) { resolveReply(st, t.dataset.reply); save(); render(); return; }
  if (a === 'endcourt') { if (st.on) st.on(S); diary(S.flags.released ? 'Remand refused; arrest held illegal; A-2 released.' : S.flags.pc ? `A-2 remanded to CBI custody for ${S.flags.pc} days.` : 'A-2 remanded to judicial custody for 14 days.'); finish(st.id); return; }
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
  if (!s) return;
  const sel = S.sub.sel || (S.sub.sel = {});
  sel[s.dataset.blank] = s.value;
  save();
  const st = byId[S.cur];
  const keys = Object.keys(st.blanks);
  const btn = document.querySelector('[data-act="confirm"]');
  if (btn) btn.disabled = !keys.every((k) => sel[k]);
  const m = btn && btn.nextElementSibling; if (m) m.textContent = `${keys.filter((k) => sel[k]).length} of ${keys.length} filled`;
});

document.addEventListener('keydown', (e) => {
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

function openLaw(k) {
  const d = $('#law');
  const keys = k === '*' ? Object.keys(LAW) : [k];
  $('#lawbody').innerHTML = keys.map((x) => `<div class="lawent"><h3>${esc(LAW[x].t)}${LAW[x].old ? ` <span>${esc(LAW[x].old)}</span>` : ''}</h3><p>${esc(LAW[x].g)}</p></div>`).join('');
  $('#lawtitle').textContent = k === '*' ? 'Law desk' : LAW[k].t;
  if (d.showModal) d.showModal(); else d.setAttribute('open', '');
}

// Phone layout: three panes behind tabs.
function showPane(p) {
  document.body.dataset.pane = p;
  for (const b of document.querySelectorAll('[data-pane]')) b.setAttribute('aria-pressed', b.dataset.pane === p);
}
document.addEventListener('click', (e) => { const b = e.target.closest('[data-pane]'); if (b) showPane(b.dataset.pane); });

// Test hook for automated play-throughs.
globalThis.CaseDesk = { get S() { return S; }, STEPS, CLUES, DOCS, go, render };

S = load() || helpers(fresh());
S.started = false;
showPane('stage');
render();
