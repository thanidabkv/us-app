// Skills page (moved from the 2027 planner hub).
// Content and progress live in Firestore (meta docs 'h27-skills' and 'h27-skills-st'), never in this repo.
// Progress fields (flat): s_<skill id> = 'learn' | 'have' ('' = to learn).
export const page = { id: 'skills', label: 'Skills', title: 'Skills to <em>pick up</em>', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.5 5 5.5.8-4 3.9.9 5.5L12 15.6 7.1 18.2 8 12.7 4 8.8 9.5 8z"/></svg>' };

const LABEL = { new: 'To learn', learn: 'Learning', have: 'Have it' };
const BTN = { new: 'Not yet', learn: 'Learning', have: 'I have this' };
const statusOf = (s, k) => (s[`s_${k.id}`] === 'learn' || s[`s_${k.id}`] === 'have' ? s[`s_${k.id}`] : 'new');
const pill = (v) => `<span class="skl-pill ${v}">${LABEL[v]}</span>`;

function liBox(k, esc) {
  if (!k.li && !k.cv) return '<p class="skl-li none">Great for everyday life, but leave this one off LinkedIn and your résumé.</p>';
  return `<div class="skl-li">
    ${k.li ? `<p>Add to LinkedIn Skills: <b>${esc(k.li)}</b></p>` : ''}
    ${k.cv ? `<p>Résumé line: ${esc(k.cv)}</p><p class="small muted">Fill in the [brackets] with your real numbers, and only list what you have actually done.</p>`
      : '<p class="small muted">On a résumé, show this one through a story in your cover letter or interview.</p>'}</div>`;
}

function row(k, s, ui, esc) {
  const v = statusOf(s, k), open = !!ui.skOpen?.[k.id];
  return `<li class="skl-item ${open ? 'open' : ''} ${ui.skFlash === k.id ? 'flash' : ''}" id="skl-${esc(k.id)}" data-k="skl-${esc(k.id)}">
    <button class="skl-sum" data-act="skills-open" data-id="${esc(k.id)}" aria-expanded="${open}">
      <span class="skl-nm">${esc(k.n)}<small>${esc(k.c)}</small></span>${pill(v)}</button>
    ${open ? `<div class="skl-body">
      <div><h4>Try this</h4><p>${esc(k.t)}</p></div>
      <div><h4>You've got it when</h4><p>${esc(k.d)}</p></div>
      <div class="skl-btns" role="group" aria-label="Status">${['new', 'learn', 'have'].map((x) => `<button class="${x === v ? 'on' : ''} ${x}" data-act="skills-set" data-id="${esc(k.id)}" data-v="${x}" aria-pressed="${x === v}">${BTN[x]}</button>`).join('')}</div>
      ${v === 'have' ? liBox(k, esc) : ''}</div>` : ''}</li>`;
}

function output(all, s, esc) {
  const got = all.filter((k) => statusOf(s, k) === 'have');
  if (!got.length) return '<p class="muted small">Mark skills as "I have this" and they collect here, ready to copy.</p>';
  const kws = got.filter((k) => k.li).map((k) => k.li), cvs = got.filter((k) => k.cv).map((k) => `• ${k.cv}`);
  return `<div class="skl-box"><h4>LinkedIn Skills (${kws.length})</h4>
      <p class="small muted">On your profile, choose Add profile section, then Skills, and add these one by one.</p>
      ${kws.length ? `<textarea class="field skl-ta" readonly id="skl-kw" data-k="skl-kw" aria-label="LinkedIn skills">${esc(kws.join(', '))}</textarea><button class="btn soft skl-copy" data-act="skills-copy" data-v="skl-kw">Copy skills</button>` : '<p class="small">None of the skills you marked go on LinkedIn yet.</p>'}</div>
    <div class="skl-box"><h4>Résumé lines (${cvs.length})</h4>
      <p class="small muted">Fill in the [brackets] with real numbers and only keep lines for things you have actually done. Put them under the project or job they came from.</p>
      ${cvs.length ? `<textarea class="field skl-ta tall" readonly id="skl-cv" data-k="skl-cv" aria-label="Résumé lines">${esc(cvs.join('\n'))}</textarea><button class="btn soft skl-copy" data-act="skills-copy" data-v="skl-cv">Copy lines</button>` : '<p class="small">None of the skills you marked have a résumé line yet.</p>'}</div>`;
}

export function view(ctx) {
  const c = ctx.D().meta['h27-skills'];
  if (!c) return ctx.notImported();
  const { esc, ui } = ctx, s = ctx.state('skills');
  const all = c.skills || [];
  const cat = ui.skCat || 'All', filt = ui.skFilt || 'all', q = (ui.skQ || '').toLowerCase();
  const have = all.filter((k) => statusOf(s, k) === 'have').length, learn = all.filter((k) => statusOf(s, k) === 'learn').length;
  const pct = (n) => (all.length ? (n / all.length) * 100 : 0).toFixed(1);
  const byId = Object.fromEntries(all.map((k) => [k.id, k]));
  const start = (c.start || []).map((id) => byId[id]).filter(Boolean);
  const list = all.filter((k) => (cat === 'All' || k.c === cat) && (filt === 'all' || statusOf(s, k) === filt) && (!q || `${k.n} ${k.t}`.toLowerCase().includes(q)));

  return `<div class="skl">
    <section class="card skl-stats">
      <div class="skl-nums"><span><b>${have}</b>have it</span><span><b>${learn}</b>learning</span><span><b>${all.length - have - learn}</b>to learn</span></div>
      <div class="skl-bar" aria-hidden="true"><i class="have" style="width:${pct(have)}%"></i><i class="learn" style="width:${pct(learn)}%"></i></div>
      <p class="small muted">Each skill has one short practice and a sign that you've got it. Mark the ones you have, and they collect in the LinkedIn and résumé list with the words to use.</p>
    </section>

    ${start.length ? `<h2 class="sec">Start <em>here</em></h2>${c.startSub ? `<p class="small muted skl-sub">${esc(c.startSub)}</p>` : ''}
    <div class="skl-start">${start.map((k) => { const v = statusOf(s, k); return `<button class="card skl-card" data-act="skills-go" data-id="${esc(k.id)}"><span class="skl-card-top"><b>${esc(k.n)}</b>${pill(v)}</span><span class="small muted">${esc(k.t)}</span></button>`; }).join('')}</div>` : ''}

    <div class="skl-cols">
      <div class="skl-main">
        <h2 class="sec">All <em>skills</em></h2>
        <div class="chip-row skl-cats" role="group" aria-label="Category">${['All', ...(c.cats || [])].map((x) => `<button class="pill ${cat === x ? 'dark' : ''}" data-act="skills-cat" data-v="${esc(x)}" aria-pressed="${cat === x}">${esc(x)} <small>${x === 'All' ? all.length : all.filter((k) => k.c === x).length}</small></button>`).join('')}</div>
        <div class="skl-filter">
          <div class="skl-status" role="group" aria-label="Status">${[['all', 'Any'], ['new', 'To learn'], ['learn', 'Learning'], ['have', 'Have it']].map(([v, l]) => `<button class="${filt === v ? 'on' : ''}" data-act="skills-filt" data-v="${v}" aria-pressed="${filt === v}">${l}</button>`).join('')}</div>
          <input class="field skl-q" type="search" data-skl-q data-k="skl-q" placeholder="Search skills" aria-label="Search skills" value="${esc(ui.skQ || '')}">
        </div>
        ${list.length ? `<ul class="skl-list">${list.map((k) => row(k, s, ui, esc)).join('')}</ul>` : '<p class="muted small skl-empty">No skills match. Try another filter.</p>'}
      </div>
      <section class="card blue skl-out"><h3>For LinkedIn and <em>your résumé</em></h3>${output(all, s, esc)}</section>
    </div>
  </div>`;
}

export function act(name, el, ctx) {
  const { ui } = ctx;
  switch (name) {
    case 'skills-open': { const id = el.dataset.id; ctx.setUI({ skOpen: { ...(ui.skOpen || {}), [id]: !ui.skOpen?.[id] }, skFlash: null }); return true; }
    case 'skills-set': { const v = el.dataset.v; ctx.setState('skills', { [`s_${el.dataset.id}`]: v === 'new' ? '' : v }); return true; }
    case 'skills-cat': ctx.setUI({ skCat: el.dataset.v }); return true;
    case 'skills-filt': ctx.setUI({ skFilt: el.dataset.v }); return true;
    case 'skills-go': {
      const id = el.dataset.id;
      ctx.setUI({ skCat: 'All', skFilt: 'all', skQ: '', skOpen: { ...(ui.skOpen || {}), [id]: true }, skFlash: id });
      document.getElementById(`skl-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      clearTimeout(flashT);
      flashT = setTimeout(() => { if (ui.skFlash === id) ctx.setUI({ skFlash: null }); }, 1400);
      return true;
    }
    case 'skills-copy': {
      const ta = document.getElementById(el.dataset.v);
      if (!ta) return true;
      const sel = () => { ta.focus(); ta.select(); ctx.toast('Selected: press Copy'); };
      if (navigator.clipboard?.writeText) navigator.clipboard.writeText(ta.value).then(() => ctx.toast('Copied'), sel);
      else sel();
      return true;
    }
  }
  return false;
}
let flashT;

// Search box: filters as you type (kept in ui, not saved).
let wired = false, latest = null;
export function mount(ctx) {
  latest = ctx;
  if (wired) return;
  wired = true;
  document.addEventListener('input', (e) => {
    if (!e.target.matches?.('[data-skl-q]') || !latest) return;
    latest.ui.skQ = e.target.value;
    latest.render();
  });
}
