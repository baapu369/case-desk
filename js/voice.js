// Voices: the browser's own speech, preferring Microsoft Edge's Indian English voices.
// Speaks one line at a time, sentence by sentence, tracks the word being spoken, and
// pauses by remembering that word so it resumes from the same place.

const SS = globalThis.speechSynthesis;
const KEY = 'caseDesk.voice';

// Who sounds like whom. Each entry lists voice names to look for, in order, then pitch and rate.
export const CASTING = {
  narrator: { want: ['Neerja', 'en-IN'], pitch: 1, rate: 1 },
  you: { want: ['Madhur', 'Prabhat', 'en-IN'], pitch: 1, rate: 1.02 },
  mehra: { want: ['Prabhat', 'Madhur', 'en-IN'], pitch: 0.92, rate: 0.96 },
  sood: { want: ['Madhur', 'Prabhat', 'en-IN'], pitch: 0.85, rate: 0.93 },
  bajaj: { want: ['Prabhat', 'Madhur', 'en-IN'], pitch: 1.08, rate: 1.06 },
  judge: { want: ['Neerja', 'en-IN'], pitch: 0.95, rate: 0.95 },
  ps: { want: ['Swara', 'Neerja', 'en-IN'], pitch: 1.08, rate: 1.04 },
  imm: { want: ['Madhur', 'Prabhat', 'en-IN'], pitch: 1.1, rate: 1.05 },
};

let prefs = { on: true, speed: 1, pick: {} };
try { Object.assign(prefs, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* none */ }
const savePrefs = () => { try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) { /* none */ } };

let voices = [];
function loadVoices() { voices = SS ? SS.getVoices() : []; }
if (SS) { loadVoices(); SS.addEventListener?.('voiceschanged', () => { loadVoices(); listeners.forEach((f) => f()); }); }
const listeners = new Set();
export const onVoices = (f) => listeners.add(f);

export const available = () => !!SS && voices.length > 0;
const IN = /en[-_]IN/i, HI = /hi[-_]IN/i, EN = /^en/i;
export const indian = () => voices.filter((v) => IN.test(v.lang) || HI.test(v.lang));
export const allVoices = () => voices.filter((v) => /^en|^hi/i.test(v.lang));
// the device's own voice is used when it has no Indian English one (tablets and phones often have none)
const english = (re) => voices.find((x) => re.test(x.lang.replace('_', '-')));
export const hasIndian = () => voices.some((v) => IN.test(v.lang));
export const prefsGet = () => prefs;
export function prefsSet(p) { Object.assign(prefs, p); savePrefs(); }

export function voiceFor(who) {
  const c = CASTING[who] || CASTING.narrator;
  const picked = prefs.pick[who] && voices.find((v) => v.name === prefs.pick[who]);
  if (picked) return { v: picked, c };
  for (const w of c.want) {
    const v = w.includes('-') ? voices.find((x) => x.lang.replace('_', '-').toLowerCase() === w.toLowerCase()) : voices.find((x) => x.name.includes(w) && (IN.test(x.lang) || HI.test(x.lang)));
    if (v) return { v, c };
  }
  return { v: voices.find((x) => IN.test(x.lang)) || english(/^en-GB/i) || english(/^en-US/i) || english(EN) || voices.find((x) => x.default) || null, c };
}
// speech works even where the browser lists no voices yet: the line is then spoken in its default voice
export const ready = () => prefs.on && !!SS;
export const fallback = () => ready() && !hasIndian();

// ---- one line at a time ----
let job = null; // { text, who, pos, paused, done, fail, onWord }

function sentences(text) {
  const out = []; const re = /[^.!?…]+[.!?…]*["')\]]*\s*/g; let m;
  while ((m = re.exec(text))) out.push({ start: m.index, end: m.index + m[0].length });
  return out.length ? out : [{ start: 0, end: text.length }];
}

function speakFrom(j) {
  if (j !== job || j.paused) return;
  if (j.pos >= j.text.length) { const d = j.done; job = null; d(true); return; }
  const parts = sentences(j.text);
  const cur = parts.find((p) => j.pos < p.end) || parts[parts.length - 1];
  const chunk = j.text.slice(j.pos, cur.end);
  if (!chunk.trim()) { j.pos = cur.end; return speakFrom(j); }
  const base = j.pos;
  j.word = base;
  const { v, c } = voiceFor(j.who);
  const u = new SpeechSynthesisUtterance(chunk);
  if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-IN';
  u.pitch = c.pitch; u.rate = c.rate * prefs.speed;
  u.onboundary = (e) => { if (e.name && e.name !== 'word') return; j.word = base + e.charIndex; j.onWord && j.onWord(j.word); };
  u.onend = () => { if (j !== job || j.paused) return; j.pos = cur.end; j.word = j.pos; speakFrom(j); };
  u.onerror = (e) => { if (j !== job || j.paused) return; if (e.error === 'interrupted' || e.error === 'canceled') return; j.pos = cur.end; speakFrom(j); };
  j.u = u;
  SS.speak(u);
}

// Speak a line. Resolves true when finished, false if stopped.
export function say(text, who, onWord) {
  stop();
  if (!ready()) return Promise.resolve(false);
  return new Promise((done) => {
    job = { text, who, pos: 0, word: 0, paused: false, done, onWord };
    speakFrom(job);
  });
}
export function stop() {
  if (!job) { if (SS) SS.cancel(); return; }
  const d = job.done; job = null; SS.cancel(); d(false);
}
export const speaking = () => !!job && !job.paused;
export const paused = () => !!job && job.paused;
export function pause() {
  if (!job || job.paused) return;
  job.paused = true;
  // Resume from the start of the word being spoken when we paused.
  job.pos = Math.max(0, Math.min(job.word || job.pos, job.text.length));
  SS.cancel();
}
export function resume() {
  if (!job || !job.paused) return;
  job.paused = false;
  speakFrom(job);
}
export function test(who) {
  return say('This is how I will sound in the case.', who);
}
