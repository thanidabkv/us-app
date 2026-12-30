// Languages page (moved from the 2027 planner hub).
// The course itself is generic learning material and ships with the app (lang/course.json, lang/data/*.json).
// Only the switch ('h27-lang') and progress ('h27-lang-st', flat fields) live in Firestore.
// Progress fields: done_<key>: true, best_<key>: n, lv_<track>: 1 | 2 | '<level id>'.
//   key = '<t>0' (sounds & script), '<t><i>' (beginner phrases), '<t>2-<i>' (intermediate phrases), '<level id>-<i>' (step lessons).
export const page = { id: 'lang', label: 'Languages', title: 'Language <em>course</em>', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h9M8.5 3v2M6 5c0 4 3 7 6 8M11 5c0 3-3 7-7 8"/><path d="m13 20 4-9 4 9M14.5 17h5"/></svg>' };

const PLAY = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5v11l9-5.5z"/></svg>';
const NOTE = 'Cantonese audio uses your browser’s built-in voices. If it doesn’t play, add a Cantonese (Hong Kong) voice in your device’s speech settings.';
// Audio is only for Cantonese; the other languages are read, not played.
const AUDIO = new Set(['yue']);

// ── course data (fetched from the repo, cached) ───────────────
let C = null, cLoad = null, cFail = false;
const DATA = {}, LOADING = {};
let rerender = () => {};
function loadCourse() {
  if (C || cLoad) return;
  cLoad = fetch('lang/course.json').then((r) => { if (!r.ok) throw 0; return r.json(); })
    .then((d) => { C = d; }, () => { cFail = true; cLoad = null; })
    .then(() => rerender());
}
function loadLevel(id) {
  if (id in DATA || LOADING[id]) return;
  LOADING[id] = fetch(`lang/data/${id}.json`).then((r) => { if (!r.ok) throw 0; return r.json(); })
    .then((d) => { DATA[id] = d; }, () => { DATA[id] = null; })
    .then(() => { delete LOADING[id]; rerender(); });
}

// ── view state (this device only, like the hub) ───────────────
const V = { t: null, l: 1, s: 0, mode: 'learn', hideRo: false, hideMe: false };
let Z = null;                                                     // phrase quiz
let PS = { key: '', ans: {}, ord: {}, built: {}, ok: {}, fb: {} }; // step-lesson practice
let note = NOTE, scrolled = '', jump = false;

// ── progress helpers ─────────────────────────────────────────
const ST = (ctx) => ctx.state('lang');
const T = (t) => C.tracks[t];
const MAN = (t) => C.levels[t] || [];
function lvRaw(ctx, t, over) {
  const v = over !== undefined ? over : ST(ctx)[`lv_${t}`];
  if (typeof v === 'string' && MAN(t).some((m) => m.id === v)) return v;
  if (v === 1 && T(t).lessons) return 1;
  if (v === 2 && T(t).adv) return 2;
  if (MAN(t).length) return MAN(t).some((m) => m.id === C.def[t]) ? C.def[t] : MAN(t)[0].id;
  return T(t).lessons ? 1 : 2;
}
const lvOf = (ctx, t, over) => { const v = lvRaw(ctx, t, over); return typeof v === 'string' ? 3 : v; };
const pm = (ctx, t, over) => MAN(t).find((m) => m.id === lvRaw(ctx, t, over));
const lessons = (ctx, t) => (lvOf(ctx, t) === 2 ? T(t).adv : T(t).lessons);
const pk = (ctx, t, i) => { const lv = lvOf(ctx, t); return lv === 3 ? `${lvRaw(ctx, t)}-${i}` : lv === 2 ? `${t}2-${i}` : `${t}${i}`; };
const isDone = (ctx, k) => !!ST(ctx)[`done_${k}`];
const best = (ctx, k) => { const b = ST(ctx)[`best_${k}`]; return typeof b === 'number' ? b : null; };
function total(ctx, t) {
  const lv = lvOf(ctx, t);
  if (lv === 3) { const id = lvRaw(ctx, t); return DATA[id]?.length || pm(ctx, t)?.c || 1; }
  return lv === 2 ? T(t).adv.length : T(t).lessons.length + 1;
}
function count(ctx, t) {
  const lv = lvOf(ctx, t);
  if (lv === 3) { const id = lvRaw(ctx, t); let n = 0; for (let i = 1; i <= total(ctx, t); i++) if (isDone(ctx, `${id}-${i}`)) n++; return n; }
  if (lv === 2) return T(t).adv.filter((_, i) => isDone(ctx, `${t}2-${i + 1}`)).length;
  return T(t).lessons.filter((_, i) => isDone(ctx, `${t}${i + 1}`)).length + (isDone(ctx, `${t}0`) ? 1 : 0);
}
function startL(ctx, t, over) {
  const lv = lvOf(ctx, t, over);
  if (lv === 3) { const id = lvRaw(ctx, t, over), c = DATA[id]?.length || pm(ctx, t, over)?.c || 1; for (let i = 1; i <= c; i++) if (!isDone(ctx, `${id}-${i}`)) return i; return 1; }
  if (lv === 2) { const i = T(t).adv.findIndex((_, k) => !isDone(ctx, `${t}2-${k + 1}`)); return i < 0 ? 1 : i + 1; }
  if (!isDone(ctx, `${t}0`)) return 0;
  const i = T(t).lessons.findIndex((_, k) => !isDone(ctx, `${t}${k + 1}`)); return i < 0 ? 1 : i + 1;
}
function pickTrack(ctx, t, over) {
  V.t = t; V.l = startL(ctx, t, over); V.s = 0; V.mode = 'learn'; Z = null;
  V.hideRo = lvOf(ctx, t, over) === 2; V.hideMe = false; jump = true;
}

// ── audio ────────────────────────────────────────────────────
let voices = [];
const lv = () => { try { voices = speechSynthesis.getVoices(); } catch (e) { /* none */ } };
try { lv(); speechSynthesis.onvoiceschanged = lv; } catch (e) { /* none */ }
function say(text, lang) {
  if (String(lang).toLowerCase() !== 'zh-hk') return; // Cantonese only
  try {
    const u = new SpeechSynthesisUtterance(String(text).replace(/\s\/\s/g, '，'));
    u.lang = lang; u.rate = 0.85;
    const pre = lang.toLowerCase(), alt = { 'zh-hk': ['yue', 'zh-hk'], 'zh-cn': ['zh-cn', 'cmn'], 'ko-kr': ['ko'] }[pre] || [pre];
    const v = voices.find((x) => x.lang.toLowerCase().replace('_', '-') === pre) || voices.find((x) => alt.some((a) => x.lang.toLowerCase().startsWith(a)));
    if (v) u.voice = v;
    else if (voices.length) setNote(`No ${T(V.t).name} voice found on this device, so audio may be silent or read in another accent. Add one in your system’s speech settings.`);
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  } catch (e) { setNote('This browser can’t read text aloud here; the romanization shows how each phrase sounds.'); }
}
function setNote(s) { if (note !== s) { note = s; rerender(); } }

const shuf = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rich = (esc, x) => esc(x).replace(/&lt;(\/?)(b|i)&gt;/g, '<$1$2>').replace(/&lt;br\s*\/?&gt;/g, '<br>');

// ── view ─────────────────────────────────────────────────────
export function view(ctx) {
  rerender = ctx.render;
  if (!ctx.content('lang')) return ctx.notImported();
  if (!C) {
    loadCourse();
    return `<section class="card lng-msg"><p class="muted">${cFail ? 'The course couldn’t be loaded. Check your connection and reopen this page.' : 'Loading the course…'}</p></section>`;
  }
  if (!V.t) pickTrack(ctx, C.keys[0]);
  const t = V.t, lv = lvOf(ctx, t);
  if (lv === 3) loadLevel(lvRaw(ctx, t));
  if (lv !== 1 && V.l === 0) V.l = 1;
  return `<div class="lng ${AUDIO.has(t) ? '' : 'no-audio'}" data-t="${t}">
    <p class="lng-intro muted">${ctx.esc(C.intro)}</p>
    <div class="lng-tracks" role="tablist" aria-label="Language">${C.keys.map((k) => trackBtn(ctx, k)).join('')}</div>
    <div class="lng-desk">
      ${side(ctx)}
      <section class="card lng-panel" aria-live="polite">${V.mode === 'quiz' && Z ? quiz(ctx) : lv === 3 ? path(ctx) : learn(ctx)}</section>
    </div>
    ${AUDIO.has(t) ? `<p class="lng-note muted small">${ctx.esc(note)}</p>` : ''}
  </div>`;
}

function trackBtn(ctx, k) {
  const e = ctx.esc, tr = T(k), lv = lvOf(ctx, k);
  const lvName = lv === 3 ? `${pm(ctx, k)?.n || ''} · ` : lv === 2 ? 'Intermediate · ' : '';
  return `<button class="lng-tr ${k === V.t ? 'on' : ''}" role="tab" aria-selected="${k === V.t}" data-act="lang-track" data-v="${k}">
    <span class="lng-g" lang="${tr.lang}">${e(tr.glyph)}</span><b>${e(tr.name)}</b><small>${e(lvName)}${count(ctx, k)} of ${total(ctx, k)}</small></button>`;
}

function levelPills(ctx) {
  const t = V.t, o = MAN(t).map((m) => [m.id, m.n]);
  if (T(t).lessons && T(t).adv) o.push(['p1', 'Phrases: Beginner'], ['p2', 'Phrases: Intermediate']);
  if (o.length < 2) return '';
  const lv = lvOf(ctx, t), cur = lv === 3 ? lvRaw(ctx, t) : `p${lv}`;
  return `<p class="kicker lng-k">Level</p><div class="lng-lvls">${o.map(([v, n]) => `<button class="pill ${v === cur ? 'dark' : ''}" data-act="lang-level" data-v="${ctx.esc(v)}" aria-pressed="${v === cur}">${ctx.esc(n)}</button>`).join('')}</div>`;
}

function side(ctx) {
  const e = ctx.esc, t = V.t, tr = T(t), lv = lvOf(ctx, t), n = count(ctx, t), tot = total(ctx, t);
  let list;
  if (lv === 3) {
    const D = DATA[lvRaw(ctx, t)];
    list = !D ? `<li class="muted small">${D === null ? 'Couldn’t load this level.' : 'Loading lessons…'}</li>`
      : D.map((L, i) => row(ctx, i + 1, L.t, isDone(ctx, `${lvRaw(ctx, t)}-${i + 1}`))).join('');
  } else {
    const items = (lv === 2 ? [] : [['Sounds & script', 0]]).concat(lessons(ctx, t).map((l, i) => [l[0], i + 1]));
    list = items.map(([nm, i]) => row(ctx, i, nm, isDone(ctx, i === 0 ? `${t}0` : pk(ctx, t, i)))).join('');
  }
  const sub = lv === 3 ? `${n} of ${tot} lessons done · ${pm(ctx, t)?.n || ''}` : `${n} of ${tot} parts done · ${tr.sub}`;
  return `<aside class="card lng-side">
    <p class="kicker">Your progress</p>
    <div class="bar thin"><i style="width:${tot ? (n / tot) * 100 : 0}%"></i></div>
    <p class="muted small lng-ptxt">${e(sub)}</p>
    ${levelPills(ctx)}
    <p class="kicker lng-k">Lessons</p>
    <ul class="lng-ls">${list}</ul></aside>`;
}
function row(ctx, i, name, done) {
  return `<li class="${done ? 'done' : ''}"><button data-act="lang-lesson" data-v="${i}" aria-current="${i === V.l}"><span class="lng-n">${done ? '✓' : i || 'A'}</span><span class="lng-lt">${ctx.esc(name)}</span></button></li>`;
}

const roLabel = (t, path) => (path && t === 'ja' ? 'reading' : path && t === 'zh' ? 'pinyin' : 'romanization');
function toggles(ctx, path, extra = '') {
  return `<div class="lng-tools">
    <button class="pill lng-tg-ro ${V.hideRo ? 'dark' : ''}" data-act="lang-hide-ro" aria-pressed="${V.hideRo}">Hide ${roLabel(V.t, path)}</button>
    <button class="pill ${V.hideMe ? 'dark' : ''}" data-act="lang-hide-me" aria-pressed="${V.hideMe}">Hide meanings</button>${extra}</div>`;
}
function card(ctx, p) {
  const e = ctx.esc, tr = T(V.t), lab = V.t === 'ko' ? p[2] : p[1];
  return `<div class="lng-cd"><div class="lng-sc" lang="${tr.lang}">${e(p[0])}</div><div class="lng-ro">${e(p[1])}</div><div class="lng-me">${e(p[2])}</div>
    <button class="lng-play" data-act="lang-say" data-v="${e(p[0])}" aria-label="Play ${e(lab)}">${PLAY}</button></div>`;
}
const cardsCls = () => `lng-cards ${V.hideRo ? 'hide-ro' : ''} ${V.hideMe ? 'hide-me' : ''}`;

// beginner / intermediate phrase lessons
function learn(ctx) {
  const e = ctx.esc, t = V.t, tr = T(t);
  if (V.l === 0) {
    const b = tr.basics, done = isDone(ctx, `${t}0`);
    return `<div class="lng-ph"><div><h2>${e(b.title)}</h2><p class="muted">${e(b.intro)}</p></div>
      <button class="btn ${done ? 'soft' : ''}" data-act="lang-mark0">${done ? 'Done ✓' : 'Mark as done'}</button></div>
      ${b.groups.map((g) => `<h3 class="lng-h3">${e(g[0])}</h3><div class="lng-chips">${g[1].map((c) => `<button class="lng-chip" data-act="lang-say" data-v="${e(c[0])}" aria-label="Play ${e(c[0])}"><span class="lng-sc" lang="${tr.lang}">${e(c[0])}</span><small>${e(c[1])}</small>${c[2] ? `<i>${e(c[2])}</i>` : ''}</button>`).join('')}</div>`).join('')}
      <div class="lng-tip">${b.tips.map((x) => `<p>${e(x)}</p>`).join('')}</div>`;
  }
  const L = lessons(ctx, t)[V.l - 1];
  if (!L) { V.l = 1; return learn(ctx); }
  const bk = pk(ctx, t, V.l), b = best(ctx, bk);
  return `<div class="lng-ph"><div><p class="lng-kick">${lvOf(ctx, t) === 2 ? 'Intermediate' : 'Beginner'} phrases · Lesson ${V.l}</p><h2>${e(L[0])}</h2>
      <p class="muted small">${L[1].length} phrases${b != null ? ` · best quiz score ${b}/${qLen(L[1])}` : ''}${isDone(ctx, bk) ? ' · passed ✓' : ''}</p></div>
      <button class="btn" data-act="lang-quiz">Take the quiz</button></div>
    ${toggles(ctx, false, `<button class="pill" data-act="lang-all">${PLAY} Play all</button>`)}
    <div class="${cardsCls()}">${L[1].map((p) => card(ctx, p)).join('')}</div>
    ${L[2] ? `<div class="lng-tip"><p>${e(L[2])}</p></div>` : ''}`;
}

// quiz: 5 questions (fewer if the lesson is short), alternating script->meaning and meaning->script
const qLen = (L) => Math.min(5, L.length);
const passMark = (n) => Math.max(1, n - 1);
function startQuiz(ctx) {
  const L = lessons(ctx, V.t)[V.l - 1][1];
  const qs = shuf(L).slice(0, qLen(L)).map((p, i) => ({ p, dir: i % 2, ops: shuf([p, ...shuf(L.filter((x) => x !== p)).slice(0, 3)]) }));
  Z = { qs, i: 0, score: 0, ans: null, lesson: V.l }; V.mode = 'quiz';
}
function quiz(ctx) {
  const e = ctx.esc, tr = T(V.t), n = Z.qs.length;
  if (Z.i >= n) {
    const pass = Z.score >= passMark(n), more = V.l < lessons(ctx, V.t).length;
    return `<div class="lng-qz lng-res"><p class="lng-kick">Lesson ${V.l} quiz</p><div class="lng-big">${Z.score} / ${n}</div>
      <p>${pass ? 'Passed. This lesson is ticked off.' : `Get ${passMark(n)} of ${n} to pass. Review the phrases and try again.`}</p>
      <div class="lng-tools"><button class="btn" data-act="lang-quiz">Try again</button><button class="btn soft" data-act="lang-learn">Back to phrases</button>${pass && more ? '<button class="btn soft" data-act="lang-next">Next lesson</button>' : ''}</div></div>`;
  }
  const q = Z.qs[Z.i], a = Z.ans, ko = V.t === 'ko';
  const prompt = q.dir ? `<div class="lng-big en">${e(q.p[2])}</div>`
    : `<div class="lng-big" lang="${tr.lang}">${e(q.p[0])}</div><button class="lng-play" data-act="lang-say" data-v="${e(q.p[0])}" aria-label="Play">${PLAY}</button>`;
  const ops = q.ops.map((o, j) => {
    let c = 'lng-op' + (q.dir ? ' sc' : '');
    if (a != null) { if (o === q.p) c += ' ok'; else if (j === a) c += ' no'; }
    const label = q.dir ? `${e(o[0])}${lvOf(ctx, V.t) === 2 ? '' : ` <small>${e(o[1])}</small>`}` : e(o[2]);
    return `<button class="${c}" data-act="lang-op" data-v="${j}" ${a != null ? 'disabled' : ''} ${q.dir ? `lang="${tr.lang}"` : ''}>${label}</button>`;
  }).join('');
  const fb = a == null ? '' : q.ops[a] === q.p ? 'Right!' : `It’s ${e(q.p[0])}${ko ? '' : ` (${e(q.p[1])})`}: ${e(q.p[2])}`;
  return `<div class="lng-qz"><p class="lng-kick">Question ${Z.i + 1} of ${n} · ${q.dir ? 'Pick the phrase' : 'What does this mean?'}</p>
    <div class="lng-qp">${prompt}</div><div class="lng-ops">${ops}</div>
    <div class="lng-fb ${a == null ? '' : q.ops[a] === q.p ? 'ok' : 'no'}" role="status">${fb}</div>
    ${a != null ? `<button class="btn" data-act="lang-nextq">${Z.i < n - 1 ? 'Next' : 'See score'}</button>` : ''}
    <button class="lng-quit muted small" data-act="lang-learn">Leave the quiz</button></div>`;
}

// step-by-step lessons (Korean units, HSK, kana, JLPT)
function psFor(ctx) { const k = `${lvRaw(ctx, V.t)}-${V.l}`; if (PS.key !== k) PS = { key: k, ans: {}, ord: {}, built: {}, ok: {}, fb: {} }; return PS; }
function path(ctx) {
  const e = ctx.esc, t = V.t, tr = T(t), id = lvRaw(ctx, t), D = DATA[id];
  if (!D) return `<p class="muted">${D === null ? 'This level couldn’t be loaded. Check your connection and reopen the page.' : 'Loading lessons…'}</p>`;
  if (V.l < 1 || V.l > D.length) V.l = 1;
  const L = D[V.l - 1], N = L.st.length, ps = psFor(ctx);
  if (V.s == null || V.s > N) V.s = 0;
  const s = V.s, lvn = e(pm(ctx, t)?.n || '');
  const head = `<div class="lng-ph"><div><p class="lng-kick">${lvn} · Lesson ${V.l} of ${D.length}</p><h2>${e(L.t)}</h2></div>${L.src ? `<a class="lng-src" href="${e(L.src)}" target="_blank" rel="noopener">Source lesson ↗</a>` : ''}</div>
    <div class="lng-dots" role="progressbar" aria-label="Lesson steps" aria-valuemin="0" aria-valuemax="${N}" aria-valuenow="${Math.min(s, N)}">${L.st.map((_, i) => `<i class="${i < s || (ps.ok[i] && i !== s) ? 'on' : i === s ? 'cur' : ''}"></i>`).join('')}</div>`;
  if (s === N) {
    return head + `<div class="lng-done"><div class="lng-big">Lesson <em>done!</em></div><p>${e(L.t)} is ticked off. ${count(ctx, t)} of ${total(ctx, t)} lessons done in ${lvn}.</p>
      <div class="lng-tools lng-center">${V.l < D.length ? '<button class="btn" data-act="lang-nextl">Next lesson</button>' : ''}<button class="btn soft" data-act="lang-again">Go through it again</button></div></div>`;
  }
  const S = L.st[s]; let body = '', can = true;
  if (S.k === 'l') {
    body = `<h3 class="lng-h3">${e(S.h)}</h3><p class="lng-exp">${rich(e, S.p)}</p>${(S.ex || []).length ? toggles(ctx, true) : ''}
      <div class="${cardsCls()}">${(S.ex || []).map((p) => card(ctx, p)).join('')}</div>`;
  } else if (S.k === 'p') {
    if (!ps.ord[s]) ps.ord[s] = shuf(S.o.map((_, i) => i));
    const a = ps.ans[s] || [], solved = a.includes(S.a); can = solved;
    const [pre, post = ''] = S.s.split('___');
    body = `<p class="lng-q">${e(S.q)}</p>
      <div class="lng-sent" lang="${tr.lang}"><span>${e(pre)}<span class="lng-blank">${solved ? e(S.o[S.a]) : '?'}</span>${e(post)}</span>${solved ? `<button class="lng-play" data-act="lang-say" data-v="${e(S.s.replace('___', S.o[S.a]))}" aria-label="Play sentence">${PLAY}</button>` : ''}</div>
      <div class="lng-ops">${ps.ord[s].map((j) => { let c = 'lng-op sc'; if (a.includes(j)) c += j === S.a ? ' ok' : ' no'; return `<button class="${c}" data-act="lang-pa" data-v="${j}" lang="${tr.lang}" ${solved || a.includes(j) ? 'disabled' : ''}>${e(S.o[j])}</button>`; }).join('')}</div>
      <div class="lng-fb ${solved ? 'ok' : a.length ? 'no' : ''}" role="status">${solved ? 'Right! ' + e(S.w) : a.length ? 'Not that one. Try again.' : ''}</div>`;
  } else if (S.k === 'b') {
    const all = S.w.concat(S.x || []);
    if (!ps.ord[s]) ps.ord[s] = shuf(all.map((_, i) => i));
    const b = ps.built[s] || (ps.built[s] = []), solved = !!ps.ok[s]; can = solved;
    const sentence = S.w.join(C.join[t] ?? ' ');
    body = `<p class="lng-q">Build this sentence: “${e(S.en)}”</p>
      <div class="lng-zone">${b.length ? b.map((j, i) => `<button class="lng-tile" data-act="lang-bt" data-v="${i}" lang="${tr.lang}" ${solved ? 'disabled' : ''} aria-label="Remove ${e(all[j])}">${e(all[j])}</button>`).join('') : '<span class="muted small">Tap the words below in order</span>'}</div>
      <div class="lng-bank">${ps.ord[s].map((j) => `<button class="lng-tile" data-act="lang-tl" data-v="${j}" lang="${tr.lang}" ${b.includes(j) || solved ? 'disabled' : ''}>${e(all[j])}</button>`).join('')}</div>
      <div class="lng-tools">${solved ? `<button class="btn soft" data-act="lang-say" data-v="${e(sentence)}">${PLAY} Hear it</button>` : `<button class="btn" data-act="lang-check" ${b.length ? '' : 'disabled'}>Check</button><button class="btn soft" data-act="lang-clear" ${b.length ? '' : 'disabled'}>Clear</button>`}</div>
      <div class="lng-fb ${solved ? 'ok' : ps.fb[s] ? 'no' : ''}" role="status">${solved ? 'Right! ' + e(sentence) : ps.fb[s] ? e(ps.fb[s]) : ''}</div>`;
  }
  return head + body + `<div class="lng-nav"><button class="btn soft" data-act="lang-back" ${s === 0 ? 'disabled' : ''}>Back</button><button class="btn" data-act="lang-pnext" ${can ? '' : 'disabled'}>${s === N - 1 ? 'Finish lesson' : 'Next'}</button></div>`;
}

// ── actions ──────────────────────────────────────────────────
function toPanel() {
  requestAnimationFrame(() => {
    const p = document.querySelector('.lng-panel'); if (!p) return;
    const top = p.getBoundingClientRect().top;
    if (top < 0 || top > innerHeight * 0.6) p.scrollIntoView({ block: 'start', behavior: 'smooth' });
  });
}
export function act(name, el, ctx) {
  if (!name.startsWith('lang-') || !C) return false;
  const v = el.dataset.v, t = V.t, tr = T(t);
  switch (name) {
    case 'lang-track': if (C.keys.includes(v)) pickTrack(ctx, v); break;
    case 'lang-level': {
      const val = v === 'p1' ? 1 : v === 'p2' ? 2 : v;
      pickTrack(ctx, t, val);
      ctx.setState('lang', { [`lv_${t}`]: val });
      break;
    }
    case 'lang-lesson': V.l = +v; V.s = 0; V.mode = 'learn'; Z = null; ctx.render(); toPanel(); return true;
    case 'lang-say': say(v, tr.lang); return true;
    case 'lang-all': { const L = lessons(ctx, t)[V.l - 1]; if (L) say(L[1].map((p) => p[0]).join('。 '), tr.lang); return true; }
    case 'lang-hide-ro': V.hideRo = !V.hideRo; break;
    case 'lang-hide-me': V.hideMe = !V.hideMe; break;
    case 'lang-mark0': ctx.setState('lang', { [`done_${t}0`]: !isDone(ctx, `${t}0`) }); return true;
    case 'lang-quiz': startQuiz(ctx); break;
    case 'lang-op': {
      if (!Z || Z.ans != null) return true;
      Z.ans = +v; const q = Z.qs[Z.i]; if (q.ops[Z.ans] === q.p) Z.score++; say(q.p[0], tr.lang); break;
    }
    case 'lang-nextq': {
      if (!Z) return true;
      Z.i++; Z.ans = null;
      if (Z.i >= Z.qs.length) {
        const k = pk(ctx, t, Z.lesson), n = Z.qs.length, patch = { [`best_${k}`]: Math.max(best(ctx, k) ?? 0, Z.score) };
        if (Z.score >= passMark(n)) patch[`done_${k}`] = true;
        ctx.setState('lang', patch);
      }
      break;
    }
    case 'lang-learn': V.mode = 'learn'; Z = null; break;
    case 'lang-next': V.l++; V.mode = 'learn'; Z = null; ctx.render(); toPanel(); return true;
    default: return pathAct(name, v, ctx);
  }
  ctx.render();
  return true;
}
function pathAct(name, v, ctx) {
  const t = V.t, id = lvRaw(ctx, t), D = DATA[id];
  if (lvOf(ctx, t) !== 3 || !D) return true;
  const L = D[V.l - 1]; if (!L) return true;
  const ps = psFor(ctx), s = V.s, S = L.st[s], lang = T(t).lang;
  switch (name) {
    case 'lang-pa': { const j = +v; (ps.ans[s] = ps.ans[s] || []).push(j); if (j === S.a) { ps.ok[s] = true; say(S.s.replace('___', S.o[S.a]), lang); } break; }
    case 'lang-tl': (ps.built[s] = ps.built[s] || []).push(+v); ps.fb[s] = ''; break;
    case 'lang-bt': ps.built[s]?.splice(+v, 1); ps.fb[s] = ''; break;
    case 'lang-check': {
      const all = S.w.concat(S.x || []), got = (ps.built[s] || []).map((j) => all[j]);
      if (got.join('\u0001') === S.w.join('\u0001')) { ps.ok[s] = true; say(S.w.join(C.join[t] ?? ' '), lang); }
      else ps.fb[s] = got.length < S.w.length ? `Not finished yet: it has ${S.w.length} parts.` : `Not quite. It starts with “${S.w[0]}”.`;
      break;
    }
    case 'lang-clear': ps.built[s] = []; ps.fb[s] = ''; break;
    case 'lang-back': V.s = Math.max(0, s - 1); break;
    case 'lang-pnext': {
      V.s = s + 1;
      const k = `${id}-${V.l}`;
      if (V.s === L.st.length && !isDone(ctx, k)) { ctx.setState('lang', { [`done_${k}`]: true }); toPanel(); return true; }
      ctx.render(); toPanel(); return true;
    }
    case 'lang-nextl': V.l++; V.s = 0; ctx.render(); toPanel(); return true;
    case 'lang-again': PS.key = ''; V.s = 0; break;
    default: return false;
  }
  ctx.render();
  return true;
}

// Keep the current lesson in view in the list (sideways on a phone, scrolled on a laptop) when it changes.
export function mount() {
  const ls = document.querySelector('.lng-ls'), cur = ls?.querySelector('[aria-current=true]');
  const key = `${V.t}|${V.l}|${ls?.children.length}`;
  if (!cur || (scrolled === key && !jump)) return;
  scrolled = key; jump = false;
  const lvls = document.querySelector('.lng-lvls'), on = lvls?.querySelector('.dark');
  if (on && lvls.scrollWidth > lvls.clientWidth + 2) lvls.scrollLeft += on.getBoundingClientRect().left - lvls.getBoundingClientRect().left - 16;
  const lr = ls.getBoundingClientRect(), cr = cur.getBoundingClientRect();
  if (ls.scrollWidth > ls.clientWidth + 2) ls.scrollLeft += cr.left - lr.left - 16;
  else if (ls.scrollHeight > ls.clientHeight + 2 && (cr.top < lr.top || cr.bottom > lr.bottom)) ls.scrollTop += cr.top - lr.top - 60;
}
