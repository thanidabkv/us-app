// Workout page: one shared 3-day full-body plan for general strength and muscle.
// The plan is generic training material, so it lives in this file (nothing personal, nothing synced).
// Each exercise has a gym, dumbbell and bodyweight version that train the same muscles.
// Weekly sets per muscle are counted from the plan: 1 per set where the muscle is a main target,
// half a set where it helps. Schoenfeld, Ogborn & Krieger (2017), J Sports Sci 35(11):1073-1082,
// found more growth with more weekly sets: 5 to 9 sets beat fewer than 5, and 10 or more did best.
export const page = { id: 'workout', label: 'Workout', title: 'Work<em>out</em>', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/></svg>' };

const EQ = [['gym', 'Gym'], ['db', 'Dumbbells'], ['bw', 'Bodyweight']];
const MUSCLES = ['Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps', 'Core', 'Quads', 'Hamstrings', 'Glutes', 'Calves'];
const BAND = [10, 20];
const level = (n) => (n >= BAND[0] ? 'ok' : n >= 5 ? 'low' : 'high');

// x: [gym, dumbbells, bodyweight]; m: main targets; h: helping muscles.
const DAYS = [
  { id: 'a', name: 'Day 1', when: 'e.g. Monday', focus: 'Squat, push, pull', ex: [
    { x: ['Back squat', 'Goblet squat', 'Bodyweight squat'], m: ['Quads', 'Glutes'], h: ['Core'], s: 3, r: '6–8' },
    { x: ['Bench press', 'Dumbbell bench press', 'Push-up'], m: ['Chest'], h: ['Triceps', 'Shoulders'], s: 3, r: '6–10' },
    { x: ['Barbell row', 'One-arm dumbbell row', 'Inverted row under a sturdy table'], m: ['Back'], h: ['Biceps'], s: 3, r: '8–10' },
    { x: ['Standing calf raise', 'Dumbbell calf raise', 'Single-leg calf raise on a step'], m: ['Calves'], h: [], s: 3, r: '12–15' },
    { x: ['Plank', 'Plank', 'Plank'], m: ['Core'], h: [], s: 3, r: '30–45 s' },
  ] },
  { id: 'b', name: 'Day 2', when: 'e.g. Wednesday', focus: 'Hinge, press, pull down', ex: [
    { x: ['Romanian deadlift', 'Dumbbell Romanian deadlift', 'Single-leg hip hinge'], m: ['Hamstrings', 'Glutes'], h: ['Back'], s: 3, r: '8–10' },
    { x: ['Overhead press', 'Seated dumbbell shoulder press', 'Pike push-up'], m: ['Shoulders'], h: ['Triceps'], s: 3, r: '6–10' },
    { x: ['Lat pulldown', 'Dumbbell pullover', 'Pull-up or slow lowering (needs a bar)'], m: ['Back'], h: ['Biceps'], s: 3, r: '8–12' },
    { x: ['Walking lunge', 'Dumbbell walking lunge', 'Walking lunge'], m: ['Quads', 'Glutes'], h: [], s: 3, r: '10 a leg' },
    { x: ['Cable curl', 'Dumbbell curl', 'Backpack curl (fill a backpack)'], m: ['Biceps'], h: [], s: 2, r: '10–12' },
    { x: ['Dead bug', 'Dead bug', 'Dead bug'], m: ['Core'], h: [], s: 3, r: '8 a side' },
  ] },
  { id: 'c', name: 'Day 3', when: 'e.g. Friday', focus: 'Single leg, glutes, upper body', ex: [
    { x: ['Leg press', 'Dumbbell split squat (back foot up)', 'Split squat (back foot up)'], m: ['Quads', 'Glutes'], h: [], s: 3, r: '8–10 a leg' },
    { x: ['Barbell hip thrust', 'Dumbbell hip thrust', 'Single-leg glute bridge'], m: ['Glutes'], h: ['Hamstrings'], s: 3, r: '8–12' },
    { x: ['Lying leg curl', 'Dumbbell leg curl', 'Sliding leg curl on a towel'], m: ['Hamstrings'], h: [], s: 2, r: '10–12' },
    { x: ['Incline dumbbell press', 'Incline dumbbell press', 'Feet-up push-up'], m: ['Chest'], h: ['Shoulders', 'Triceps'], s: 3, r: '8–10' },
    { x: ['Seated cable row', 'Chest-supported dumbbell row', 'Inverted row under a sturdy table'], m: ['Back'], h: ['Biceps'], s: 3, r: '10–12' },
    { x: ['Cable lateral raise', 'Dumbbell lateral raise', 'Backpack lateral raise'], m: ['Shoulders'], h: [], s: 3, r: '12–15' },
    { x: ['Rope pushdown', 'Dumbbell overhead extension', 'Bench dip'], m: ['Triceps'], h: [], s: 2, r: '10–12' },
    { x: ['Standing calf raise', 'Dumbbell calf raise', 'Single-leg calf raise on a step'], m: ['Calves'], h: [], s: 3, r: '12–15' },
  ] },
];

function weekly() {
  const t = Object.fromEntries(MUSCLES.map((k) => [k, 0]));
  for (const d of DAYS) for (const e of d.ex) { e.m.forEach((k) => { t[k] += e.s; }); e.h.forEach((k) => { t[k] += e.s / 2; }); }
  return t;
}
const fmtN = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(1));

function exRow(e, i, eq, mus, esc) {
  const hit = mus && (e.m.includes(mus) || e.h.includes(mus));
  return `<li class="wo-ex ${mus ? (hit ? 'hit' : 'dim') : ''}">
    <span class="wo-n">${i + 1}</span>
    <div class="wo-body"><b>${esc(e.x[eq])}</b>
      <span class="wo-tags">${e.m.map((k) => `<i class="wo-tag main">${esc(k)}</i>`).join('')}${e.h.map((k) => `<i class="wo-tag help">${esc(k)}</i>`).join('')}</span></div>
    <span class="wo-sr"><b>${e.s} ×</b> ${esc(e.r)}</span></li>`;
}

function dayCard(d, eq, mus, esc) {
  const sets = d.ex.reduce((n, e) => n + e.s, 0);
  return `<section class="card wo-day" data-k="wo-day-${d.id}">
    <div class="wo-day-head"><h3>${esc(d.name)}<small>${esc(d.when)}</small></h3><span class="wo-meta">${d.ex.length} moves · ${sets} sets</span></div>
    <p class="small muted wo-focus">${esc(d.focus)}</p>
    <ol class="wo-list">${d.ex.map((e, i) => exRow(e, i, eq, mus, esc)).join('')}</ol></section>`;
}

function muscleCard(mus, esc) {
  const t = weekly(), max = 24;
  return `<section class="card blue wo-mus">
    <h3>Sets per <em>muscle</em></h3>
    <p class="small wo-mus-sub">Planned hard sets a week. Tap a muscle to see its moves.</p>
    <div class="wo-bars">${MUSCLES.map((k) => { const n = t[k], on = mus === k;
      return `<button class="wo-bar ${on ? 'on' : ''}" data-act="workout-mus" data-v="${esc(k)}" aria-pressed="${on}">
        <span class="wo-bar-l">${esc(k)}</span>
        <span class="wo-track" aria-hidden="true"><span class="wo-band" style="left:${(BAND[0] / max) * 100}%;width:${((BAND[1] - BAND[0]) / max) * 100}%"></span><i class="${level(n)}" style="width:${Math.min(100, (n / max) * 100)}%"></i></span>
        <span class="wo-bar-n">${fmtN(n)}</span></button>`; }).join('')}</div>
    <p class="small wo-key"><span><i class="low"></i>5 to 9: builds muscle</span><span><i class="ok"></i>10 or more: builds the most</span></p>
    <p class="small wo-src">A set counts as 1 for a main muscle and 0.5 for a helping one. To push a muscle further, add a set to its moves, up to about 20 a week. Source: Schoenfeld, Ogborn and Krieger (2017), Journal of Sports Sciences.</p>
  </section>`;
}

const TIPS = [
  ['Warm up', '5 minutes of easy cardio, then 1 or 2 light sets of the first move.'],
  ['How hard', 'End each set with about 1 to 3 reps still in the tank.'],
  ['Progress', 'When every set reaches the top of the rep range, add a little weight or a harder version next time.'],
  ['Rest', '1.5 to 3 minutes between sets of the big moves, about 1 minute for the small ones. Keep a rest day between training days.'],
];

export function view(ctx) {
  const { esc, ui } = ctx;
  const eqId = ui.woEq || 'gym', eq = Math.max(0, EQ.findIndex(([id]) => id === eqId));
  const mus = MUSCLES.includes(ui.woMus) ? ui.woMus : '';
  return `<div class="wo">
    <div class="wo-top">
      <p class="small muted wo-intro">Three full-body days a week for both of you. Every move lists the muscles it trains.</p>
      <div class="wo-eq" role="group" aria-label="Equipment">${EQ.map(([id, l], i) => `<button class="${i === eq ? 'on' : ''}" data-act="workout-eq" data-v="${id}" aria-pressed="${i === eq}">${l}</button>`).join('')}</div>
      ${mus ? `<p class="wo-filter small">Showing moves for <b>${esc(mus)}</b> <button class="btn soft" data-act="workout-mus" data-v="${esc(mus)}">Show all</button></p>` : ''}
    </div>
    <div class="wo-cols">
      <div class="wo-days">${DAYS.map((d) => dayCard(d, eq, mus, esc)).join('')}</div>
      <div class="wo-side">${muscleCard(mus, esc)}
        <section class="card wo-tips"><h3>How to <em>train</em></h3><dl>${TIPS.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl></section>
      </div>
    </div>
  </div>`;
}

export function act(name, el, ctx) {
  switch (name) {
    case 'workout-eq': ctx.setUI({ woEq: el.dataset.v }); return true;
    case 'workout-mus': ctx.setUI({ woMus: ctx.ui.woMus === el.dataset.v ? '' : el.dataset.v }); return true;
  }
  return false;
}
