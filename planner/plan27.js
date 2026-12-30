// 2027 page (moved from the 2027 planner hub).
// Content and progress live in Firestore (meta docs 'h27-plan27' and 'h27-plan27-st'), never in this repo.
export const page = { id: 'plan27', label: '2027', title: '2027 <em>plan</em>', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v15H4z"/><path d="M4 10h16M9 3v4M15 3v4"/><path d="M8 14h3M8 17h6"/></svg>' };

const M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const content = (ctx) => ctx.D().meta['h27-plan27'];
const isDone = (ctx, id) => !!ctx.state('plan27')[`done_${id}`];
const tagCls = (t) => `p27-t-${String(t || '').replace(/[^a-z]/g, '')}`;
const range = (a, b) => (a === b ? M[a - 1] : `${M[a - 1]} – ${M[b - 1]}`);

// "This week" = the hub's dated weekly list (week.start..week.end, inclusive).
// Up to and including week.end every item is returned; after it, only the ones still open
// (carried over until ticked), because the hub has no newer weekly list.
function weekItems(c, ctx) {
  const w = c?.week; if (!w?.items?.length) return [];
  const end = ctx.parse(w.end);
  const over = end && ctx.today() > end;
  return w.items.filter((i) => !over || !isDone(ctx, i.id));
}

export function todayItems(ctx) {
  const c = content(ctx); if (!c) return [];
  return weekItems(c, ctx).map((i) => ({ id: i.id, text: i.text, done: isDone(ctx, i.id), lane: c.tags?.[i.tag] || '' }));
}

function row(ctx, c, i, tag) {
  const d = isDone(ctx, i.id), e = ctx.esc;
  return `<li class="item ${d ? 'is-done' : ''}">
    <button class="check" data-act="plan27-tick" data-id="${e(i.id)}" aria-pressed="${d}" aria-label="Done">${d ? '✓' : ''}</button>
    <div class="item-body"><span>${e(i.text)}${tag ? ` <i class="p27-tag ${tagCls(i.tag)}">${e(c.tags?.[i.tag] || '')}</i>` : ''}</span>${i.sub ? `<small>${e(i.sub)}</small>` : ''}</div></li>`;
}

function groupCard(ctx, c, title, items, opts = {}) {
  const n = items.filter((i) => isDone(ctx, i.id)).length;
  return `<section class="card p27-card ${opts.cls || ''}">
    <div class="p27-card-head">${opts.tag ? `<span class="p27-dot ${tagCls(opts.tag)}"></span>` : ''}<h3>${ctx.esc(title)}</h3><small>${n} of ${items.length}</small></div>
    <div class="bar thin"><i style="width:${items.length ? (n / items.length) * 100 : 0}%"></i></div>
    <ul class="items mini p27-list">${items.map((i) => row(ctx, c, i, opts.showTag)).join('')}</ul></section>`;
}

function glance(ctx, c) {
  const e = ctx.esc, t = ctx.today(), cur = t.getFullYear() === 2027 ? t.getMonth() : -1;
  const lanes = c.lanes || [];
  let grid = `<div style="grid-row:1;grid-column:1"></div>${M.map((m, i) => `<div class="p27-mh ${i === cur ? 'now' : ''}" style="grid-column:${i + 2}">${m}</div>`).join('')}`;
  lanes.forEach((ln, r) => {
    grid += `<div class="p27-ln" style="grid-row:${r + 2};grid-column:1">${e(ln.name)}</div>`;
    (c.spans || []).filter((s) => s.lane === ln.name).forEach((s) => {
      grid += `<div class="p27-sp ${tagCls(s.tag)}" style="grid-row:${r + 2};grid-column:${+s.from + 1}/${+s.to + 2}">${e(s.text)}</div>`;
    });
  });
  if (cur >= 0) grid += `<div class="p27-nowline" style="grid-row:2/${lanes.length + 2};grid-column:${cur + 2}"></div>`;
  const list = lanes.map((ln) => `<div class="p27-lane">
      <div class="p27-lane-h"><span class="p27-dot ${tagCls(ln.tag)}"></span><b>${e(ln.name)}</b></div>
      ${(c.spans || []).filter((s) => s.lane === ln.name).map((s) => `<div class="p27-lrow">
        <div class="p27-strip">${M.map((_, i) => `<i class="${i + 1 >= s.from && i + 1 <= s.to ? tagCls(s.tag) : ''} ${i === cur ? 'now' : ''}"></i>`).join('')}</div>
        <div class="p27-lrow-t"><small>${range(+s.from, +s.to)}</small><span>${e(s.text)}</span></div></div>`).join('')}
    </div>`).join('');
  return `<section class="card p27-glance" aria-label="2027 at a glance">
    <div class="p27-yr" style="grid-template-rows:auto repeat(${lanes.length},auto)">${grid}</div>
    <div class="p27-lanes">${list}</div></section>`;
}

function quarterTitle(e, t) {
  const k = String(t).indexOf(':');
  return k < 0 ? e(t) : `${e(t.slice(0, k))} <em>${e(t.slice(k + 1).trim())}</em>`;
}

export function view(ctx) {
  const c = content(ctx);
  if (!c) return ctx.notImported();
  const e = ctx.esc, w = c.week || { items: [] }, qs = c.quarters || [];
  const all = [...(w.items || []), ...qs.flatMap((q) => (q.groups || []).flatMap((g) => g.items || []))];
  const doneN = all.filter((i) => isDone(ctx, i.id)).length;
  const runs = (p) => (p.runs || []).map((r) => { const t = e(r.t); return r.b ? `<b>${t}</b>` : r.i ? `<i>${t}</i>` : t; }).join('');
  const jumps = [['p27-wk', 'This week'], ...qs.map((q) => [`p27-${q.id}`, String(q.title).split(':')[0]]), ...(c.visa ? [['p27-visa', c.visa.heading]] : [])];

  return `<div class="p27">
  <section class="card blue p27-hero">
    <span class="kicker">The year</span>
    <h2>${e(c.title)}</h2>
    <p>${e(c.intro)}</p>
    <div class="p27-stats">
      <div><b>${doneN} / ${all.length}</b><span>steps done this year</span></div>
      ${(c.stats || []).map((s) => `<div><b>${e(s.value)}</b><span>${e(s.label)}</span></div>`).join('')}
    </div>
    <div class="bar thin"><i style="width:${all.length ? (doneN / all.length) * 100 : 0}%"></i></div>
  </section>
  <div class="chip-row p27-jumps">${jumps.map(([id, l]) => `<button class="pill" data-act="plan27-jump" data-to="${e(id)}">${e(l)}</button>`).join('')}</div>

  <h2 class="sec">Year at a <em>glance</em></h2>
  ${glance(ctx, c)}

  <div class="p27-wk-wrap" id="p27-wk">
    <h2 class="sec">${e(w.heading || 'This week')}</h2>
    ${w.note ? `<p class="muted small p27-note-l">${e(w.note)}</p>` : ''}
    ${groupCard(ctx, c, w.label || 'This week', w.items || [], { cls: 'p27-week', showTag: true })}
  </div>

  ${qs.map((q) => `<div class="p27-q" id="p27-${e(q.id)}">
    <h2 class="sec">${quarterTitle(e, q.title)}</h2>
    ${q.note ? `<p class="muted small p27-note-l">${e(q.note)}</p>` : ''}
    <div class="p27-grid">${(q.groups || []).map((g) => groupCard(ctx, c, g.title, g.items || [], { tag: g.tag })).join('')}</div>
  </div>`).join('')}

  ${c.visa ? `<div class="p27-visa" id="p27-visa">
    <h2 class="sec">${e(c.visa.heading)}</h2>
    <section class="card butter p27-visa-card">${(c.visa.paras || []).map((p) => `<p class="${p.fine ? 'muted small' : ''}">${runs(p)}</p>`).join('')}</section>
  </div>` : ''}
</div>`;
}

export function act(name, el, ctx) {
  if (name === 'plan27-tick') {
    const id = el.dataset.id; if (!id) return true;
    ctx.setState('plan27', { [`done_${id}`]: !isDone(ctx, id) });
    return true;
  }
  if (name === 'plan27-jump') {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(el.dataset.to)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    return true;
  }
  return false;
}
