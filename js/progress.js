// Save or load progress: a code (or a file) that carries this case to another phone, laptop, TV or PS4 browser.
// No account and no internet needed. Photos chosen for faces stay on the device they were chosen on.
// (c) 2026 Aristotle. All rights reserved.
import { jsonCode, jsonOf, decode, pretty } from './savecode.js';

const GAMES = { CD: true, SP: 'Sanhita Pursuit' };
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mine = (k) => k.startsWith('caseDesk.') && !k.startsWith('caseDesk.photo.');
function collect() { const d = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && mine(k)) d[k] = localStorage.getItem(k); } return d; }
async function copy(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch (e) { /* older browsers */ }
  const t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select();
  let ok = false; try { ok = document.execCommand('copy'); } catch (e) { /* none */ } t.remove(); return ok;
}
function download(text) {
  try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' })); a.download = 'case-desk-save.txt'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); return true; } catch (e) { return false; }
}
export function openProgress(before) {
  if (before) before();
  const d = document.getElementById('prog'); const body = document.getElementById('progbody');
  const data = collect(); const has = Object.keys(data).length > 0;
  const lines = has ? jsonCode('CDF', { v: 1, t: Date.now(), data }) : []; const text = lines.join('\n');
  body.innerHTML = `
    <h3>Save</h3>
    ${has ? `<p>On your other device, open Case Desk, choose <b>Save or load</b>, and paste or type this code under Load. It holds where you are in the case, your notes, marks, diary and score, and your voice settings. Photos you chose for faces stay on this device.</p>
    <div class="savecode">${pretty(lines).map((l, i) => `<div><i>${i + 1}</i><code>${esc(l)}</code></div>`).join('')}</div>
    <p class="row"><button id="pgCopy">Copy the code</button> <button id="pgFile" class="ghost">Save as a file</button> <span id="pgMsg" class="muted small" role="status"></span></p>` : '<p class="muted">There is no progress to save yet.</p>'}
    <h3>Load</h3>
    <p>Paste or type a code from another device. Spaces, line breaks and small letters are fine. If a line has a typo, you are told which.</p>
    <textarea id="pgCode" class="codein" rows="5" spellcheck="false" autocapitalize="characters" autocomplete="off"></textarea>
    <p class="row"><label class="ghost file">Open a save file<input id="pgFileIn" type="file" accept=".txt,text/plain" hidden></label> <button id="pgLoad">Load</button></p>
    <p id="pgErr" class="warn" role="alert"></p>`;
  const msg = (m) => { const e = body.querySelector('#pgMsg'); if (e) e.textContent = m; };
  const err = (m) => { body.querySelector('#pgErr').textContent = m; };
  if (has) {
    body.querySelector('#pgCopy').onclick = async () => msg((await copy(text)) ? 'Copied.' : 'Copy did not work here. Save as a file, or write the lines down.');
    body.querySelector('#pgFile').onclick = () => msg(download(text) ? 'Saved as case-desk-save.txt.' : 'This browser cannot save files. Copy the code instead.');
  }
  const go = (t) => {
    let r; try { r = decode(t, GAMES); } catch (e) { err(e.message); return; }
    let o; try { o = jsonOf(r.bytes); } catch (e) { err('The code could not be read. Copy it again.'); return; }
    if (!o || !o.data) { err('The code could not be read. Copy it again.'); return; }
    body.querySelector('#pgErr').innerHTML = `<span>This replaces the case progress on this device with the saved one.</span> <button id="pgYes">Replace and load</button>`;
    body.querySelector('#pgYes').onclick = () => {
      try { for (const k of Object.keys(collect())) localStorage.removeItem(k); for (const [k, v] of Object.entries(o.data)) if (mine(k)) localStorage.setItem(k, v); }
      catch (e) { err('This browser will not store progress (private mode?).'); return; }
      location.reload();
    };
  };
  body.querySelector('#pgLoad').onclick = () => go(body.querySelector('#pgCode').value);
  body.querySelector('#pgFileIn').onchange = (e) => { const f = e.target.files && e.target.files[0]; if (!f) return; const rd = new FileReader(); rd.onload = () => { body.querySelector('#pgCode').value = String(rd.result); go(String(rd.result)); }; rd.onerror = () => err('That file could not be opened.'); rd.readAsText(f); };
  if (d.showModal) d.showModal(); else d.setAttribute('open', '');
}
