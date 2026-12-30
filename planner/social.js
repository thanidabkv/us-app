// Social page (moved from the 2027 planner hub).
// Content and progress live in Firestore (meta docs 'h27-social' and 'h27-social-st'), never in this repo.
export const page = { id: 'social', label: 'Social', title: 'Social <em>ideas</em>', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.5"/><circle cx="16.8" cy="7.2" r=".8"/></svg>' };

const ID = 'social';
const ST_DOC = 'h27-social-st';
const TABS = [['posts', 'Posts'], ['shoot', 'Shoot week'], ['bank', 'Idea bank'], ['saves', 'Saves'], ['guide', 'Guide']];
const STATUSES = [['outline', 'Outline'], ['drafted', 'Drafted'], ['ready', 'Ready'], ['posted', 'Posted']];

const content = (ctx) => ctx.D().meta['h27-social'];
const pad2 = (n) => String(n).padStart(2, '0');
const iso = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const monday = (ctx) => { const t = ctx.today(); return ctx.addDays(t, -((t.getDay() + 6) % 7)); };
const wk = (ctx) => iso(monday(ctx)).replace(/-/g, '');
const fkey = (s) => String(s).replace(/[^A-Za-z0-9_-]/g, '_');
const statKey = (ref) => `stat_${fkey(String(ref).replace(/^so-/, '')).slice(0, 60)}`;
const tikUrl = (vid) => `https://www.tiktok.com/@/video/${encodeURIComponent(vid)}`;

// Photos imported as items in list 'h27:photos', matched by file name.
function photoMap(ctx) {
  const m = {};
  for (const [id, it] of Object.entries(ctx.D().items || {})) {
    if (it?.list !== 'h27:photos' || !it.name || !it.img) continue;
    if (!m[it.name] || id.startsWith('h27-photo-')) m[it.name] = it.img;
  }
  return m;
}

const postPhotos = (p) => p.blocks.filter((b) => b.t === 'gal').flatMap((b) => b.photos || []);

function statusOf(ctx, c, ref) {
  const row = c.status.find((r) => r.ref === ref);
  if (!row) return '';
  return ctx.state(ID)[statKey(ref)] || row.st;
}
function postStatus(ctx, c, p) { return statusOf(ctx, c, p.id) || statusOf(ctx, c, p.series); }
const stLabel = (s) => (STATUSES.find(([k]) => k === s) || [s, s])[1];
const stPill = (ctx, s) => (s ? `<span class="soc-st s-${ctx.esc(s)}">${ctx.esc(stLabel(s))}</span>` : '');

// ── blocks (shared by post sheets and the guide) ──
const para = (ctx, x) => ctx.esc(x).replace(/\n/g, '<br>');
function blocksHTML(ctx, blocks, opts = {}) {
  const { esc } = ctx;
  const photos = opts.photos || {};
  return blocks.map((b, i) => {
    switch (b.t) {
      case 'p': return `<p class="soc-p">${para(ctx, b.x)}</p>`;
      case 'credit': return `<p class="soc-credit small muted">${para(ctx, b.x)}</p>`;
      case 'h': return `<h4 class="soc-h">${esc(b.x)}</h4>`;
      case 'ol': return `<ol class="soc-ol">${b.items.map((x) => `<li>${para(ctx, x)}</li>`).join('')}</ol>`;
      case 'quote': return `<blockquote class="soc-quote">${b.paras.map((x) => `<p>${para(ctx, x)}</p>`).join('')}</blockquote>`;
      case 'table': return `<div class="soc-table"><table><thead><tr>${b.head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${b.rows.map((r) => `<tr>${r.map((c) => `<td>${para(ctx, c.x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
      case 'paste': return `<div class="soc-paste"><pre>${esc(b.x)}</pre><button class="btn soft soc-copy" data-act="social-copy" data-id="${esc(opts.postId || '')}" data-i="${i}">Copy</button></div>`;
      case 'gal': {
        const names = (b.photos || []).filter((n) => photos[n]);
        if (!names.length || opts.noGal) return '';
        return `<div class="soc-gal">${names.map((n) => `<button class="soc-ph" data-act="social-photo" data-v="${esc(n)}" data-id="${esc(opts.postId || '')}" aria-label="Open photo"><img src="${photos[n]}" alt="" loading="lazy"></button>`).join('')}</div>`;
      }
      default: return '';
    }
  }).join('');
}

// ── view ──
export function view(ctx) {
  const c = content(ctx);
  if (!c) return ctx.notImported();
  const tab = TABS.some(([k]) => k === ctx.ui.socTab) ? ctx.ui.socTab : 'posts';
  const body = { posts: viewPosts, shoot: viewShoot, bank: viewBank, saves: viewSaves, guide: viewGuide }[tab](ctx, c);
  return `<div class="soc">
    <div class="chip-row soc-tabs">${TABS.map(([k, l]) => `<button class="pill ${k === tab ? 'dark' : ''}" data-act="social-tab" data-v="${k}">${l}</button>`).join('')}</div>
    ${body}
  </div>`;
}

function viewPosts(ctx, c) {
  const { esc } = ctx;
  const s = ctx.state(ID);
  const photos = photoMap(ctx);
  const added = Object.keys(s).filter((k) => /^raw_\d+$/.test(k) && s[k]).sort((a, b) => +a.slice(4) - +b.slice(4));
  const status = `<section class="card soc-status">
      <h3>Status <em>board</em></h3>
      <ul class="soc-rows">${c.status.map((r, i) => {
        const cur = s[statKey(r.ref)] || r.st;
        return `<li class="soc-row">
          <button class="soc-row-main" data-act="social-open" data-id="${esc(r.ref)}"><b>${esc(r.post)}</b>${r.left ? `<small>${esc(r.left)}</small>` : ''}</button>
          <select class="soc-st s-${esc(cur)}" data-bind="meta" data-id="${ST_DOC}" data-field="${statKey(r.ref)}" data-k="soc-st-${i}" aria-label="Status">
            ${STATUSES.map(([k, l]) => `<option value="${k}" ${k === cur ? 'selected' : ''}>${l}</option>`).join('')}
          </select></li>`;
      }).join('')}</ul>
    </section>`;
  const raw = `<section class="card butter soc-raw">
      <h3>Idea <em>dump</em></h3>
      ${c.rawNote ? `<p class="small muted">${esc(c.rawNote)}</p>` : ''}
      <ol class="soc-ol soc-raw-list">${c.raw.map((x) => `<li>${esc(x)}</li>`).join('')}${added.map((k) => `<li>${esc(s[k])} <button class="x" data-act="social-raw-del" data-v="${k}" aria-label="Remove">✕</button></li>`).join('')}</ol>
      <div class="add-row soc-add"><input data-k="soc-raw-add" placeholder="Add an idea…" autocomplete="off" enterkeyhint="done" aria-label="New idea"><button class="btn" data-act="social-raw-add">Add</button></div>
    </section>`;
  const series = c.series.map((se) => {
    const ps = c.posts.filter((p) => p.series === se.id);
    if (!ps.length) return '';
    return `<h2 class="sec soc-series-h" id="soc-${esc(se.id)}">${esc(se.title)}</h2>
      <div class="soc-posts">${ps.map((p) => postCard(ctx, c, p, photos)).join('')}</div>`;
  }).join('');
  return `${c.intro ? `<p class="soc-intro">${esc(c.intro)}</p>` : ''}
    <div class="soc-two">${status}${raw}</div>
    ${series}`;
}

function postCard(ctx, c, p, photos) {
  const { esc } = ctx;
  const names = postPhotos(p).filter((n) => photos[n]);
  const q = p.blocks.find((b) => b.t === 'quote');
  const ol = p.blocks.find((b) => b.t === 'ol');
  const paste = p.blocks.find((b) => b.t === 'paste');
  const excerpt = q ? q.paras[0] : paste ? paste.x.split('\n')[0] : ol ? ol.items[0] : (p.blocks.find((b) => b.t === 'p') || {}).x || '';
  const st = postStatus(ctx, c, p);
  return `<button class="card soc-post" data-act="social-post" data-id="${esc(p.id)}">
    ${names.length ? `<span class="soc-cover"><img src="${photos[names[0]]}" alt="" loading="lazy">${names.length > 1 ? `<i>+${names.length - 1}</i>` : ''}</span>` : `<span class="soc-cover soc-nocover">${ctx.st('sparkle')}</span>`}
    <span class="soc-post-meta">${p.kicker ? `<small class="kicker">${esc(p.kicker)}</small>` : ''}${stPill(ctx, st)}</span>
    <b class="soc-post-title">${esc(p.title)}</b>
    ${excerpt ? `<span class="soc-excerpt">${esc(excerpt)}</span>` : ''}
  </button>`;
}

function viewShoot(ctx, c) {
  const { esc } = ctx;
  const s = ctx.state(ID);
  const w = wk(ctx);
  const mon = monday(ctx), sun = ctx.addDays(mon, 6);
  let tot = 0, dn = 0;
  const groups = c.shots.map((g) => `<section class="card soc-shot">
      <h3>${esc(g.title)}</h3><p class="kicker">${esc(g.when || '')}</p>
      <ul class="items">${g.items.map((it) => {
        tot++; const on = !!s[`shot_${w}_${fkey(it.id)}`]; if (on) dn++;
        return `<li class="item ${on ? 'is-done' : ''}">
          <button class="check" data-act="social-shot" data-v="${esc(it.id)}" aria-pressed="${on}" aria-label="Filmed">${on ? '✓' : ''}</button>
          <span class="item-body"><span>${esc(it.name)}</span><small class="soc-wrap">${esc(it.tip)}</small>
          <span class="soc-tags">${(it.used || []).map((u) => `<span class="soc-tag">${esc(u)}</span>`).join('')}</span></span></li>`;
      }).join('')}</ul></section>`).join('');
  const ti = (ctx.today().getDay() + 6) % 7;
  const days = c.week.map((d, i) => {
    const on = !!s[`post_${w}_${fkey(d.d)}`];
    return `<button class="soc-day ${i === ti ? 'today' : ''} ${on ? 'on' : ''}" data-act="social-posted" data-v="${esc(d.d)}" aria-pressed="${on}">
      <span class="soc-day-d">${esc(d.d)}${i === ti ? ' · Today' : ''}</span>
      <b>${esc(d.post)}</b><small>${esc(d.pillar)}</small>
      <span class="soc-day-tick">${on ? '✓ Posted' : 'Mark posted'}</span></button>`;
  }).join('');
  return `<section class="card blue soc-weekhead">
      <small class="kicker">Week of ${ctx.fmt(mon)} – ${ctx.fmt(sun)}</small>
      <h3>Shot <em>list</em></h3>
      <p class="small">Shoot once, post all week. Ticks start fresh each Monday.</p>
      <div class="soc-prog"><div class="bar"><i style="width:${tot ? (dn / tot) * 100 : 0}%"></i></div><span>${dn}/${tot} filmed</span></div>
      ${dn ? `<button class="btn ghost soc-clear" data-act="social-clear-shots">Clear shots</button>` : ''}
    </section>
    <div class="soc-shots">${groups}</div>
    <h2 class="sec">Posting <em>week</em></h2>
    <p class="small muted soc-sub">Reels also go to TikTok, without the watermark.</p>
    <div class="soc-days">${days}</div>`;
}

function viewBank(ctx, c) {
  const { esc } = ctx;
  const s = ctx.state(ID);
  let all = 0, used = 0;
  const groups = c.ideas.map((g) => {
    const u = g.items.filter((it) => s[`used_${fkey(it.id)}`]).length;
    all += g.items.length; used += u;
    return `<section class="card soc-bank">
      <h3>${esc(g.title)}</h3><p class="kicker">${u} of ${g.items.length} used</p>
      ${g.note ? `<p class="small muted soc-note">${esc(g.note)}</p>` : ''}
      <ul class="items mini">${g.items.map((it) => {
        const on = !!s[`used_${fkey(it.id)}`];
        return `<li class="item ${on ? 'is-done' : ''}">
          <span class="item-body soc-idea">${it.th ? `<span lang="th" class="soc-th">${esc(it.th)}</span>` : ''}<span class="soc-en">${esc(it.en)}</span></span>
          <button class="soc-used ${on ? 'on' : ''}" data-act="social-used" data-v="${esc(it.id)}" aria-pressed="${on}">${on ? 'Used ✓' : 'Used'}</button></li>`;
      }).join('')}</ul></section>`;
  }).join('');
  return `<p class="soc-intro"><b>${used} of ${all}</b> ideas used. Tap Used once you post one.</p>
    <div class="soc-masonry">${groups}</div>`;
}

function savesData(ctx, c) {
  const s = ctx.state(ID);
  const ids = c.rvIds || [];
  const choice = (v) => s[`rv_${v}`] || '';
  const cols = [...(c.rvCols || [])];
  for (const v of ids) { const x = choice(v); if (x && !cols.includes(x)) cols.push(x); }
  return { s, ids, choice, cols };
}

function viewSaves(ctx, c) {
  const { esc } = ctx;
  const { s, ids, choice, cols } = savesData(ctx, c);
  if (!ids.length) return `<section class="card"><p class="muted">No saved videos to sort.</p></section>`;
  const pos = Math.max(0, Math.min(ids.length - 1, +s.rv_pos || 0));
  const vid = ids[pos], cur = choice(vid);
  const sorted = ids.filter((v) => choice(v)).length;
  const counts = Object.fromEntries(cols.map((k) => [k, ids.filter((v) => choice(v) === k).length]));
  const filter = ctx.ui.socCol && cols.includes(ctx.ui.socCol) ? ctx.ui.socCol : '';
  const list = filter ? ids.filter((v) => choice(v) === filter) : [];
  const review = `<section class="card butter soc-review">
      <small class="kicker">Video ${pos + 1} of ${ids.length}${s.rv_done ? ' · review finished' : ''}</small>
      <h3>Sort your <em>saves</em></h3>
      <div class="soc-prog"><div class="bar"><i style="width:${(sorted / ids.length) * 100}%"></i></div><span>${sorted}/${ids.length} sorted</span></div>
      <a class="btn soft soc-open" href="${tikUrl(vid)}" target="_blank" rel="noopener noreferrer">Open this video</a>
      <p class="small soc-now">${cur ? `In <b>${esc(cur)}</b>` : 'Not sorted yet'}</p>
      <div class="chips soc-pick">${cols.map((k) => `<button class="chip ${k === cur ? 'burg' : ''}" data-act="social-rv-set" data-v="${esc(k)}">${esc(k)}</button>`).join('')}
        ${cur ? `<button class="chip" data-act="social-rv-set" data-v="">Clear</button>` : ''}</div>
      <div class="add-row soc-add"><input data-k="soc-rv-new" placeholder="New collection…" autocomplete="off" enterkeyhint="done" aria-label="New collection"><button class="btn" data-act="social-rv-new">Add</button></div>
      <div class="btn-row soc-steps">
        <button class="btn ghost" data-act="social-rv-step" data-v="-1" ${pos === 0 ? 'disabled' : ''}>${ctx.I.left} Back</button>
        <button class="btn" data-act="social-rv-step" data-v="1" ${pos >= ids.length - 1 ? 'disabled' : ''}>Next ${ctx.I.right}</button>
      </div>
      <button class="link small" data-act="social-rv-done">${s.rv_done ? 'Reopen the review' : 'Mark the review finished'}</button>
    </section>`;
  const colsCard = `<section class="card soc-cols">
      <h3>Collections</h3>
      <div class="chips">${cols.filter((k) => counts[k]).map((k) => `<button class="chip ${k === filter ? 'burg' : ''}" data-act="social-col" data-v="${esc(k)}">${esc(k)} <b>${counts[k]}</b></button>`).join('')}</div>
      ${filter ? `<ul class="items mini soc-vids">${list.map((v) => `<li class="item"><span class="item-body"><span>Video ${ids.indexOf(v) + 1}</span></span>
          <button class="link small" data-act="social-rv-go" data-v="${ids.indexOf(v)}">Sort</button>
          <a class="link small" href="${tikUrl(v)}" target="_blank" rel="noopener noreferrer">Open</a></li>`).join('')}</ul>` : '<p class="small muted">Tap a collection to see its videos.</p>'}
    </section>`;
  return `<div class="soc-two">${review}${colsCard}</div>`;
}

function viewGuide(ctx, c) {
  const { esc } = ctx;
  return c.series.map((se) => {
    const gs = c.guide.filter((g) => g.group === se.id);
    const intro = se.blocks.filter((b) => b.t !== 'gal');
    if (!gs.length) return '';
    return `<h2 class="sec soc-series-h">${esc(se.title)}</h2>
      ${intro.length ? `<div class="soc-guide-intro">${blocksHTML(ctx, intro)}</div>` : ''}
      <div class="soc-masonry">${gs.map((g) => `<section class="card soc-guide"><h3>${esc(g.title)}</h3>${blocksHTML(ctx, g.blocks)}</section>`).join('')}</div>`;
  }).join('') + (c.note ? `<p class="small muted soc-sub">${esc(c.note)}</p>` : '');
}

// ── sheets ──
export function sheet(s, ctx, top) {
  const c = content(ctx);
  if (!c) return null;
  const { esc } = ctx;
  const photos = photoMap(ctx);
  if (s.photo) {
    const list = (s.list || [s.photo]).filter((n) => photos[n]);
    const i = Math.max(0, list.indexOf(s.photo));
    const name = list[i];
    if (!name) return null;
    return `<div class="soc soc-sheet">${top('Photo <em>' + (i + 1) + ' of ' + list.length + '</em>')}
      <img class="soc-big" src="${photos[name]}" alt="">
      <div class="btn-row soc-steps">
        ${s.post ? `<button class="btn ghost" data-act="social-post" data-id="${esc(s.post)}">${ctx.I.back} Back to post</button>` : ''}
        ${list.length > 1 ? `<button class="btn soft" data-act="social-photo-step" data-v="-1" aria-label="Previous photo">${ctx.I.left}</button><button class="btn soft" data-act="social-photo-step" data-v="1" aria-label="Next photo">${ctx.I.right}</button>` : ''}
      </div></div>`;
  }
  if (s.post) {
    const p = c.posts.find((x) => x.id === s.post);
    if (!p) return null;
    const st = postStatus(ctx, c, p);
    return `<div class="soc soc-sheet">${top(esc(p.title))}
      <p class="soc-sheet-meta">${p.kicker ? `<small class="kicker">${esc(p.kicker)}</small>` : ''}${stPill(ctx, st)}</p>
      ${blocksHTML(ctx, p.blocks, { photos, postId: p.id })}</div>`;
  }
  return null;
}

// ── actions ──
export function act(name, el, ctx) {
  if (!name.startsWith('social-')) return false;
  const c = content(ctx);
  if (!c) return true;
  const v = el.dataset.v;
  const s = ctx.state(ID);
  switch (name) {
    case 'social-tab': ctx.setUI({ socTab: v }); window.scrollTo(0, 0); break;
    case 'social-post': ctx.setUI({ sheet: { type: 'hub', page: ID, post: el.dataset.id } }); break;
    case 'social-open': {
      const ref = el.dataset.id;
      if (c.posts.some((p) => p.id === ref)) ctx.setUI({ sheet: { type: 'hub', page: ID, post: ref } });
      else { ctx.setUI({ socTab: 'posts' }); document.getElementById(`soc-${ref}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      break;
    }
    case 'social-photo': {
      const p = c.posts.find((x) => x.id === el.dataset.id);
      const list = p ? postPhotos(p) : [v];
      ctx.setUI({ sheet: { type: 'hub', page: ID, photo: v, list, post: p ? p.id : '' } });
      break;
    }
    case 'social-photo-step': {
      const sh = ctx.ui.sheet; if (!sh?.photo) break;
      const photos = photoMap(ctx);
      const list = (sh.list || []).filter((n) => photos[n]);
      if (!list.length) break;
      const i = (list.indexOf(sh.photo) + +v + list.length) % list.length;
      ctx.setUI({ sheet: { ...sh, photo: list[i] } });
      break;
    }
    case 'social-copy': {
      const p = c.posts.find((x) => x.id === el.dataset.id);
      const b = p?.blocks[+el.dataset.i];
      if (!b?.x) break;
      const fallback = () => {
        const ta = document.createElement('textarea');
        ta.value = b.x; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
        (el.closest('dialog') || document.body).appendChild(ta); ta.select();
        let ok = false; try { ok = document.execCommand('copy'); } catch { /* not allowed */ }
        ta.remove();
        ctx.toast(ok ? 'Copied' : "Couldn't copy");
      };
      if (navigator.clipboard?.writeText) navigator.clipboard.writeText(b.x).then(() => ctx.toast('Copied'), fallback);
      else fallback();
      break;
    }
    case 'social-raw-add': addRaw(el, ctx); break;
    case 'social-raw-del': ctx.setState(ID, { [v]: '' }); break;
    case 'social-shot': { const k = `shot_${wk(ctx)}_${fkey(v)}`; ctx.setState(ID, { [k]: !s[k] }); break; }
    case 'social-clear-shots': {
      const w = wk(ctx), patch = {};
      for (const g of c.shots) for (const it of g.items) patch[`shot_${w}_${fkey(it.id)}`] = false;
      ctx.setState(ID, patch);
      break;
    }
    case 'social-posted': { const k = `post_${wk(ctx)}_${fkey(v)}`; ctx.setState(ID, { [k]: !s[k] }); break; }
    case 'social-used': { const k = `used_${fkey(v)}`; ctx.setState(ID, { [k]: !s[k] }); break; }
    case 'social-col': ctx.setUI({ socCol: ctx.ui.socCol === v ? '' : v }); break;
    case 'social-rv-set': rvSet(ctx, c, v); break;
    case 'social-rv-new': {
      const inp = el.closest('.soc-add')?.querySelector('input');
      const x = (inp?.value || '').trim();
      if (!x) { inp?.focus(); break; }
      inp.value = '';
      rvSet(ctx, c, x.slice(0, 60));
      break;
    }
    case 'social-rv-step': {
      const ids = c.rvIds || [];
      const pos = Math.max(0, Math.min(ids.length - 1, (+s.rv_pos || 0) + +v));
      ctx.setState(ID, { rv_pos: pos });
      break;
    }
    case 'social-rv-go': ctx.setState(ID, { rv_pos: +v }); window.scrollTo(0, 0); break;
    case 'social-rv-done': ctx.setState(ID, { rv_done: !s.rv_done }); break;
    default: return false;
  }
  return true;
}

// Assign the current video to a collection, then move on to the next one.
function rvSet(ctx, c, col) {
  const ids = c.rvIds || [];
  const s = ctx.state(ID);
  const pos = Math.max(0, Math.min(ids.length - 1, +s.rv_pos || 0));
  const vid = ids[pos]; if (!vid) return;
  const patch = { [`rv_${vid}`]: col };
  if (col && pos < ids.length - 1) patch.rv_pos = pos + 1;
  ctx.setState(ID, patch);
}

function addRaw(el, ctx) {
  const inp = el.closest('.soc-add')?.querySelector('input');
  const x = (inp?.value || '').trim();
  if (!x) { inp?.focus(); return; }
  inp.value = '';
  ctx.setState(ID, { [`raw_${Date.now()}`]: x.slice(0, 500) });
}

// Enter in the add fields acts like the Add button.
const bound = new WeakSet();
export function mount() {
  for (const inp of document.querySelectorAll('.soc .soc-add input')) {
    if (bound.has(inp)) continue;
    bound.add(inp);
    inp.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' || e.isComposing) return;
      e.preventDefault();
      inp.closest('.soc-add')?.querySelector('[data-act]')?.click();
    });
  }
}
