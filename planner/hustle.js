// Side hustle page (moved from the 2027 planner hub).
// Content and progress live in Firestore (meta docs 'h27-hustle' and 'h27-hustle-st'), never in this repo.
// Ticks: roadmap item <id> -> 'hs_<id>', Etsy item <id> -> 'et_<id>'; who ticked -> 'hsby_<id>' / 'etby_<id>' ('p1' | 'p2' | '').
export const page = { id: 'hustle', label: 'Side hustle', title: 'Side <em>hustle</em>', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16l-1 13H5z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>' };

const FIT = { great: 'Great fit', good: 'Good fit', stretch: 'Stretch' };
const openAI = new Set(); // ideas whose "How to use Claude" panel is open (this device only)

const content = (ctx) => ctx.D().meta['h27-hustle'];
const tabOf = (ctx) => (ctx.ui.hustleTab === 'etsy' ? 'etsy' : 'road');
const roadItems = (c) => c.roadmap.plan.flatMap((cl) => cl.ideas.flatMap((i) => i.groups.flatMap((g) => g.items)));
const etsyItems = (part) => part.sections.flatMap((s) => s.items || []);
const tally = (ctx, pre, items) => { const s = ctx.state('hustle'); return items.filter((i) => s[`${pre}_${i.id}`]).length; };

function rich(ctx, rs) {
  const e = ctx.esc;
  return (rs || []).map(([k, t]) => (k === 'b' ? `<b>${e(t)}</b>`
    : k === 'q' ? `<q class="hs-q">${e(t)}</q><button class="hs-copy" data-act="hustle-copy" data-t="${e(t)}" aria-label="Copy prompt">Copy</button>`
      : e(t))).join('');
}

function progress(done, total, label) {
  const pct = total ? Math.round((done / total) * 100) : 0;
  return `<div class="hs-prog"><div class="hs-prog-row"><span>${label}</span><b>${done} / ${total}</b></div>
    <div class="bar thin" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="width:${pct}%"></i></div></div>`;
}

function tick(ctx, pre, it, name, sub, extra = '') {
  const e = ctx.esc, s = ctx.state('hustle');
  const d = !!s[`${pre}_${it.id}`], by = s[`${pre}by_${it.id}`];
  return `<li class="item hs-item ${d ? 'is-done' : ''}">
    <button class="check" data-act="hustle-tick" data-f="${e(pre)}" data-id="${e(it.id)}" aria-pressed="${d}" aria-label="Done">${d ? '✓' : ''}</button>
    <div class="item-body"><span>${e(name)}</span>${sub ? `<small>${e(sub)}</small>` : ''}</div>
    ${extra}${d && (by === 'p1' || by === 'p2') ? `<span class="dot ${by}" title="Ticked by ${e(ctx.nameOf(by))}"></span>` : ''}</li>`;
}

function table(ctx, t, cls = '') {
  const e = ctx.esc;
  return `<div class="hs-tbl ${cls}"><table><thead><tr>${t.cols.map((c) => `<th scope="col">${e(c)}</th>`).join('')}</tr></thead>
    <tbody>${t.rows.map((r) => `<tr>${r.map((c) => `<td>${e(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

function staticSec(ctx, s, i, where) {
  const e = ctx.esc;
  return `<section class="hs-block" id="hs-${where}-${i}">
    <h3 class="sec">${e(s.title)}</h3>${s.sub ? `<p class="muted small hs-sub">${e(s.sub)}</p>` : ''}
    ${s.facts ? `<div class="hs-facts">${s.facts.map(([a, b]) => `<div class="card hs-fact"><b>${e(a)}</b><p class="small">${e(b)}</p></div>`).join('')}</div>` : ''}
    ${s.rules ? `<div class="card butter hs-rules"><ol>${s.rules.map((r) => `<li>${e(r)}</li>`).join('')}</ol></div>` : ''}
    ${s.steps ? `<div class="card hs-steps">${s.stepsTitle ? `<h3>${e(s.stepsTitle)}</h3>` : ''}<ol>${s.steps.map((r) => `<li>${rich(ctx, r)}</li>`).join('')}</ol></div>` : ''}
    ${s.warn ? `<div class="card hs-warn"><p class="small">${rich(ctx, s.warn)}</p></div>` : ''}
    ${s.table ? table(ctx, s.table) : ''}
  </section>`;
}

function idea(ctx, i) {
  const e = ctx.esc, items = i.groups.flatMap((g) => g.items), d = tally(ctx, 'hs', items), m = i.meta;
  const ai = openAI.has(i.id);
  return `<article class="card hs-idea">
    <div class="hs-idea-head"><h3>${e(i.title)}</h3><span class="hs-count ${d === items.length && items.length ? 'full' : ''}">${d} / ${items.length}</span></div>
    ${m ? `<div class="hs-meta">${m.fit ? `<span class="hs-mc fit-${e(m.fit)}">${e(FIT[m.fit] || m.fit)}</span>` : ''}
      ${[['Upkeep', m.upkeep], ['Start-up', m.cost], ['First money', m.first], ['Time', m.hours]].filter(([, v]) => v).map(([k, v]) => `<span class="hs-mc">${k} <b>${e(v)}</b></span>`).join('')}</div>` : ''}
    ${i.why ? `<p class="hs-why">${e(i.why)}</p>` : ''}
    ${i.note ? `<p class="small muted">${e(i.note)}</p>` : ''}
    ${i.pick ? `<p class="small hs-pick">${rich(ctx, i.pick)}</p>` : ''}
    ${i.claude?.length ? `<button class="hs-ai-btn ${ai ? 'on' : ''}" data-act="hustle-ai" data-id="${e(i.id)}" aria-expanded="${ai}">How to use Claude <span>${ai ? '−' : '+'}</span></button>
      ${ai ? `<ol class="hs-ai">${i.claude.map((r) => `<li>${rich(ctx, r)}</li>`).join('')}</ol>` : ''}` : ''}
    ${i.groups.map((g) => `<div class="hs-group ${g.warn ? 'warn' : ''}">${g.name ? `<p class="kicker">${e(g.name)}</p>` : ''}
      <ul class="items mini">${g.items.map((it) => tick(ctx, 'hs', it, it.t, it.sub)).join('')}</ul></div>`).join('')}
    ${i.prices?.length ? table(ctx, { cols: ['Package', 'Price'], rows: i.prices }, 'hs-prices') : ''}
  </article>`;
}

function roadmap(ctx, c) {
  const e = ctx.esc, r = c.roadmap, all = roadItems(c);
  const jumps = [...r.before.map((s, i) => [`hs-before-${i}`, s.title]), ...r.plan.map((cl) => [`hs-cl-${cl.id}`, cl.title]), ...r.after.map((s, i) => [`hs-after-${i}`, s.title])];
  return `<section class="card blue hs-intro">
      <p class="kicker">${e(r.eyebrow)}</p><h3>${e(r.title)}</h3><p class="small">${e(r.intro)}</p>
      ${progress(tally(ctx, 'hs', all), all.length, 'Overall progress')}
      <button class="btn soft hs-link" data-act="hustle-tab" data-v="etsy">Etsy shop checklist ${ctx.I.right}</button>
    </section>
    <div class="chip-row hs-jump">${jumps.map(([id, t]) => `<button class="pill" data-act="hustle-jump" data-to="${e(id)}">${e(t)}</button>`).join('')}</div>
    ${r.before.map((s, i) => staticSec(ctx, s, i, 'before')).join('')}
    ${r.plan.map((cl) => {
      const its = cl.ideas.flatMap((i) => i.groups.flatMap((g) => g.items));
      return `<section class="hs-cluster" id="hs-cl-${e(cl.id)}">
        <h3 class="sec">${e(cl.title)} <small class="hs-sec-n">${tally(ctx, 'hs', its)} / ${its.length}</small></h3>
        ${cl.blurb ? `<p class="muted small hs-sub">${e(cl.blurb)}</p>` : ''}
        <div class="hs-ideas">${cl.ideas.map((i) => idea(ctx, i)).join('')}</div></section>`;
    }).join('')}
    ${r.after.map((s, i) => staticSec(ctx, s, i, 'after')).join('')}
    ${r.footer?.length ? `<div class="hs-foot">${r.footer.map((f) => `<p class="small muted">${e(f)}</p>`).join('')}</div>` : ''}`;
}

function etsy(ctx, c) {
  const e = ctx.esc, t = c.etsy, all = t.parts.flatMap(etsyItems);
  const sec = (p, s, si) => {
    if (s.kind === 'pitch') return `<div class="hs-pitch">${s.blocks.map((b) => `<div class="card hs-quote"><p class="kicker">${e(b.label)}</p><p>${e(b.text)}</p>
      <button class="btn soft hs-copy-btn" data-act="hustle-copy" data-t="${e(b.text)}">Copy</button></div>`).join('')}</div>`;
    if (s.kind === 'table') return `<div class="hs-esec wide"><h4>${e(s.title)}</h4>${table(ctx, s)}</div>`;
    if (s.kind === 'note') return `<p class="small muted hs-tip wide">${e(s.text)}</p>`;
    const its = s.items || [];
    return `<div class="card hs-esec"><div class="hs-idea-head"><h4>${e(s.title)}${s.when ? ` <span class="hs-when ${s.now ? 'now' : ''}">${e(s.when)}</span>` : ''}</h4>
      <span class="hs-count ${tally(ctx, 'et', its) === its.length && its.length ? 'full' : ''}">${tally(ctx, 'et', its)} / ${its.length}</span></div>
      <ul class="items mini">${its.map((it) => tick(ctx, 'et', it, it.name, it.note, it.price ? `<span class="hs-price">${e(it.price)}</span>` : '')).join('')}</ul></div>`;
  };
  return `<section class="card blue hs-intro">
      <p class="kicker">${e(t.eyebrow)}</p><h3>${e(t.title)}</h3><p class="small">${e(t.lede)}</p>
      ${progress(tally(ctx, 'et', all), all.length, 'Overall progress')}
      <button class="btn soft hs-link" data-act="hustle-tab" data-v="road">${ctx.I.left} Big picture</button>
    </section>
    <div class="chip-row hs-jump">${t.parts.map((p) => { const its = etsyItems(p); return `<button class="pill" data-act="hustle-jump" data-to="hs-p-${e(p.id)}">${e(p.nav)}${its.length ? ` <small>${tally(ctx, 'et', its)}/${its.length}</small>` : ''}</button>`; }).join('')}</div>
    ${t.parts.map((p) => `<section class="hs-part" id="hs-p-${e(p.id)}">
      <h3 class="sec">${e(p.title)}</h3>${p.sub ? `<p class="muted small hs-sub">${e(p.sub)}</p>` : ''}
      <div class="hs-egrid">${p.sections.map((s, si) => sec(p, s, si)).join('')}</div></section>`).join('')}`;
}

export function view(ctx) {
  const c = content(ctx);
  if (!c?.roadmap || !c?.etsy) return ctx.notImported();
  const tab = tabOf(ctx);
  const nRoad = roadItems(c), nEtsy = c.etsy.parts.flatMap(etsyItems);
  return `<div class="hs">
    <div class="seg hs-seg">
      <button class="${tab === 'road' ? 'on' : ''}" data-act="hustle-tab" data-v="road">Roadmap · ${tally(ctx, 'hs', nRoad)}/${nRoad.length}</button>
      <button class="${tab === 'etsy' ? 'on' : ''}" data-act="hustle-tab" data-v="etsy">Etsy checklist · ${tally(ctx, 'et', nEtsy)}/${nEtsy.length}</button>
    </div>
    ${tab === 'etsy' ? etsy(ctx, c) : roadmap(ctx, c)}
  </div>`;
}

// Older browsers and some embedded views refuse navigator.clipboard; fall back to a hidden textarea.
function copyFallback(text) {
  const ta = document.createElement('textarea');
  ta.value = text; ta.setAttribute('readonly', '');
  ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
  document.body.appendChild(ta); ta.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { ok = false; }
  ta.remove();
  return ok;
}

async function copy(ctx, text, btn) {
  let ok = false;
  try { await navigator.clipboard.writeText(text); ok = true; } catch { ok = copyFallback(text); }
  if (!ok) { ctx.toast("Couldn't copy. Select the text and copy it instead."); return; }
  const old = btn.textContent; btn.textContent = 'Copied';
  setTimeout(() => { if (btn.isConnected) btn.textContent = old; }, 1500);
}

export function act(name, el, ctx) {
  switch (name) {
    case 'hustle-tab':
      ctx.setUI({ hustleTab: el.dataset.v === 'etsy' ? 'etsy' : 'road' });
      window.scrollTo(0, 0);
      return true;
    case 'hustle-tick': {
      const { f, id } = el.dataset;
      if (f !== 'hs' && f !== 'et') return true;
      const on = !ctx.state('hustle')[`${f}_${id}`];
      ctx.setState('hustle', { [`${f}_${id}`]: on, [`${f}by_${id}`]: on ? ctx.me : '' });
      return true;
    }
    case 'hustle-ai': {
      const id = el.dataset.id;
      if (openAI.has(id)) openAI.delete(id); else openAI.add(id);
      ctx.render();
      return true;
    }
    case 'hustle-copy':
      copy(ctx, el.dataset.t || '', el);
      return true;
    case 'hustle-jump':
      document.getElementById(el.dataset.to)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return true;
  }
  return false;
}
