// Odyssey page (moved from the 2027 planner hub).
// Content and progress live in Firestore (meta docs 'h27-odyssey' and 'h27-odyssey-st'), never in this repo.
// Progress fields (flat): v_<life> variant key · g_<sid>_<i> gauge 0-100 · d_<sid>_<i> milestone done
// · t_<sid> "try it" done · n_<sid> notes. <sid> is the life id, plus _<variant> for lives with variants.
export const page = { id: 'odyssey', label: 'Odyssey', title: 'Odyssey <em>plan</em>', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/></svg>' };

const DOC = 'h27-odyssey-st';
const pending = {}; // gauge values typed but not saved yet (the app saves inputs after a short pause)

const variantOf = (L, s) => (L.variants ? L.variants.find((v) => v.key === s[`v_${L.id}`]) || L.variants[0] : L);
const sidOf = (L, s) => (L.variants ? `${L.id}_${variantOf(L, s).key}` : L.id);
function gauge(L, i, s) {
  const f = `g_${sidOf(L, s)}_${i}`;
  if (f in pending) { if (String(s[f]) === pending[f]) delete pending[f]; else return +pending[f]; }
  const v = s[f];
  return v === undefined || v === '' || v === false || Number.isNaN(+v) ? variantOf(L, s).g[i] : +v;
}
const avg = (L, s, n) => Math.round(Array.from({ length: n }, (_, i) => gauge(L, i, s)).reduce((a, b) => a + b, 0) / n);

function tabs(c, cur, esc) {
  const t = c.lives.map((L) => `<button class="pill ody-tab ody-${esc(L.c)} ${cur === L.id ? 'on' : ''}" data-act="odyssey-go" data-v="${esc(L.id)}"><i class="ody-dot"></i>${esc(L.short)}</button>`).join('');
  return `<div class="chip-row ody-tabs">${t}<button class="pill ody-tab ody-cmp ${cur === 'compare' ? 'on' : ''}" data-act="odyssey-go" data-v="compare">Compare</button></div>`;
}

function lifeView(L, c, s, ctx) {
  const { esc } = ctx;
  const V = variantOf(L, s), k = sidOf(L, s);
  const years = V.years.map((y, i) => {
    const f = `d_${k}_${i}`, done = !!s[f];
    return `<li class="ody-yr ${done ? 'is-done' : ''}">
      <span class="ody-yr-n">${esc(y[0])}</span>
      <div class="ody-yr-body"><b>${esc(y[1])}</b><p>${esc(y[2])}</p></div>
      <button class="check" data-act="odyssey-flag" data-f="${esc(f)}" aria-pressed="${done}" aria-label="Done: ${esc(y[1])}">${done ? '✓' : ''}</button></li>`;
  }).join('');
  const gauges = c.gauges.map((g, i) => {
    const v = gauge(L, i, s);
    return `<label class="ody-gauge">
      <span class="ody-gauge-top"><b>${esc(g.name)}</b><span data-ody-gv="${esc(`g_${k}_${i}`)}">${v}%</span></span>
      <input type="range" min="0" max="100" step="5" value="${v}" data-ody-g data-bind="meta" data-id="${DOC}" data-field="${esc(`g_${k}_${i}`)}" data-k="ody-g-${esc(k)}-${i}" aria-label="${esc(g.name)}">
      <small class="muted">${esc(g.q)}</small></label>`;
  }).join('');
  const tf = `t_${k}`, tDone = !!s[tf];
  const doneN = V.years.filter((_, i) => s[`d_${k}_${i}`]).length;
  return `<section class="card ody-life ody-${esc(L.c)}">
      <p class="kicker ody-num">${esc(L.num)}</p>
      <h3>${esc(V.title)}</h3>
      <p class="ody-pitch">${esc(V.pitch)}</p>
      ${L.variants ? `<div class="ody-variants" role="group" aria-label="Pick a version">${L.variants.map((v) => `<button class="${v.key === V.key ? 'on' : ''}" data-act="odyssey-variant" data-life="${esc(L.id)}" data-v="${esc(v.key)}" aria-pressed="${v.key === V.key}">${esc(v.label)}</button>`).join('')}</div>` : ''}
    </section>
    <div class="ody-grid ody-${esc(L.c)}">
      <section class="card ody-years">
        <div class="ody-h"><h3>Five years</h3><span class="muted small">${doneN} of ${V.years.length} done</span></div>
        <ol class="ody-tl">${years}</ol>
      </section>
      <div class="ody-side">
        <section class="card ody-gauges"><h3>Gauges</h3>${gauges}<p class="small muted ody-hint">Starting values are guesses. Drag them to your own.</p></section>
        <section class="card"><h3>Questions this life asks</h3><ul class="ody-qs">${V.qs.map((q) => `<li>${esc(q)}</li>`).join('')}</ul></section>
        <section class="card ody-try ${tDone ? 'is-done' : ''}"><h3>Try it this year</h3>
          <div class="ody-try-row"><button class="check" data-act="odyssey-flag" data-f="${esc(tf)}" aria-pressed="${tDone}" aria-label="Done">${tDone ? '✓' : ''}</button><p>${esc(V.test)}</p></div></section>
        <section class="card"><h3>My notes</h3>
          <textarea class="field" data-bind="meta" data-id="${DOC}" data-field="${esc(`n_${k}`)}" data-k="ody-n-${esc(k)}" placeholder="How does this life feel? What excites or scares you?">${esc(s[`n_${k}`] || '')}</textarea></section>
      </div>
    </div>`;
}

function compareView(c, s, ctx) {
  const { esc } = ctx;
  const n = c.gauges.length;
  const totals = c.lives.map((L) => avg(L, s, n));
  const best = Math.max(...totals);
  const order = c.lives.map((L, j) => [L, totals[j]]);
  const tiles = order.map(([L, t]) => `<button class="ody-total ody-${esc(L.c)}" data-act="odyssey-go" data-v="${esc(L.id)}">
      <span class="kicker">${esc(L.short)}${t === best ? ' · highest' : ''}</span><b>${t}%</b><small>${esc(variantOf(L, s).title)}</small></button>`).join('');
  const chart = c.gauges.map((g, i) => `<div class="ody-metric"><h4>${esc(g.name)}</h4>
      ${c.lives.map((L) => { const v = gauge(L, i, s); return `<div class="ody-brow ody-${esc(L.c)}"><span>${esc(L.short)}</span><div class="ody-bar" role="img" aria-label="${esc(L.short)} ${esc(g.name)} ${v} percent"><i style="width:${v}%"></i></div><b>${v}</b></div>`; }).join('')}</div>`).join('');
  const threads = (c.threads || []).map((t) => `<section class="card ody-thread">
      <p class="kicker">${esc(t.eyebrow || '')}</p><h3>${esc(t.title || '')}</h3>
      ${t.text ? `<p>${esc(t.text)}</p>` : ''}
      ${t.flow ? `<div class="ody-flow">${t.flow.map((f) => `<span class="chip ody-${esc(f.c)}">${esc(f.label)}</span>`).join('<span class="muted">→</span>')}</div>` : ''}
      ${t.list ? `<ul class="ody-qs">${t.list.map((x) => `<li><b>${esc(x.b)}:</b> ${esc(x.t)}</li>`).join('')}</ul>` : ''}
      ${t.hint ? `<p class="small muted">${esc(t.hint)}</p>` : ''}</section>`).join('');
  return `<h2 class="sec">Side by <em>side</em></h2>
    <div class="ody-totals">${tiles}</div>
    <section class="card ody-chart"><h3>Gauges by life</h3><div class="ody-metrics">${chart}</div>
      <p class="small muted">Average of the four gauges. Change them inside each life.</p></section>
    <div class="ody-threads">${threads}</div>
    <button class="btn danger ody-reset" data-act="odyssey-reset">Reset gauges, checks and notes</button>`;
}

export function view(ctx) {
  const c = ctx.D().meta['h27-odyssey'];
  if (!c) return ctx.notImported();
  const s = ctx.state('odyssey');
  const ids = c.lives.map((L) => L.id);
  const cur = ctx.ui.odyLife === 'compare' || ids.includes(ctx.ui.odyLife) ? ctx.ui.odyLife : ids[0];
  const head = c.head || {};
  const L = c.lives.find((x) => x.id === cur);
  return `<div class="ody">
    <section class="ody-head"><p class="kicker">${ctx.esc(head.eyebrow || '')}</p>${head.lede ? `<p class="small muted">${ctx.esc(head.lede)}</p>` : ''}</section>
    ${tabs(c, cur, ctx.esc)}
    ${cur === 'compare' ? compareView(c, s, ctx) : lifeView(L, c, s, ctx)}
  </div>`;
}

export function act(name, el, ctx) {
  switch (name) {
    case 'odyssey-go': ctx.setUI({ odyLife: el.dataset.v }); window.scrollTo({ top: 0 }); return true;
    case 'odyssey-variant': ctx.setState('odyssey', { [`v_${el.dataset.life}`]: el.dataset.v }); return true;
    case 'odyssey-flag': { const f = el.dataset.f; ctx.setState('odyssey', { [f]: !ctx.state('odyssey')[f] }); return true; }
    case 'odyssey-reset': {
      const s = ctx.state('odyssey');
      const patch = {};
      for (const [k, v] of Object.entries(s)) if (/^[vgdtn]_/.test(k) && v !== '' && v !== false) patch[k] = typeof v === 'boolean' ? false : '';
      if (!Object.keys(patch).length) { ctx.toast('Nothing to reset'); return true; }
      if (!confirm('Reset all gauges, checks and notes on the Odyssey page? This clears them for both of you.')) return true;
      for (const k of Object.keys(pending)) delete pending[k];
      ctx.setState('odyssey', patch);
      ctx.toast('Reset');
      return true;
    }
  }
  return false;
}

// Gauge labels follow the slider while it moves (the value itself is saved by the app's data-bind).
let wired = false;
export function mount() {
  // keep the chosen life's tab in view in the sideways-scrolling row (phone)
  const on = document.querySelector('.ody-tab.on'), row = on?.parentElement;
  if (row && row.scrollWidth > row.clientWidth) {
    const l = on.offsetLeft - row.offsetLeft, r = l + on.offsetWidth;
    if (l < row.scrollLeft || r > row.scrollLeft + row.clientWidth) row.scrollLeft = l - 16;
  }
  if (wired) return;
  wired = true;
  document.addEventListener('input', (e) => {
    const el = e.target;
    if (!el.matches?.('[data-ody-g]')) return;
    pending[el.dataset.field] = el.value;
    const lbl = document.querySelector(`[data-ody-gv="${CSS.escape(el.dataset.field)}"]`);
    if (lbl) lbl.textContent = `${el.value}%`;
  });
}
