import { store } from './store.js';
import { eggSVG, monkeySVG, kissSVG, softIcon } from './art.js';
import { st, STICKER_PICKS } from './stickers.js';
import { loadMap } from './map.js?v=3';
import { CITIES, AREAS, areaOf, travel, FAR, pickIdea, mapsLink, weather } from './gacha.js';
import * as P27 from './planner/plan27.js';
import * as SKL from './planner/skills.js';
import * as LNG from './planner/lang.js';
import * as WO from './planner/workout.js';
import * as ML from './planner/meals.js';
import { parseICS, occurrences, onDate } from './calendar.js';
// Pages moved from the 2027 planner hub. Each module: page, view(ctx), act(name, el, ctx), optional sheet(s, ctx, top), mount(ctx).
const HUB = [P27, SKL, LNG, WO, ML];
const HUB_IDS = HUB.map((m) => m.page.id);

// ── helpers ─────────────────────────────────────────────────
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
const D = () => store.data;
const sortBy = (k) => (a, b) => (a[k] ?? 0) - (b[k] ?? 0);
const entries = (col) => Object.entries(D()[col]).map(([id, v]) => ({ id, ...v }));

const SIZE_KEYS = ['Height', 'Top / shirt', 'Bottoms', 'Waist', 'Inseam', 'Shoes', 'Ring', 'Jacket'];
const FAV_KEYS = ['Favorite food', 'Drink / coffee order', 'Snack', 'Flower', 'Color', 'Restaurant', 'Love language', 'When sad, I want…'];
const EMOJIS = STICKER_PICKS; // sticker names (see stickers.js)

// Your couple defaults (p1 = Lumi, p2 = LuLu)
const COUPLE = { p1: 'Lumi', p2: 'LuLu', anniversary: '2026-09-25', lumiBirthday: '2005-06-10', luluBirthday: '2005-02-01' };

// Locked "coming soon" cards on Home. They disappear after their date.
// When a new feature is ready, build it and remove its teaser here.
const TEASERS = [
  { date: '2027-02-01', emoji: 'gift', title: "Something special for LuLu's birthday", hint: 'A birthday surprise unlocks here' },
  { date: '2027-02-14', emoji: 'letter', title: "A new Valentine's feature", hint: 'Something sweet is coming for Valentine’s' },
];

// Date ideas: budget + vibe
const COSTS = [['free', 'Free'], ['$', '$'], ['$$', '$$'], ['$$$', '$$$']];
const TYPES = [['cozy', 'Cozy', 'couch'], ['food', 'Food', 'bowl'], ['outdoor', 'Outdoor', 'leaf'], ['adventure', 'Adventure', 'mountain'], ['creative', 'Creative', 'palette']];
const typeLabel = (t) => (TYPES.find((x) => x[0] === t) || [, ''])[1];
const costLabel = (c) => (COSTS.find((x) => x[0] === c) || [, ''])[1];

// Pet
const PET_TARGET = 10;          // warm taps needed from EACH of you to hatch
// Hatching timeline: what the egg does as the two of you warm it (out of 20 warms in total).
const HATCH_STEPS = [
  { at: 0, title: 'A mystery egg', note: 'Just arrived' },
  { at: 1, title: 'Getting cozy', note: 'It starts to sway' },
  { at: 5, title: 'It moved!', note: 'A tiny crack' },
  { at: 10, title: 'Cracking open', note: 'More cracks' },
  { at: 15, title: 'Someone is peeking', note: 'Little eyes inside' },
  { at: 20, title: 'Hatch day', note: 'When you both reach 10' },
];
// One-time reset: bump this id to turn the live pet back into an egg (unlocked outfits are kept).
const PET_RESET = 'egg-2026-12-09';
const PET_DECAY = 4;            // hunger/happiness drop per hour
const PET_ACTS = {
  feed: { emoji: 'banana', label: 'Feed', verb: 'fed', hunger: 30, happy: 2, xp: 6 },
  play: { emoji: 'ball', label: 'Play', verb: 'played with', hunger: -6, happy: 25, xp: 8 },
  cuddle: { emoji: 'heart', label: 'Cuddle', verb: 'cuddled', hunger: 0, happy: 15, xp: 10 },
};
const LOG_VERB = { pet: 'petted', request: 'did a favor for' };
// what you can feed Mochi
const FOODS = [
  { id: 'banana', name: 'Banana', a: 'a banana', hunger: 30, happy: 4, note: 'his favorite' },
  { id: 'apple', name: 'Apple', a: 'an apple', hunger: 25, happy: 5, note: 'crunchy' },
  { id: 'strawberry', name: 'Strawberry', a: 'a strawberry', hunger: 18, happy: 10, note: 'sweet' },
  { id: 'riceball', name: 'Rice ball', a: 'a rice ball', hunger: 40, happy: 3, note: 'very filling' },
  { id: 'milk', name: 'Milk', a: 'some milk', hunger: 20, happy: 6, note: 'warm' },
  { id: 'cookie', name: 'Cookie', a: 'a cookie', hunger: 10, happy: 18, note: 'a treat!' },
];
// Things the monkey asks you two to do (one a day, the same on both phones)
const REQUESTS = [
  'Share a song you love with each other', 'Give each other a 10-second hug', 'Tell each other one thing you love about them',
  'Go on a little walk together', 'Take a cute photo together', 'Drink a glass of water each', 'Plan your next date',
  'Make each other laugh', 'Watch the sunset or the stars', 'Cook or grab a snack together', 'Dance to one song',
  'Send each other a silly selfie', 'Hold hands for one whole minute', 'Tell your favorite memory of us', 'Say goodnight on a call',
  'Compliment each other', 'Try a snack you have never had', 'Write each other a tiny note', 'Play a game together', 'Share something that made you smile today',
];
// From Dec 1 to Christmas, Mochi asks for festive things instead.
const XMAS_REQUESTS = [
  'Drink hot cocoa together', 'Watch a Christmas movie', 'Look at Christmas lights', 'Bake or buy a Christmas cookie',
  'Share your favorite Christmas song', 'Wear something red or green today', 'Make a tiny snowflake for each other',
  'Tell each other your best Christmas memory', 'Plan a cozy Christmas date', 'Wrap something cute for each other',
];
const isDecember = () => today().getMonth() === 11;
const isChristmas = () => { const md = dayKey().slice(5); return md === '12-24' || md === '12-25'; };
const todayRequest = () => { let h = 0; for (const c of dayKey()) h = (h * 31 + c.charCodeAt(0)) >>> 0; const list = isDecember() && dayKey().slice(5) <= '12-25' ? XMAS_REQUESTS : REQUESTS; return list[h % list.length]; };
// Monkey outfits unlock when their holiday comes around, then stay in the closet.
const OUTFITS = [
  { id: 'santa', name: 'Santa hat', hint: 'Unlocks in December', from: '12-01', to: '12-31' },
  { id: 'crown', name: 'New Year crown', hint: "Unlocks on New Year's Eve", from: '12-31', to: '01-03' },
  { id: 'heart', name: 'Love headband', hint: "Unlocks the week of Valentine's", from: '02-07', to: '02-14' },
  { id: 'party', name: 'Birthday hat', hint: 'Unlocks on a birthday', days: () => [D().events.bday_p1?.date, D().events.bday_p2?.date], span: 1 },
  { id: 'flowers', name: 'Flower crown', hint: 'Unlocks on our anniversary', days: () => [D().events.anniv?.date], span: 2 },
  { id: 'witch', name: 'Witch hat', hint: 'Unlocks for Halloween', from: '10-24', to: '10-31' },
];
function outfitInSeason(o) {
  const t = today(), md = dayKey(t).slice(5);
  if (o.from) return o.from <= o.to ? md >= o.from && md <= o.to : md >= o.from || md <= o.to;
  return o.days().filter(Boolean).some((ds) => {
    const d = parse(ds);
    return [-1, 0, 1].some((dy) => Math.abs(daysBetween(t, new Date(t.getFullYear() + dy, d.getMonth(), d.getDate()))) <= o.span);
  });
}
// Bedtime: from 1:30 am until 5 am the app nudges you two to sleep.
const isBedtime = () => { const n = new Date(), m = n.getHours() * 60 + n.getMinutes(); return m >= 90 && m < 300; };
const clamp = (v) => Math.max(0, Math.min(100, Math.round(v)));
function petNow() {
  const p = D().meta.pet || { stage: 'egg', warm: { p1: 0, p2: 0 } };
  if (p.stage !== 'hatched') return { ...p, warm: { p1: 0, p2: 0, ...(p.warm || {}) } };
  const h = Math.max(0, (Date.now() - (p.updatedAt || Date.now())) / 3.6e6);
  return { ...p, hunger: clamp((p.hunger ?? 80) - h * PET_DECAY), happy: clamp((p.happy ?? 80) - h * PET_DECAY), xp: p.xp || 0 };
}
const petLevel = (xp) => (xp >= 250 ? { stage: 'grown', label: 'All grown up', next: null } : xp >= 80 ? { stage: 'kid', label: 'Little monkey', next: 250 } : { stage: 'baby', label: 'Baby', next: 80 });
const petMood = (p) => { const m = (p.hunger + p.happy) / 2; return m >= 65 ? 'happy' : m >= 35 ? 'okay' : 'sad'; };
// The face Mochi shows when nothing is happening: drools when hungry, sobs when very sad.
// On a birthday or at Christmas Mochi holds a gift box; otherwise, with no outfit on, a happy Mochi balances a banana on its head.
const isBirthday = () => outfitInSeason({ days: () => [D().events.bday_p1?.date, D().events.bday_p2?.date], span: 0 });
const idleProp = (p, mood) => (isBirthday() || isChristmas() ? 'gift' : !p.outfit && mood === 'happy' ? 'bananahat' : '');
const faceFor = (p, mood) => (mood === 'sad' && p.happy < 20 ? 'cry' : p.hunger < 35 ? 'drool' : mood);
const GACHA_LAUNCH = '2026-12-30';
// Switched off: Mina prefers the simpler Roll a date. The preview flag still opens it on one phone.
const gachaOn = () => !!localStorage.getItem('us:gacha-preview');
const gPrefs = () => JSON.parse(localStorage.getItem('us:gacha') || '{}');
const gSave = (p) => localStorage.setItem('us:gacha', JSON.stringify({ ...gPrefs(), ...p }));
const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const warmedToday = (p, id) => (p.lastWarm || {})[id] === dayKey();
const ago = (t) => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'just now' : m < 60 ? `${m}m ago` : m < 1440 ? `${Math.round(m / 60)}h ago` : `${Math.round(m / 1440)}d ago`; };

// Scalloped "flower" badge shape (viewBox 0 0 100 100)
function scallop(n = 12, inner = 40, outer = 50) {
  const pt = (a, r) => `${(50 + r * Math.cos(a)).toFixed(2)} ${(50 + r * Math.sin(a)).toFixed(2)}`;
  let d = `M${pt(0, inner)}`;
  for (let i = 0; i < n; i++) {
    const a1 = ((i + 0.5) / n) * Math.PI * 2, a2 = ((i + 1) / n) * Math.PI * 2;
    d += ` Q${pt(a1, outer * 1.12)} ${pt(a2, inner)}`;
  }
  return d + 'Z';
}
const BLOB = scallop(12, 41, 50);
const blob = (cls, inner) => `<span class="blob ${cls}"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="${BLOB}"/></svg><span>${inner}</span></span>`;

const ui = {
  tab: localStorage.getItem('us:tab') || 'home',
  me: localStorage.getItem('us:me'),
  list: null, person: null, sheet: null, showDone: {}, planSec: localStorage.getItem('us:planSec') || 'today',
  page: 0, dir: 'next', authErr: '',
};
function setUI(patch) {
  Object.assign(ui, patch);
  if ('tab' in patch) localStorage.setItem('us:tab', ui.tab);
  render();
}

const profile = (id) => D().profiles[id] || {};
const nameOf = (id) => profile(id).name || (id === 'p1' ? 'Person 1' : 'Person 2');
const other = (id) => (id === 'p1' ? 'p2' : 'p1');
const lists = () => entries('lists').sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
const itemsOf = (lid) => entries('items').filter((i) => i.list === lid).sort(sortBy('createdAt'));
// Plan items belong to one person ('p1' / 'p2') or to 'both'. On the other phone they stay hidden
// until that person taps "See …'s plans" (ui.showTheirs, this visit only).
const PLAN_LISTS = ['plan:todo', 'plan:projects', 'plan:ideas', 'plan:goals-2027'];
const ownerOf = (i) => i.owner || i.by || 'both';
const theirs = (i) => ownerOf(i) === other(ui.me);
const planOf = (lid) => itemsOf(lid).filter((i) => ui.showTheirs || !theirs(i));
const hubTheirs = () => D().meta.h27?.owner === other(ui.me) && !ui.showTheirs;
function theirsButton() {
  const n = PLAN_LISTS.filter((l) => l !== PL.projects).flatMap(itemsOf).filter((i) => theirs(i) && !i.done && !['done', 'shelf'].includes(i.stage)).length;
  if (!n && !ui.showTheirs) return '';
  const who = esc(nameOf(other(ui.me)));
  return `<button class="pill theirs-btn ${ui.showTheirs ? 'dark' : ''}" data-act="show-theirs" aria-pressed="${!!ui.showTheirs}">${ui.showTheirs ? `Hide ${who}'s plans` : `See ${who}'s plans (${n})`}</button>`;
}
const pages = () => entries('pages').sort((a, b) => (a.date || '').localeCompare(b.date || '') || (a.createdAt ?? 0) - (b.createdAt ?? 0));

// ── dates ───────────────────────────────────────────────────
const BOOK_OPEN = '2027-02-01'; // the Book is LuLu's birthday surprise: hidden on his phone until then
const bookLocked = () => ui.me === 'p2' && today() < parse(BOOK_OPEN);
const COUPON_OPEN = '2027-02-14'; // love coupons: Valentine's surprise, hidden on LuLu's phone until then
const couponsOpen = () => today() >= parse(COUPON_OPEN);
const couponsLocked = () => ui.me === 'p2' && !couponsOpen();
const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const parse = (s) => { if (!s) return null; const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const daysBetween = (a, b) => Math.round((b - a) / 86400000);
const fmt = (d, year) => d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', ...(year ? { year: 'numeric' } : {}) });
function nextDate(e) {
  const d = parse(e.date); if (!d) return null;
  if (!e.yearly) return d;
  const t = today();
  let n = new Date(t.getFullYear(), d.getMonth(), d.getDate());
  if (n < t) n = new Date(t.getFullYear() + 1, d.getMonth(), d.getDate());
  return n;
}
const daysUntil = (e) => { const n = nextDate(e); return n ? daysBetween(today(), n) : null; };
const evTitle = (e) => (e.kind === 'bday' ? `${nameOf(e.person)}'s birthday` : e.title || 'Untitled day');
function yearsText(e) {
  if (!e.yearly || e.noYear) return '';
  const d = parse(e.date), n = nextDate(e); if (!d || !n) return '';
  const y = n.getFullYear() - d.getFullYear(); if (y <= 0) return '';
  if (e.kind === 'bday') return ` · turning ${y}`;
  if (e.kind === 'anniv') return ` · ${y} year${y > 1 ? 's' : ''}`;
  return '';
}
function sortedEvents() {
  const rank = (e) => { const k = daysUntil(e); return k == null ? 1e6 : k < 0 ? 2e6 - k : k; };
  return entries('events').sort((a, b) => rank(a) - rank(b));
}

// ── icons ───────────────────────────────────────────────────
const svg = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const I = {
  home: svg('<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>'),
  heart: svg('<path d="M12 20s-7-4.5-9.2-9A5 5 0 0 1 12 6a5 5 0 0 1 9.2 5C19 15.5 12 20 12 20z"/>'),
  list: svg('<path d="M10 6h10M10 12h10M10 18h10"/><path d="m3.5 6 1 1 2-2M3.5 12l1 1 2-2M3.5 18l1 1 2-2"/>'),
  book: svg('<path d="M12 6c-2-1.5-5-2-8-2v14c3 0 6 .5 8 2 2-1.5 5-2 8-2V4c-3 0-6 .5-8 2z"/><path d="M12 6v14"/>'),
  cal: svg('<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
  gear: svg('<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>'),
  back: svg('<path d="M15 18l-6-6 6-6"/>'),
  edit: svg('<path d="M4 20h4L19 9l-4-4L4 16z"/>'),
  left: svg('<path d="M15 18l-6-6 6-6"/>'),
  right: svg('<path d="M9 18l6-6-6-6"/>'),
  paw: svg('<circle cx="6" cy="10" r="2"/><circle cx="10" cy="6" r="2"/><circle cx="14" cy="6" r="2"/><circle cx="18" cy="10" r="2"/><path d="M12 12c-3 0-5.5 3-5.5 5.5 0 1.5 1.2 2.5 2.7 2.5 1.2 0 1.8-.6 2.8-.6s1.6.6 2.8.6c1.5 0 2.7-1 2.7-2.5C17.5 15 15 12 12 12z"/>'),
  globe: svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9S14.5 18.5 12 21c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3z"/>'),
  plus: svg('<path d="M12 5v14M5 12h14"/>'),
  menu: svg('<path d="M4 7h16M4 12h16M4 17h16"/>'),
  spark: svg('<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>'),
  star: svg('<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>'),
  ticket: svg('<path d="M3 8a2 2 0 0 0 0 4v0a2 2 0 0 1 0 4v2h18v-2a2 2 0 0 1 0-4 2 2 0 0 0 0-4V6H3z" transform="translate(0 -1)"/><path d="M14 6v12" stroke-dasharray="2 2"/>'),
  photo: svg('<rect x="3" y="5" width="18" height="15" rx="3"/><circle cx="9" cy="11" r="2"/><path d="m21 17-5-5-9 8"/>'),
};

// ── first-run content ───────────────────────────────────────
function seed() {
  const now = Date.now();
  const kv = (keys) => keys.map((k) => ({ k, v: '' }));
  for (const p of ['p1', 'p2']) {
    if (!D().profiles[p]) store.set('profiles', p, { name: COUPLE[p], likes: [], dislikes: [], allergies: [], sizes: kv(SIZE_KEYS), favs: kv(FAV_KEYS), notes: '' });
  }
  store.set('lists', 'dates', { name: 'Date ideas', emoji: 'bulb', order: 1, createdAt: now });
  store.set('lists', 'bucket', { name: 'Things to do together', emoji: 'sparkle', order: 2, createdAt: now });
  store.set('lists', 'check', { name: 'Checklist', emoji: 'check', order: 3, createdAt: now });
  const add = (list, texts) => texts.forEach((text, i) => store.set('items', uid(), { list, text, done: false, createdAt: now + i }));
  [
    ['Sunset picnic', '$', 'outdoor'], ['Cook a new recipe together', '$', 'cozy'], ['Thrift challenge: $10 outfits for each other', '$', 'creative'],
    ['Pottery or painting class', '$$$', 'creative'], ['Stargazing drive', 'free', 'outdoor'], ['Blanket fort movie marathon', 'free', 'cozy'],
    ['Bookstore date — pick a book for each other', '$', 'cozy'], ['Try a new café', '$', 'food'], ['Dress up for a fancy dinner', '$$$', 'food'],
    ['Arcade night', '$$', 'adventure'], ['Hike with snacks', 'free', 'outdoor'], ['Paint each other’s portrait', '$', 'creative'],
    ['Night market food crawl', '$$', 'food'], ['Karaoke', '$$', 'adventure'], ['Make playlists for each other', 'free', 'creative'],
    ['Ice skating', '$$', 'adventure'], ['Breakfast in bed', 'free', 'cozy'], ['Aquarium or zoo day', '$$', 'adventure'],
  ].forEach(([text, cost, type], i) => store.set('items', uid(), { list: 'dates', text, cost, type, done: false, createdAt: now + i }));
  add('bucket', ['Take a trip, just us two', 'See the ocean together', 'Make a photo album of our year']);
  add('check', ['Fill out our profiles', 'Add our birthdays & anniversary']);
  store.set('events', 'valentine', { title: "Valentine's Day", emoji: 'heart', date: '2026-02-14', yearly: true, plan: [], notes: '' });
  store.set('events', 'anniv', { title: 'Our anniversary', kind: 'anniv', emoji: 'cheers', date: COUPLE.anniversary, yearly: true, plan: [], notes: '' });
  store.set('events', 'bday_p1', { kind: 'bday', person: 'p1', emoji: 'cake', date: COUPLE.lumiBirthday, yearly: true, plan: [], notes: '' });
  store.set('events', 'bday_p2', { kind: 'bday', person: 'p2', emoji: 'cake', date: COUPLE.luluBirthday, yearly: true, plan: [], notes: '' });
  store.set('meta', 'app', { seeded: true, v: 2, budget: 150 });
}

// ── screens ─────────────────────────────────────────────────
const TABS = [['home', 'Home', I.home], ['plan', 'Plan', I.cal], ['pet', 'Pet', I.paw], ['book', 'Book', I.book]];
const SUBPAGES = ['us', 'map', 'days', 'firsts', 'tot', 'coupons', ...HUB_IDS];
// Laptop sidebar (900px and wider): every screen, not just the four bottom tabs.
const SIDE = [['home', 'Home', I.home], ['plan', 'Plan', I.cal], ['days', 'Special days', I.heart], ['lists', 'Lists', I.list], ['pet', 'Pet', I.paw], ['book', 'Book', I.book], ['tot', 'This or that', I.spark], ['firsts', 'Our firsts', I.star], ['map', 'Our map', I.globe], ['coupons', 'Love coupons', I.ticket]];

function appHTML() {
  if (store.fatal) return `<div class="auth"><h1>Oops</h1><p>${esc(store.fatal)}</p></div>`;
  if (!store.authChecked) return loadingHTML();
  if (store.mode === 'firebase' && (!store.user || !store.space)) return loginHTML();
  if (!store.ready) return loadingHTML();
  if (store.error) return `<div class="auth"><h1>Almost…</h1><p>${esc(store.error)}</p><button class="btn wide" data-act="signout">Try the code again</button></div>`;
  if (!ui.me || !profile('p1').name || !profile('p2').name) return onboardHTML();

  if ((ui.tab === 'book' && bookLocked()) || (ui.tab === 'coupons' && couponsLocked())) ui.tab = 'home';
  const inList = ui.tab === 'lists' && ui.list && D().lists[ui.list];
  const views = {
    home: [`Hi, <em class="fancy">${esc(nameOf(ui.me))}</em>`, viewHome],
    us: ['About <em>us</em>', viewUs],
    lists: [inList ? 'Our <em>lists</em>' : 'Our <em>lists</em>', viewLists],
    book: ['Our <em>book</em>', viewBook],
    days: ['Special <em>days</em>', viewDays],
    pet: [`${petNow().stage === 'hatched' ? esc(petNow().name || 'Our baby') : 'Our <em>egg</em>'}`, viewPet],
    map: ['Our <em>map</em>', viewMap],
    firsts: ['Our <em>firsts</em>', viewFirsts],
    tot: ['This <em class="fancy">or</em> that', viewTot],
    coupons: ['Our <em>coupons</em>', viewCoupons],
    plan: ['Our <em>plan</em>', viewPlan],
    ...Object.fromEntries(HUB.map((m) => [m.page.id, [m.page.title, () => m.view(hubCtx())]])),
  };
  const [title, view] = views[ui.tab] || views.home;
  const navBtn = ([id, label, icon]) => id === 'book' && bookLocked()
    ? `<button class="nav-locked" data-act="teaser" aria-label="Surprise">${st('lock')}</button>`
    : `<button class="${ui.tab === id ? 'on' : ''}" data-act="tab" data-v="${id}" aria-label="${label}"${ui.tab === id ? ' aria-current="page"' : ''}>${icon}</button>`;
  const sideBtn = ([id, label, icon]) => (id === 'book' && bookLocked()) || (id === 'coupons' && couponsLocked()) ? ''
    : `<button class="${ui.tab === id ? 'on' : ''}" data-act="tab" data-v="${id}">${icon}<span>${label}</span>${id === 'tot' && totPending() ? '<i class="dot"></i>' : ''}</button>`;
  return `
    <aside class="side">
      <p class="side-brand">Us</p>
      <nav class="side-nav">${SIDE.map(sideBtn).join('')}
        <p class="side-group">2027</p>${HUB.map((m) => sideBtn([m.page.id, m.page.label, m.page.icon])).join('')}</nav>
      <nav class="side-nav side-foot"><button class="${ui.sheet?.type === 'settings' ? 'on' : ''}" data-act="settings">${I.gear}<span>Settings</span></button></nav>
      <button class="btn side-add" data-act="quick">${I.plus}<span>Add something</span></button>
    </aside>
    <header class="top">
      ${inList ? `<button class="icon-btn" data-act="back" aria-label="Back">${I.back}</button>` : SUBPAGES.includes(ui.tab) ? `<button class="icon-btn sub-back" data-act="tab" data-v="${HUB_IDS.includes(ui.tab) ? 'plan' : 'home'}" aria-label="Back">${I.back}</button>` : ui.tab === 'lists' ? `<button class="icon-btn sub-back" data-act="tab" data-v="plan" aria-label="Back to plan">${I.back}</button>` : ''}
      <h1>${title}</h1>
      <button class="avatars ${ui.tab === 'us' ? 'on' : ''}" data-act="tab" data-v="us" aria-label="About us">
        <span class="av p1">${esc(nameOf('p1').slice(0, 1))}</span><span class="av p2">${esc(nameOf('p2').slice(0, 1))}</span>
      </button>
      <button class="icon-btn" data-act="settings" aria-label="Settings">${I.gear}</button>
      <button class="icon-btn menu-btn" data-act="menu" aria-label="All pages">${I.menu}</button>
    </header>
    <main data-k="view-${ui.tab}">${view()}</main>
    <nav class="tabs" style="--a:${Math.max(0, TABS.findIndex((t) => t[0] === ui.tab))};--b:${TABS.findIndex((t) => t[0] === ui.tab) >= 2 ? 1 : 0}">
      <i class="tab-pill ${TABS.some((t) => t[0] === ui.tab) ? '' : 'off'}" aria-hidden="true"></i>
      ${TABS.slice(0, 2).map(navBtn).join('')}
      <button class="fab" data-act="quick" aria-label="Add something">${I.plus}</button>
      ${TABS.slice(2).map(navBtn).join('')}
    </nav>`;
}

const loadingHTML = () => `<div class="auth"><h1 class="pulse">${st('heart')}</h1></div>`;

function loginHTML() {
  return `<div class="auth">
    <h1>Us</h1><p class="muted">Our little shared space</p>
    <form data-form="login" class="stack">
      <input class="field" type="password" name="code" placeholder="Our secret code" autocomplete="current-password" required data-k="l-code">
      ${ui.authErr ? `<p class="err">${esc(ui.authErr)}</p>` : ''}
      <button class="btn wide" ${ui.unlocking ? 'disabled' : ''}>${ui.unlocking ? 'Opening…' : 'Open'}</button>
    </form></div>`;
}

function onboardHTML() {
  if (!profile('p1').name || !profile('p2').name) {
    return `<div class="auth">
      <h1>Hi</h1><p class="muted">Let's set up your little space.</p>
      <form data-form="onboard" class="stack">
        <label class="lbl">Your name</label><input class="field" name="me" required data-k="ob-me" autocomplete="off">
        <label class="lbl">Your person's name</label><input class="field" name="them" required data-k="ob-them" autocomplete="off">
        <button class="btn wide">Let's go</button>
      </form></div>`;
  }
  return `<div class="auth">
    <h1>Who's this?</h1><p class="muted">Pick your name so we know who added what.</p>
    <div class="stack">${['p1', 'p2'].map((id) => `<button class="btn wide ${id === 'p2' ? 'soft' : ''}" data-act="iam" data-v="${id}">I'm ${esc(nameOf(id))}</button>`).join('')}</div></div>`;
}

// D-Day helpers: "D+1" is the anniversary itself (Korean-style counting)
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const annivStart = () => parse(D().events.anniv?.date);
const dPlus = () => { const a = annivStart(); return a ? daysBetween(a, today()) + 1 : null; };
function milestones(count = 4) {
  const a = annivStart(), n = dPlus();
  if (!a || n < 1) return [];
  const out = [];
  for (let m = Math.ceil(n / 100) * 100; out.length < count; m += 100) out.push({ n: m, date: addDays(a, m - 1), k: m - n });
  return out;
}
const visited = (kind) => (D().meta.places?.[kind === 'world' ? 'countries' : 'states']) || [];

// Home
function viewHome() {
  const me = ui.me, them = other(me);
  const a = annivStart(), dp = dPlus();
  const next = milestones(1)[0];
  const allergies = profile(them).allergies || [];
  const pg = pages();
  const last = pg[pg.length - 1];
  const teasers = TEASERS.filter((t) => daysBetween(today(), parse(t.date)) >= 0);
  const countdowns = ['bday_p1', 'bday_p2', 'anniv', 'valentine', 'christmas'].map((id) => D().events[id] && { id, ...D().events[id] }).filter(Boolean)
    .sort((x, y) => (daysUntil(x) ?? 1e6) - (daysUntil(y) ?? 1e6));
  const pet = petNow();
  const nudge = (D().meta.nudges || {})[them];
  const fresh = nudge && Date.now() - nudge.at < 864e5;
  const visit = D().meta.visit || {};
  const vk = visit.date ? daysBetween(today(), parse(visit.date)) : null;

  return `<div class="home-grid"><div class="col">
    ${isBedtime() && localStorage.getItem('us:bed') !== dayKey() ? bedtimeCard() : ''}
    <section class="hero">
      <div class="hero-text">
        <p class="eyebrow">${esc(nameOf('p1'))} & ${esc(nameOf('p2'))}</p>
        ${dp != null && dp > 0
          ? `<h2 class="dday">D+${dp.toLocaleString()}</h2><p class="muted">${(dp - 1).toLocaleString()} days together<br>since ${fmt(a, true)}</p>`
          : `<h2>You &<br><em class="fancy">${esc(nameOf(them))}</em></h2><p><button class="link" data-act="event" data-id="anniv">Add your anniversary</button></p>`}
      </div>
      ${next ? blob('blue hero-blob', `<small>D+${next.n}</small><b>${next.k || st('party')}</b><small>${next.k ? 'days to go' : 'today!'}</small>`) : blob('blue hero-blob', `<b>${st('heart')}</b>`)}
    </section>
    ${isChristmas() ? `<div class="card xmas-card">${softIcon('gift')}<span class="grow"><b>Merry Christmas, ${esc(nameOf('p1'))} & ${esc(nameOf('p2'))}!</b><small>${dayKey().slice(5) === '12-24' ? 'Christmas Eve together' : 'Our Christmas together'}</small></span></div>` : ''}

    <section class="nudge-card ${fresh ? 'got' : ''}">
      ${fresh ? `<span class="nudge-st">${st(nudge.s || 'heart')}</span><span class="grow"><b>${esc(nameOf(them))} ${nudge.kind === 'night' ? 'said goodnight' : 'is thinking of you'}</b><small>${ago(nudge.at)}</small></span>`
        : `<span class="grow"><b>Thinking of ${esc(nameOf(them))}?</b><small>One tap and it shows on their phone</small></span>`}
      <button class="btn" data-act="nudge">${fresh ? 'Send back' : 'Send'}</button>
    </section>

    <div class="chip-row">
      ${D().lists.dates ? (gachaOn() ? `<button class="pill dark" data-act="gacha">${st('ball')} Date gacha</button>` : `<button class="pill dark" data-act="pick" data-list="dates">${st('dice')} Roll a date</button>`) : ''}
      <button class="pill" data-act="tab" data-v="firsts">${st('star')} Our firsts</button>
      <button class="pill" data-act="tab" data-v="map">${st('map')} Our map</button>
      <button class="pill" data-act="tab" data-v="lists">${st('folder')} Our lists</button>
    </div>

    ${todayCard(5)}

    ${postCard()}

    ${totCard(true)}

    <h3 class="sec">Count<em>downs</em></h3>
    <div class="cd-row"><button class="cd visit" data-act="visit">
        <span class="cd-emoji">${st('hearts')}</span>
        <b class="cd-num">${vk == null || vk < 0 ? 'Set' : vk === 0 ? 'Today!' : `D-${vk}`}</b>
        <span class="cd-title">See each other</span>
        <small>${vk == null || vk < 0 ? "When's next?" : fmt(parse(visit.date)) + (visit.note ? ' · ' + esc(visit.note) : '')}</small>
      </button>${countdowns.map((e, i) => {
      const k = daysUntil(e), n = nextDate(e);
      return `<button class="cd t${i % 3}" data-act="event" data-id="${e.id}">
        <span class="cd-emoji">${st(e.emoji)}</span>
        <b class="cd-num">${k == null ? '?' : k === 0 ? 'D-Day' : `D-${k}`}</b>
        <span class="cd-title">${esc(e.kind === 'anniv' ? 'Anniversary' : evTitle(e))}</span>
        <small>${n ? fmt(n) + yearsText(e) : 'Tap to add the date'}</small>
      </button>`;
    }).join('')}</div>
    </div><div class="col">
    <h3 class="sec">This <em>week</em></h3>
    ${weekCard()}

    ${drawCard()}

    ${teasers.length ? `<h3 class="sec">Coming <em>soon</em></h3>${teasers.map(teaserCard).join('')}` : ''}

    <div class="duo">
      <button class="tile-card pet-mini" data-act="tab" data-v="pet">
        <span class="mini-art">${pet.stage === 'hatched' ? monkeySVG(petLevel(pet.xp).stage, isBedtime() ? 'sleep' : faceFor(pet, petMood(pet)), pet.outfit, isBedtime() ? '' : idleProp(pet, petMood(pet))) : eggSVG((Math.min(pet.warm.p1, PET_TARGET) + Math.min(pet.warm.p2, PET_TARGET)) / (PET_TARGET * 2), isDecember())}</span>
        <b>${pet.stage === 'hatched' ? esc(pet.name || 'Our baby') : 'Our egg'}</b>
        <small>${pet.stage !== 'hatched' ? 'Warm it together' : pet.hunger < 35 ? 'Hungry!' : pet.happy < 35 ? 'Misses you' : 'Happy & loved'}</small>
      </button>
      <button class="tile-card map-mini" data-act="tab" data-v="map">
        <span class="mini-globe">${I.globe}</span>
        <b>Our map</b>
        <small>${visited('world').length} countries · ${visited('us').length} states</small>
      </button>
    </div>

    ${couponsLocked() ? '' : `<button class="card coupon-tile" data-act="tab" data-v="coupons">${st('letter')}<span class="grow"><b>Love coupons</b><small>${couponsOpen() ? `${entries('coupons').filter((c) => c.to === me && !c.redeemed).length} waiting for you` : `Hidden from ${esc(nameOf('p2'))} until Valentine's`}</small></span><span class="when">${I.right}</span></button>`}

    ${allergies.length ? `<section class="card"><h3>${esc(nameOf(them))}'s allergies</h3><div class="chips">${allergies.map((x) => `<span class="chip burg">${esc(x)}</span>`).join('')}</div></section>` : ''}

    ${last && !bookLocked() ? `<h3 class="sec">From our <em>book</em></h3><button class="card memory" data-act="read" data-i="${pg.length}">
      ${last.photo ? `<img src="${last.photo}" alt="">` : `<span class="memory-ph">${esc((last.title || '♡').slice(0, 1))}</span>`}<div><b>${esc(last.title || 'Untitled page')}</b><small>${last.date ? fmt(parse(last.date), true) : ''}</small></div></button>` : ''}

    <button class="btn ghost wide" data-act="tab" data-v="days">${st('calendar')} All special days & milestones</button>
  </div></div>`;
}

function teaserCard(t) {
  const d = parse(t.date);
  const k = daysBetween(today(), d);
  return `<button class="teaser" data-act="teaser">
    <span class="teaser-lock">${st('lock')}</span>
    <span class="grow"><small class="kicker">Unlocks ${fmt(d)}</small><b>${st(t.emoji)} ${esc(t.title)}</b><small>${esc(t.hint)}</small></span>
    <span class="teaser-count"><b>${k === 0 ? st('party') : k}</b><small>${k === 0 ? 'today' : k === 1 ? 'day' : 'days'}</small></span>
  </button>`;
}

function bedtimeCard() {
  const p = petNow();
  return `<section class="bedtime" data-k="bedtime">
    <span class="moon">${st('moon')}</span>
    <div class="bed-art">${p.stage === 'hatched' ? monkeySVG(petLevel(p.xp).stage, 'sleep', p.outfit) : eggSVG(0, isDecember())}<span class="zzz">z<i>z</i><b>z</b></span></div>
    <h3>It's past 1:30. Bedtime!</h3>
    <p>${p.stage === 'hatched' ? `${esc(p.name || 'Your baby')} is already asleep. ` : ''}Put the phone down and get some sleep, you two.</p>
    <div class="btn-row"><button class="btn soft" data-act="bed-ok">Okay, okay</button><button class="btn" data-act="goodnight">Say goodnight to ${esc(nameOf(other(ui.me)))}</button></div>
  </section>`;
}

// Calendar export: .ics files open straight into the iPhone Calendar app.
const pad2 = (n) => String(n).padStart(2, '0');
const icsDay = (d) => `${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}`;
const icsText = (t) => String(t || '').replace(/[\\;,]/g, (c) => '\\' + c).replace(/\n/g, '\\n');
function addToCalendar(name, evs) {
  const now = new Date(), stamp = `${icsDay(now)}T${pad2(now.getUTCHours())}${pad2(now.getUTCMinutes())}00Z`;
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Us//EN', 'CALSCALE:GREGORIAN'];
  evs.filter((e) => e.date).forEach((e) => lines.push('BEGIN:VEVENT', `UID:${uid()}@us-app`, `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${icsDay(e.date)}`, `DTEND;VALUE=DATE:${icsDay(addDays(e.date, 1))}`, `SUMMARY:${icsText(e.title)}`,
    ...(e.yearly ? ['RRULE:FREQ=YEARLY'] : []), ...(e.note ? [`DESCRIPTION:${icsText(e.note)}`] : []),
    'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', `DESCRIPTION:${icsText(e.title)}`, 'END:VALARM', 'END:VEVENT'));
  lines.push('END:VCALENDAR');
  const a = document.createElement('a');
  a.href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(lines.join('\r\n'));
  a.download = name.replace(/[^\w ]+/g, '').trim() + '.ics';
  document.body.appendChild(a); a.click(); a.remove();
}
const eventForCal = (e) => ({ title: evTitle(e), date: parse(e.date), yearly: e.yearly, note: e.notes });

const BLOB_TONES = ['blue', 'butter', 'burg'];
function eventCard(e, i = 0) {
  const k = daysUntil(e);
  const when = k == null ? ['Set date', 'none'] : k === 0 ? ['Today!', 'today'] : k === 1 ? ['Tomorrow', ''] : k < 0 ? [`${-k}d ago`, 'none'] : [`in ${k} days`, ''];
  const n = nextDate(e);
  const plan = e.plan || [];
  const planTxt = plan.length ? ` · ${plan.filter((p) => p.done).length}/${plan.length} planned` : '';
  const badge = n
    ? blob(BLOB_TONES[i % 3], `<small>${n.toLocaleDateString(undefined, { month: 'short' })}</small><b>${n.getDate()}</b>`)
    : blob('empty', `<b>${st(e.emoji)}</b>`);
  return `<button class="card event" data-act="event" data-id="${e.id}">
    ${badge}
    <span class="grow"><b>${esc(evTitle(e))}</b><small>${n ? yearsText(e).replace(/^ · /, '') || n.toLocaleDateString(undefined, { weekday: 'long' }) : 'No date yet'}${planTxt}</small></span>
    <span class="when ${when[1]}">${when[0]}</span></button>`;
}

// Us (profiles)
function viewUs() {
  const pid = ui.person || ui.me;
  const p = profile(pid);
  const bday = D().events['bday_' + pid]?.date || '';
  return `
    <div class="seg">${['p1', 'p2'].map((id) => `<button class="${id === pid ? 'on' : ''}" data-act="person" data-v="${id}">${esc(nameOf(id))}${id === ui.me ? ' (you)' : ''}</button>`).join('')}</div>
    <section class="card">
      <h3>Basics</h3>
      <label class="row"><span>Name</span><input data-bind="pf" data-pid="${pid}" data-field="name" data-k="name-${pid}" value="${esc(p.name)}"></label>
      <label class="row"><span>Nickname</span><input data-bind="pf" data-pid="${pid}" data-field="nickname" data-k="nick-${pid}" value="${esc(p.nickname)}" placeholder="—"></label>
      <label class="row"><span>Birthday</span><input type="date" data-bind="bday" data-pid="${pid}" data-k="bday-${pid}" value="${esc(bday)}"></label>
      <label class="row"><span>Wishlist link</span><input type="url" data-bind="pf" data-pid="${pid}" data-field="wishlist" data-k="wish-${pid}" value="${esc(p.wishlist)}" placeholder="Paste GoWish link"></label>
      ${/^https?:\/\//.test(p.wishlist || '') ? `<a class="link small" href="${esc(p.wishlist)}" target="_blank" rel="noopener">Open ${esc(p.name)}'s wishlist →</a>` : ''}
    </section>
    ${chipSection(pid, 'likes', 'Likes', 'Add something they love…', 'blue')}
    ${chipSection(pid, 'dislikes', 'Dislikes', 'Add a no-go…', '')}
    ${chipSection(pid, 'allergies', 'Allergies', 'Add an allergy…', 'burg')}
    ${kvSection(pid, 'favs', 'Favorites & good to know')}
    ${kvSection(pid, 'sizes', 'Sizes & measurements')}
    <section class="card"><h3>Notes</h3>
      <textarea class="field" data-bind="pf" data-pid="${pid}" data-field="notes" data-k="notes-${pid}" placeholder="Anything else worth remembering…">${esc(p.notes)}</textarea>
    </section>`;
}

function chipSection(pid, field, title, placeholder, tone) {
  const arr = profile(pid)[field] || [];
  return `<section class="card"><h3>${title}</h3>
    <div class="chips">${arr.map((c, i) => `<span class="chip ${tone}">${esc(c)}<button data-act="chip-del" data-pid="${pid}" data-field="${field}" data-i="${i}" aria-label="Remove">✕</button></span>`).join('') || `<span class="muted small">Nothing yet</span>`}</div>
    <form class="add-row" data-form="chip" data-pid="${pid}" data-field="${field}">
      <input name="t" data-k="chip-${pid}-${field}" placeholder="${placeholder}" autocomplete="off" enterkeyhint="done"><button class="btn">Add</button>
    </form></section>`;
}

function kvSection(pid, field, title) {
  const arr = profile(pid)[field] || [];
  const attrs = (i) => `data-bind="kv" data-pid="${pid}" data-field="${field}" data-i="${i}"`;
  return `<section class="card"><h3>${title}</h3>
    <div>${arr.map((r, i) => `<div class="kv">
      <input class="k" ${attrs(i)} data-part="k" data-k="kv-${pid}-${field}-${i}-k" value="${esc(r.k)}" placeholder="Label">
      <input class="v" ${attrs(i)} data-part="v" data-k="kv-${pid}-${field}-${i}-v" value="${esc(r.v)}" placeholder="—">
      <button class="x" data-act="kv-del" data-pid="${pid}" data-field="${field}" data-i="${i}" aria-label="Remove row">✕</button></div>`).join('')}</div>
    <button class="link small" data-act="kv-add" data-pid="${pid}" data-field="${field}">+ Add a row</button></section>`;
}

// Lists
function viewLists() {
  if (ui.list && D().lists[ui.list]) return viewList(ui.list);
  return `<div class="folders">
    ${lists().map((l, k) => {
      const its = itemsOf(l.id), open = its.filter((i) => !i.done), done = its.length - open.length;
      return `<button class="folder f${k % 4}" data-act="open-list" data-id="${l.id}">
        <span class="peek">
          <span class="paper">${open.slice(0, 3).map((i) => `<i>${esc(i.text)}</i>`).join('') || '<i>Empty for now</i>'}</span>
          <span class="sticker">${st(l.emoji || 'note')}</span>
        </span>
        <span class="folder-body"><b>${esc(l.name)}</b><small>${open.length} to go${done ? ` · ${done} done` : ''}</small></span>
      </button>`;
    }).join('')}
    <button class="folder add" data-act="new-list"><span class="peek"><span class="sticker">＋</span></span><span class="folder-body"><b>New list</b><small>Valentine's, gifts, trips…</small></span></button>
  </div>`;
}

function itemRow(i) {
  const tags = [i.cost && costLabel(i.cost), i.type && typeLabel(i.type)].filter(Boolean).join(' · ');
  return `<li class="item ${i.done ? 'is-done' : ''}">
    <button class="check" data-act="toggle" data-id="${i.id}" aria-label="Done">${i.done ? '✓' : ''}</button>
    <button class="item-body" data-act="item" data-id="${i.id}"><span>${esc(i.text)}</span>${tags ? `<small class="tags">${esc(tags)}${i.done && i.spent ? ` · spent $${esc(i.spent)}` : ''}</small>` : ''}${i.note ? `<small>${esc(i.note)}</small>` : ''}</button>
    ${i.by ? `<span class="dot ${i.by}" title="Added by ${esc(nameOf(i.by))}"></span>` : ''}</li>`;
}

// Filters only apply to the Date ideas list.
const passFilters = (i) => (!ui.fCost || i.cost === ui.fCost) && (!ui.fType || i.type === ui.fType);

const money = (n) => (Math.round(n * 100) / 100).toLocaleString(undefined, { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
function budgetCard() {
  const budget = +D().meta.app?.budget || 0;
  const now = new Date();
  const spent = itemsOf('dates').filter((i) => i.done && i.doneAt && new Date(i.doneAt).getMonth() === now.getMonth() && new Date(i.doneAt).getFullYear() === now.getFullYear())
    .reduce((sum, i) => sum + (parseFloat(i.spent) || 0), 0);
  const pct = budget ? Math.min(100, (spent / budget) * 100) : 0;
  const month = now.toLocaleDateString(undefined, { month: 'long' });
  return `<section class="budget">
    <small class="kicker">Date budget · ${month}</small>
    <div class="money"><b>$${money(spent)}</b><span>of $</span><input data-bind="meta" data-id="app" data-field="budget" data-k="budget" inputmode="decimal" value="${budget || ''}" placeholder="150" aria-label="Monthly budget"></div>
    <div class="bar ${spent > budget && budget ? 'over' : ''}"><i style="width:${pct}%"></i></div>
    <small>${!budget ? 'Type a monthly budget above' : spent > budget ? `Over by $${money(spent - budget)}` : `$${money(budget - spent)} left for dates this month`}</small>
  </section>`;
}

function viewList(lid) {
  const l = D().lists[lid];
  const isDates = lid === 'dates';
  const its = itemsOf(lid);
  const shown = isDates ? its.filter(passFilters) : its;
  const open = shown.filter((i) => !i.done), done = shown.filter((i) => i.done);
  return `
    <div class="list-head"><span class="emoji lg">${st(l.emoji || 'note')}</span><h2>${esc(l.name)}</h2>
      <button class="icon-btn" data-act="list-edit" data-id="${lid}" aria-label="Edit list">${I.edit}</button></div>
    ${isDates ? budgetCard() : ''}
    ${isDates ? `<div class="filters">
      <div class="chip-row">${[['', 'Any budget'], ...COSTS].map(([v, label, ic]) => `<button class="pill ${ui.fCost === v || (!ui.fCost && !v) ? 'dark' : ''}" data-act="f-cost" data-v="${v}">${ic ? st(ic) + ' ' : ''}${label}</button>`).join('')}</div>
      <div class="chip-row">${[['', 'Any vibe'], ...TYPES].map(([v, label, ic]) => `<button class="pill ${ui.fType === v || (!ui.fType && !v) ? 'dark' : ''}" data-act="f-type" data-v="${v}">${ic ? st(ic) + ' ' : ''}${label}</button>`).join('')}</div>
    </div>` : ''}
    <form class="add-row" data-form="item" data-list="${lid}">
      <input name="t" data-k="add-${lid}" placeholder="${isDates ? 'Add a date idea…' : 'Add something…'}" autocomplete="off" enterkeyhint="done"><button class="btn">Add</button>
    </form>
    <div>${open.length > 1 ? `<button class="btn ghost wide" data-act="pick" data-list="${lid}">${st('dice')} Pick one for us${isDates && (ui.fCost || ui.fType) ? ' (with these filters)' : ''}</button>` : ''}</div>
    <ul class="items">${open.map(itemRow).join('') || `<li class="empty">${isDates && (ui.fCost || ui.fType) ? 'No ideas match — try another filter' : 'Nothing here yet — add the first one!'}</li>`}</ul>
    <div>${done.length ? `<button class="link" data-act="show-done" data-id="${lid}">${ui.showDone[lid] ? 'Hide' : 'Show'} done (${done.length})</button>` : ''}</div>
    <ul class="items">${ui.showDone[lid] ? done.map(itemRow).join('') : ''}</ul>`;
}

// Book — a shared memory book, flipped like pages
function viewBook() {
  const pg = pages();
  const n = pg.length;
  ui.page = Math.max(0, Math.min(ui.page, n));
  const i = ui.page;
  let leaf;
  if (i === 0) {
    leaf = `<div class="leaf cover" data-k="leaf-cover-${ui.dir}">
      <p class="eyebrow">${esc(nameOf('p1'))} & ${esc(nameOf('p2'))}</p>
      <h2>Our Story</h2>
      ${today() < parse(BOOK_OPEN) ? `<p class="small">${st('shh')} Hidden from ${esc(nameOf('p2'))} until his birthday</p>` : ''}
      <p class="muted">${n ? `${n} page${n > 1 ? 's' : ''} of us` : 'Every chapter starts with a first page.'}</p>
      ${n ? `<button class="btn" data-act="turn" data-v="1">Open the book</button>` : `<button class="btn" data-act="new-page">Write the first page</button>`}
    </div>`;
  } else {
    const p = pg[i - 1];
    leaf = `<article class="leaf" data-k="leaf-${p.id}-${ui.dir}">
      ${p.photo ? `<img class="leaf-photo" src="${p.photo}" alt="">` : ''}
      <p class="leaf-date">${p.date ? fmt(parse(p.date), true) : ''}</p>
      <h2>${esc(p.title || 'Untitled page')}</h2>
      <div class="leaf-text">${esc(p.text).replace(/\n/g, '<br>') || '<span class="muted">Tap edit to write this page…</span>'}</div>
      <div class="leaf-foot"><span class="muted small">${p.by ? `written by ${esc(nameOf(p.by))}` : ''}</span><button class="link small" data-act="page" data-id="${p.id}">Edit</button></div>
      <span class="page-no">${i}</span>
    </article>`;
  }
  return `
    <div class="book" data-swipe="book">${leaf}</div>
    <div class="book-nav">
      <button class="icon-btn" data-act="turn" data-v="-1" ${i === 0 ? 'disabled' : ''} aria-label="Previous page">${I.left}</button>
      <span class="muted small">${i === 0 ? 'Cover' : `Page ${i} of ${n}`}</span>
      <button class="icon-btn" data-act="turn" data-v="1" ${i >= n ? 'disabled' : ''} aria-label="Next page">${I.right}</button>
    </div>
    <button class="btn wide" data-act="new-page">＋ Add a page</button>
    ${n ? `<h3 class="sec">By <em>month</em></h3><div class="folders months">${monthFolders(pg)}</div>` : ''}`;
}

// Book pages grouped into month folders, photos peeking out the top.
function monthFolders(pg) {
  const groups = [];
  pg.forEach((p, k) => {
    const key = (p.date || '').slice(0, 7) || 'undated';
    let g = groups.find((x) => x.key === key);
    if (!g) groups.push((g = { key, first: k + 1, pages: [] }));
    g.pages.push(p);
  });
  return groups.map((g, k) => {
    const label = g.key === 'undated' ? 'Someday' : parse(g.key + '-01').toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
    const peeks = g.pages.slice(0, 3).map((p, j) => p.photo
      ? `<img class="polaroid r${j}" src="${p.photo}" alt="">`
      : `<span class="polaroid r${j} note">${esc(p.title || '♡')}</span>`).join('');
    return `<button class="folder f${k % 4}" data-act="read" data-i="${g.first}">
      <span class="peek">${peeks}</span>
      <span class="folder-body"><small>${g.pages.length} page${g.pages.length > 1 ? 's' : ''}</small></span>
      <span class="month">${esc(label)}</span>
    </button>`;
  }).join('');
}

// ── Draw for each other ────────────────────────────────────
// Drawings are saved as `items` in the 'us:drawings' list (no list doc, so the Lists tab ignores them).
const DRAW = 'us:drawings';
const PENS = [['ink', '#173F3D'], ['teal', '#3FA69C'], ['coral', '#D9695B'], ['sun', '#E8BE3C']];
const PAD_W = 600, PAD_H = 450;
const drawings = () => itemsOf(DRAW).slice().reverse(); // newest first
let pad = null, padDirty = false;
function getPad() {
  if (pad) return pad;
  pad = document.createElement('canvas');
  pad.width = PAD_W; pad.height = PAD_H;
  pad.className = 'pad';
  pad.setAttribute('aria-label', 'Drawing pad');
  clearPad();
  let last = null;
  const at = (e) => { const r = pad.getBoundingClientRect(); return [(e.clientX - r.left) * (PAD_W / r.width), (e.clientY - r.top) * (PAD_H / r.height)]; };
  const ctx = pad.getContext('2d');
  pad.addEventListener('pointerdown', (e) => {
    e.preventDefault(); pad.setPointerCapture(e.pointerId); last = at(e);
    ctx.fillStyle = (PENS.find((x) => x[0] === (ui.pen || 'ink')) || PENS[0])[1];
    ctx.beginPath(); ctx.arc(last[0], last[1], 3, 0, Math.PI * 2); ctx.fill();
    padDirty = true;
  });
  pad.addEventListener('pointermove', (e) => {
    if (!last) return;
    const p = at(e);
    ctx.strokeStyle = (PENS.find((x) => x[0] === (ui.pen || 'ink')) || PENS[0])[1];
    ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(last[0], last[1]); ctx.lineTo(p[0], p[1]); ctx.stroke();
    last = p;
  });
  const end = () => { last = null; };
  pad.addEventListener('pointerup', end);
  pad.addEventListener('pointercancel', end);
  return pad;
}
function clearPad() {
  const ctx = pad.getContext('2d');
  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, PAD_W, PAD_H);
  padDirty = false;
}
// The pad lives outside the render cycle so a re-render never wipes a half-finished drawing.
function mountPad() {
  const host = $('.pad-host');
  if (host && !host.contains(getPad())) host.appendChild(getPad());
}

function drawCard() {
  const them = other(ui.me);
  const got = drawings().find((d) => d.by === them);
  return `<section class="card draw-card">
    <h3>Draw for <em>each other</em></h3>
    ${got ? `<button class="draw-got" data-act="drawings"><small>From ${esc(nameOf(them))} · ${ago(got.createdAt)}${!got.seen ? ' · new' : ''}</small><img src="${got.img}" alt="Drawing from ${esc(nameOf(them))}"></button>` : ''}
    <div class="pad-host" data-static data-k="pad-host"></div>
    <div class="pad-tools">
      ${PENS.map(([id, c]) => `<button class="pen ${(ui.pen || 'ink') === id ? 'on' : ''}" style="--pen:${c}" data-act="pen" data-v="${id}" aria-label="${id} pen"></button>`).join('')}
      <button class="btn ghost pad-btn" data-act="pad-clear">Clear</button>
      <button class="btn pad-btn" data-act="pad-send">Send drawing</button>
    </div>
    ${drawings().length ? `<button class="link small" data-act="drawings">All drawings (${drawings().length})</button>` : ''}
  </section>`;
}

// ── 2027 hub pages: shared helpers handed to each module ────
// Hub pages are saved as one JSON text field: Firestore rejects lists inside lists, which some pages have.
const hubCache = new Map();
function hubContent(id) {
  const m = D().meta[`h27-${id}`];
  if (!m || typeof m.json !== 'string') return m;
  if (hubCache.get(id)?.src !== m.json) { try { hubCache.set(id, { src: m.json, v: JSON.parse(m.json) }); } catch { return null; } }
  return hubCache.get(id).v;
}
function hubCtx() {
  return {
    content: hubContent,
    D, store, ui, esc, st, toast, render, setUI, uid, nameOf, other, today, parse, fmt, addDays, daysBetween, I,
    me: ui.me,
    // Flat top-level fields only: Firestore merges nested maps but local mode replaces them.
    state: (id) => D().meta[`h27-${id}-st`] || {},
    setState: (id, patch) => store.set('meta', `h27-${id}-st`, patch),
    notImported: () => `<section class="card butter"><h3>Nothing here yet</h3><p class="small">Import your 2027 planner hub from Settings to fill this page.</p><button class="btn wide" data-act="settings">Open Settings</button></section>`,
  };
}

// ── Planner: to-do, week, projects, ideas, year goals ──────
// Stored as ordinary `items` (and dated plans as `events`) so the existing Firestore
// rules cover them. The `plan:*` list ids have no list doc, so the Lists tab never shows them.
const PL = { todo: 'plan:todo', projects: 'plan:projects', ideas: 'plan:ideas', goals: 'plan:goals-2027' };
const STAGES = [['spark', 'Spark'], ['shape', 'Shaping'], ['doing', 'Doing'], ['done', 'Done'], ['shelf', 'Shelved']];
const stageOf = (i) => (!i.stage || i.stage === 'idea' ? 'spark' : i.stage);
const isPlanItem = (it) => String(it?.list || '').startsWith('plan:');
const iso = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;

function planRow(i, opt = {}) {
  const t = iso(today()), short = opt.low && i.short && !mustToday(i);
  const sub = [
    i.due && !i.done ? (i.due < t ? 'Overdue' : i.due === t ? 'Due today' : `Due ${fmt(parse(i.due))}`) : '',
    opt.later && i.day ? fmt(parse(i.day)) : '',
    short ? `Short version of: ${i.text}` : '',
    i.note || '',
  ].filter(Boolean).join(' · ');
  return `<li class="item ${i.done ? 'is-done' : ''}">
    <button class="check" data-act="toggle" data-id="${i.id}" aria-label="Done">${i.done ? '✓' : ''}</button>
    <button class="item-body" data-act="item" data-id="${i.id}"><span>${toMin(i.at) != null ? `<i class="todo-at">${esc(showHM(i.at))}</i>` : ''}${esc(short ? i.short : i.text)}</span>${sub ? `<small>${esc(sub)}</small>` : ''}</button>
    ${i.by ? `<span class="dot ${i.by}" title="Added by ${esc(nameOf(i.by))}"></span>` : ''}
    <button class="x" data-act="plan-item-del" data-id="${i.id}" aria-label="Delete">✕</button></li>`;
}

// Day modes for the to-do list. A to-do may carry `at` (HH:MM), `due` (deadline date), `day`
// (the date it is planned for; empty means any day) and `short` (a smaller version for low-energy days).
// Low battery is a date in meta `plan-day`, so it switches itself off at midnight.
const DAY_END = 23 * 60; // overslept: anything pushed past 11 pm moves to tomorrow
const toMin = (s) => { const m = /^(\d{1,2}):(\d{2})$/.exec(s || ''); return m ? +m[1] * 60 + +m[2] : null; };
const toHM = (n) => `${pad2(Math.floor(n / 60))}:${pad2(n % 60)}`;
const showHM = (s) => { const d = new Date(); d.setHours(0, toMin(s), 0, 0); return hm(d); };
const mustToday = (i) => !!i.due && i.due <= iso(today());
const lowOn = () => D().meta['plan-day']?.low === iso(today());

// Open to-dos split into today's list (timed first, by time), the ones low battery holds back, and later days.
function todayTodos() {
  const t = iso(today()), low = lowOn(), open = [], rest = [], later = [];
  planOf(PL.todo).forEach((i) => {
    if (i.done) return;
    if (i.day && i.day > t) later.push(i);
    else if (low && !i.short && !mustToday(i)) rest.push(i);
    else open.push(i);
  });
  const key = (i) => toMin(i.at) ?? 1e4;
  open.sort((a, b) => key(a) - key(b));
  later.sort((a, b) => a.day.localeCompare(b.day));
  return { open, rest, later };
}

// What "I overslept" would do: push each timed to-do later; past 11 pm it moves to tomorrow unless due today.
function oversleptPlan(min) {
  const { open, rest } = todayTodos(), tm = iso(addDays(today(), 1));
  return [...open, ...rest].filter((i) => toMin(i.at) != null).sort((a, b) => toMin(a.at) - toMin(b.at)).map((i) => {
    const to = toMin(i.at) + min;
    if (to > DAY_END && !mustToday(i)) return { id: i.id, text: i.text, from: i.at, tomorrow: true, set: { day: tm } };
    return { id: i.id, text: i.text, from: i.at, to: toHM(Math.min(to, 23 * 60 + 59)), late: to > DAY_END, set: { at: toHM(Math.min(to, 23 * 60 + 59)) } };
  });
}

// This week's items from the 2027 plan page, ticked through that page's own action.
function weekPlanRows() {
  if (hubTheirs()) return '';
  const its = P27.todayItems?.(hubCtx()) || [];
  if (!its.length) return '';
  return `<p class="kicker today-sub">2027 plan · this week</p><ul class="items mini">${its.map((x) => `<li class="item ${x.done ? 'is-done' : ''}">
    <button class="check" data-act="plan27-tick" data-id="${esc(x.id)}" aria-label="Done">${x.done ? '✓' : ''}</button>
    <button class="item-body" data-act="tab" data-v="plan27"><span>${esc(x.text)}</span>${x.lane ? `<small>${esc(x.lane)}</small>` : ''}</button></li>`).join('')}</ul>`;
}

// Today's events from the iPhone calendar.
function scheduleRows() {
  const evs = calOn(today());
  if (!evs.length) return '';
  return `<p class="kicker today-sub">Calendar</p><ul class="sched">${evs.map((o) => `<li><time>${esc(calTime(o))}</time><span>${esc(o.title)}${o.where ? `<small>${esc(o.where)}</small>` : ''}</span></li>`).join('')}</ul>`;
}

function todayCard(max) {
  const t = today();
  const { open, rest, later } = todayTodos(), low = lowOn();
  const done = planOf(PL.todo).filter((i) => i.done);
  const shown = max ? open.slice(0, max) : open;
  const undo = ui.undo?.day === iso(t);
  return `<section class="card today">
    <small class="kicker">${t.toLocaleDateString(undefined, { weekday: 'long' })}</small>
    <h3>${t.toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}</h3>
    ${max ? theirsButton() : ''}
    <p class="muted small">${open.length ? `${open.length} thing${open.length > 1 ? 's' : ''} to do together` : 'Nothing on the to-do list'}</p>
    <div class="day-modes">
      <button class="pill ${low ? 'dark' : ''}" data-act="low-battery" aria-pressed="${low}">Low battery</button>
      <button class="pill" data-act="overslept">I overslept</button>
      ${undo ? `<button class="link small" data-act="overslept-undo">Undo</button>` : ''}</div>
    ${low ? `<p class="small low-note">Low battery: short versions today. Deadlines today or earlier stay as they are.${rest.length ? ` ${rest.length} to-do${rest.length > 1 ? 's wait' : ' waits'} for tomorrow.` : ''}</p>` : ''}
    ${scheduleRows()}
    <ul class="items mini">${shown.map((i) => planRow(i, { low })).join('')}</ul>
    ${!max && rest.length ? `<button class="link small" data-act="show-done" data-id="low-rest">${ui.showDone['low-rest'] ? 'Hide' : 'Show'} waiting (${rest.length})</button>
      <ul class="items mini low-rest">${ui.showDone['low-rest'] ? rest.map((i) => planRow(i)).join('') : ''}</ul>` : ''}
    ${!max && later.length ? `<p class="kicker today-sub">Later</p><ul class="items mini">${later.map((i) => planRow(i, { later: true })).join('')}</ul>` : ''}
    ${weekPlanRows()}
    ${max && open.length > max ? `<button class="link small" data-act="tab" data-v="plan">${open.length - max} more →</button>` : ''}
    <form class="add-row" data-form="item" data-list="${PL.todo}"><input name="t" data-k="add-${PL.todo}${max ? '-h' : ''}" placeholder="Add a to-do…" autocomplete="off" enterkeyhint="done"><button class="btn">Add</button></form>
    ${!max && done.length ? `<button class="link small" data-act="show-done" data-id="${PL.todo}">${ui.showDone[PL.todo] ? 'Hide' : 'Show'} done (${done.length})</button>
      <ul class="items mini">${ui.showDone[PL.todo] ? done.map((i) => planRow(i)).join('') : ''}</ul>
      ${ui.showDone[PL.todo] ? `<button class="link small" data-act="todo-clear">Clear done</button>` : ''}` : ''}
  </section>`;
}

// ── iPhone calendar ─────────────────────────────────────────
// Read through the relay (relay/calendar-worker.js). Kept in memory only, never saved to the shared space.
const cal = { occ: [], at: 0, err: '', busy: false };
const calCfg = () => D().meta.calendar || {};
async function loadCal(force) {
  const { relay, key } = calCfg();
  if (!relay || !key) { if (cal.occ.length || cal.err) { cal.occ = []; cal.err = ''; cal.at = 0; render(); } return; }
  const sig = `${relay}|${key}`;
  if (sig !== cal.sig) { cal.sig = sig; clearTimeout(cal.wait); cal.wait = setTimeout(() => loadCal(true), 900); return; } // wait for typing to stop
  if (cal.busy || (!force && Date.now() - cal.at < 10 * 60000)) return;
  cal.busy = true;
  try {
    const r = await fetch(relay.trim(), { headers: { 'X-Us-Key': key.trim() }, cache: 'no-store' });
    if (!r.ok) throw new Error(r.status === 403 ? 'Wrong calendar password' : (await r.text()).slice(0, 80) || `Error ${r.status}`);
    const t = today();
    cal.occ = occurrences(parseICS(await r.text()), addDays(t, -62), addDays(t, 120));
    cal.err = '';
  } catch (e) { cal.err = e.message === 'Failed to fetch' ? 'Could not reach the calendar relay' : e.message; }
  cal.at = Date.now(); cal.busy = false;
  render();
}
const calOn = (d) => cal.occ.filter((o) => onDate(o, d));
const hm = (d) => d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
const calTime = (o) => o.allDay ? 'All day' : hm(o.start);

// ── What to post ────────────────────────────────────────────
// A posting plan exported from Idea Dump ("Download plan for Us app"). Saved in meta doc 'posting' as one
// JSON text field and shown only on the phone of the person who imported it.
const POST_STATUS = { idea: 'Idea', scripted: 'Scripted', filmed: 'Filmed', edited: 'Edited', posted: 'Posted' };
const postCache = { src: null, v: null };
function postingPlan() {
  const m = D().meta.posting;
  if (!m || m.owner !== ui.me || typeof m.json !== 'string') return null;
  if (postCache.src !== m.json) { try { postCache.v = JSON.parse(m.json); } catch { postCache.v = null; } postCache.src = m.json; }
  return postCache.v;
}
const myPosts = () => (postingPlan()?.posts || []).filter((x) => x && x.id);
function postRow(x) {
  const st_ = POST_STATUS[x.status] ? x.status : 'idea';
  return `<li><button class="post-row" data-act="post-open" data-id="${esc(x.id)}">
    <span class="post-top"><b>${esc(x.title || 'Untitled post')}</b><span class="post-st s-${st_}">${POST_STATUS[st_]}</span></span>
    ${x.hook ? `<span class="post-hook">${esc(x.hook)}</span>` : ''}
    <span class="post-meta">${x.date ? `<span>${esc(fmt(parse(x.date)))}</span>` : ''}${x.style ? `<span>${esc(x.style)}</span>` : ''}</span>
  </button></li>`;
}
function postCard() {
  const plan = postingPlan();
  if (!plan) return '';
  const t = today(), ti = iso(t);
  const posts = myPosts();
  const todays = posts.filter((x) => x.date === ti);
  const next = posts.filter((x) => x.date && x.date > ti && x.status !== 'posted').sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3);
  const mon = addDays(t, -((t.getDay() + 6) % 7)), sun = addDays(mon, 6);
  const wk = posts.filter((x) => x.date && x.date >= iso(mon) && x.date <= iso(sun)).length;
  const per = +plan.profile?.perWeek || 0;
  return `<section class="card post-card">
    <small class="kicker">What to post</small>
    <p class="muted small post-week">This week: ${wk}${per ? ` of ${per}` : ''} planned</p>
    ${todays.length ? `<p class="kicker today-sub">Today</p><ul class="post-list">${todays.map(postRow).join('')}</ul>` : '<p class="small">Nothing planned to post today.</p>'}
    ${next.length ? `<p class="kicker today-sub">Coming up</p><ul class="post-list">${next.map(postRow).join('')}</ul>` : ''}
  </section>`;
}
function postSheet(id, top) {
  const x = myPosts().find((p) => p.id === id);
  if (!x) return null;
  const st_ = POST_STATUS[x.status] ? x.status : 'idea';
  const block = (label, v) => v ? `<label class="lbl">${label}</label><p class="post-text">${esc(v)}</p>` : '';
  return top(esc(x.title || 'Post')) + `
    <p class="post-meta"><span class="post-st s-${st_}">${POST_STATUS[st_]}</span>${x.date ? `<span>${esc(fmt(parse(x.date), true))}</span>` : ''}${x.style ? `<span>${esc(x.style)}</span>` : ''}${x.topic ? `<span>${esc(x.topic)}</span>` : ''}</p>
    ${block('Hook', x.hook)}
    ${x.caption ? `<label class="lbl">Caption</label><p class="post-text">${esc(x.caption)}</p><button class="btn soft wide" data-act="post-copy" data-id="${esc(x.id)}">Copy caption</button>` : ''}
    ${block('Script', x.script)}
    ${(x.trialHooks || []).length ? `<label class="lbl">Other hooks to try</label><ol class="post-hooks">${x.trialHooks.map((h) => `<li>${esc(h)}</li>`).join('')}</ol>` : ''}`;
}
function postingSettings() {
  const m = D().meta.posting;
  const mine = m?.owner === ui.me && postingPlan();
  return `<label class="lbl">Posting plan</label>
    <label class="btn soft wide import-btn">${mine ? 'Import a new plan' : 'Import posting plan'}<input type="file" accept=".json,application/json" data-import-posting hidden></label>
    <p class="muted small">${mine ? `${myPosts().length} posts, imported ${new Date(m.importedAt).toLocaleDateString()}. A new import replaces this plan.` : 'Pick posting-plan.json from Idea Dump. The What to post card shows only on this person’s phone.'}</p>`;
}
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch {
    const ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
    (document.querySelector('#sheet[open]') || document.body).appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch { /* not allowed */ }
    ta.remove(); return ok;
  }
}

// What happens on day d: special days (yearly or one-off), dated plans, the next visit, D+100 milestones.
function onDay(d) {
  const out = [];
  entries('events').forEach((e) => {
    const s = parse(e.date); if (!s) return;
    const hit = e.yearly ? s.getMonth() === d.getMonth() && s.getDate() === d.getDate() && d >= s : +s === +d;
    if (hit) out.push({ act: 'event', id: e.id, label: e.kind === 'anniv' ? 'Anniversary' : evTitle(e), emoji: e.emoji, plan: e.kind === 'plan' });
  });
  const v = D().meta.visit;
  if (v?.date && +parse(v.date) === +d) out.push({ act: 'visit', label: `See ${nameOf(other(ui.me))}`, emoji: 'hearts' });
  const a = annivStart();
  if (a) { const n = daysBetween(a, d) + 1; if (n > 0 && n % 100 === 0) out.push({ act: '', label: `D+${n}`, emoji: 'party' }); }
  calOn(d).forEach((o) => out.push({ cal: true, label: o.title, time: o.allDay ? '' : hm(o.start) }));
  myPosts().filter((x) => x.date === iso(d)).forEach((x) => out.push({ act: 'post-open', id: x.id, label: x.title || 'Post', emoji: 'film', post: true }));
  return out;
}

function weekCard() {
  const off = ui.week || 0, t = today();
  const start = addDays(t, -((t.getDay() + 6) % 7) + off * 7); // Monday
  const days = Array.from({ length: 7 }, (_, k) => addDays(start, k));
  const end = days[6];
  const range = `${fmt(start)} – ${fmt(end, end.getFullYear() !== t.getFullYear())}`;
  return `<section class="week">
    <div class="week-head">
      <button class="icon-btn" data-act="week" data-v="-1" aria-label="Previous week">${I.left}</button>
      <button class="week-range" data-act="week" data-v="0">${off ? range : 'This week'}<small>${off ? 'Back to this week' : range}</small></button>
      <button class="icon-btn" data-act="week" data-v="1" aria-label="Next week">${I.right}</button>
    </div>
    <div class="week-days">${days.map((d) => {
      const evs = onDay(d), isT = +d === +t;
      return `<div class="wd ${isT ? 'is-today' : ''} ${d < t ? 'past' : ''}">
        <button class="wd-head" data-act="new-plan" data-v="${iso(d)}" aria-label="Add a plan on ${d.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}">
          <small>${d.toLocaleDateString(undefined, { weekday: 'short' })}</small><b>${d.getDate()}</b></button>
        <div class="wd-evs">${evs.map((x) => x.cal
          ? `<span class="wd-ev cal" title="${esc((x.time ? x.time + ' ' : '') + x.label)}"><i>${esc(x.time || '•')}</i><span>${esc(x.label)}</span></span>`
          : x.act
          ? `<button class="wd-ev ${x.plan ? 'plan' : ''} ${x.post ? 'post' : ''}" data-act="${x.act}" data-id="${x.id || ''}">${st(x.emoji || 'heart')}<span>${esc(x.label)}</span></button>`
          : `<span class="wd-ev">${st(x.emoji)}<span>${esc(x.label)}</span></span>`).join('')}
          <button class="wd-add" data-act="new-plan" data-v="${iso(d)}" aria-label="Add a plan">＋</button></div>
      </div>`;
    }).join('')}</div>
  </section>`;
}

// Projects: a grid of tiles first (progress ring + name); tap one to see its steps.
function projectTile(p) {
  const steps = p.steps || [], n = steps.filter((x) => x.done).length, m = steps.length;
  const pct = m ? n / m : 0, r = 30, c = 2 * Math.PI * r;
  const letter = esc((String(p.text || '?').replace(/^[^A-Za-z0-9\u0E00-\u0E7F]+/, '')[0] || '?').toUpperCase());
  return `<button class="proj-tile ${m && n === m ? 'is-done' : ''}" data-act="proj-open" data-id="${p.id}">
    <span class="proj-ring"><svg viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="${r}" class="ring-bg"/><circle cx="36" cy="36" r="${r}" class="ring-fg" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - pct)}"/></svg>${p.cover ? `<img class="proj-cover" src="${p.cover}" alt="">` : `<b>${letter}</b>`}</span>
    <span class="proj-name">${esc(p.text)}</span>
    <small>${m ? `${n} of ${m}` : 'No steps yet'}</small>
  </button>`;
}
// A project cover: a photo or a drawing from the same pad as Home, shown inside the tile's ring.
function coverCard(p) {
  const drawing = ui.coverDraw === p.id;
  return `<section class="card cover-card">
    <div class="cover-row">
      <span class="cover-pic">${p.cover ? `<img src="${p.cover}" alt="Project cover">` : '<small>No cover</small>'}</span>
      <div class="cover-btns">
        <label class="btn ghost pad-btn">Add photo<input type="file" accept="image/*" data-proj-cover="${p.id}" hidden></label>
        <button class="btn ghost pad-btn" data-act="cover-draw" data-id="${drawing ? '' : p.id}">${drawing ? 'Cancel' : 'Draw it'}</button>
        ${p.cover ? `<button class="link small" data-act="cover-del" data-id="${p.id}">Remove</button>` : ''}
      </div>
    </div>
    ${drawing ? `<div class="pad-host" data-static data-k="pad-host"></div>
    <div class="pad-tools">
      ${PENS.map(([id, c]) => `<button class="pen ${(ui.pen || 'ink') === id ? 'on' : ''}" style="--pen:${c}" data-act="pen" data-v="${id}" aria-label="${id} pen"></button>`).join('')}
      <button class="btn ghost pad-btn" data-act="pad-clear">Clear</button>
      <button class="btn pad-btn" data-act="cover-save" data-id="${p.id}">Use drawing</button>
    </div>` : ''}
  </section>`;
}
function projectCard(p) {
  const steps = p.steps || [];
  const n = steps.filter((x) => x.done).length, m = steps.length;
  const next = steps.findIndex((x) => !x.done);
  return `<section class="card project ${m && n === m ? 'is-done' : ''}">
    <div class="proj-head"><button class="grow" data-act="item" data-id="${p.id}"><b>${esc(p.text)}</b>${p.note ? `<small>${esc(p.note)}</small>` : ''}</button>
      <span class="proj-count">${n} of ${m}</span></div>
    <div class="bar"><i style="width:${m ? (n / m) * 100 : 0}%"></i></div>
    <ul class="items mini steps">${steps.map((x, k) => `<li class="item ${x.done ? 'is-done' : ''} ${k === next ? 'next' : ''}">
      <button class="check" data-act="step-toggle" data-id="${p.id}" data-i="${k}" aria-label="Done">${x.done ? '✓' : ''}</button>
      <span class="item-body"><span>${esc(x.text)}</span>${k === next ? '<small>Next step</small>' : ''}</span>
      <button class="x" data-act="step-del" data-id="${p.id}" data-i="${k}" aria-label="Remove">✕</button></li>`).join('')}</ul>
    <form class="add-row" data-form="step" data-id="${p.id}"><input name="t" data-k="step-${p.id}" placeholder="Add a step…" autocomplete="off" enterkeyhint="done"><button class="btn">Add</button></form>
  </section>`;
}

function ideaCard(i, k) {
  const steps = i.steps || [], n = steps.filter((x) => x.done).length;
  const prev = STAGES[k - 1], next = STAGES[k + 1];
  return `<div class="idea${i.paper ? ` paper-${esc(i.paper)}` : ''}">
    <button class="idea-body" data-act="item" data-id="${i.id}">${i.tag ? `<small class="kicker">${esc(i.tag)}</small>` : ''}<b>${esc(i.text)}</b>${i.note ? `<small>${esc(i.note.split('\n')[0])}</small>` : ''}
      ${steps.length ? `<span class="idea-prog"><span class="bar"><i style="width:${(n / steps.length) * 100}%"></i></span><small>${n} of ${steps.length}</small></span>` : ''}</button>
    <div class="idea-move">${prev ? `<button data-act="idea-move" data-id="${i.id}" data-v="${prev[0]}" aria-label="Move to ${prev[1]}">${I.left}</button>` : '<span></span>'}
      ${next ? `<button data-act="idea-move" data-id="${i.id}" data-v="${next[0]}" aria-label="Move to ${next[1]}">${next[1]} ${I.right}</button>` : ''}</div>
  </div>`;
}

function ideaBoard() {
  const its = planOf(PL.ideas);
  const shelf = its.filter((i) => stageOf(i) === 'shelf');
  const cur = ui.stage || 'spark';
  return `<div class="board-tabs">${STAGES.slice(0, 4).map(([sv, label]) => `<button class="pill ${cur === sv ? 'dark' : ''}" data-act="board-stage" data-v="${sv}">${label} <small>${its.filter((i) => stageOf(i) === sv).length}</small></button>`).join('')}</div>
  <div class="board">${STAGES.slice(0, 4).map(([sv, label], k) => {
    const col = its.filter((i) => stageOf(i) === sv);
    return `<div class="board-col s-${sv} ${cur === sv ? 'is-on' : ''}">
      <h4>${label} <small>${col.length}</small></h4>
      ${col.map((i) => ideaCard(i, k)).join('') || `<p class="muted small center">Nothing here</p>`}
    </div>`;
  }).join('')}</div>
  ${shelf.length ? `<button class="link small" data-act="show-done" data-id="shelf">${ui.showDone.shelf ? 'Hide' : 'Show'} shelved (${shelf.length})</button>
    ${ui.showDone.shelf ? `<div class="board shelf">${shelf.map((i) => ideaCard(i, 4)).join('')}</div>` : ''}` : ''}
  <form class="add-row" data-form="item" data-list="${PL.ideas}"><input name="t" data-k="add-${PL.ideas}" placeholder="A date or project idea…" autocomplete="off" enterkeyhint="done"><button class="btn">Add</button></form>`;
}

function goalsCard() {
  const its = planOf(PL.goals), n = its.filter((i) => i.done).length;
  return `<section class="card goals">
    <div class="proj-head"><span class="grow"><small class="kicker">For the two of us</small><b>2027 goals</b></span><span class="proj-count">${n} of ${its.length}</span></div>
    ${its.length ? `<div class="bar"><i style="width:${(n / its.length) * 100}%"></i></div>` : ''}
    <ul class="items mini">${its.map((i) => planRow(i)).join('')}</ul>
    <form class="add-row" data-form="item" data-list="${PL.goals}"><input name="t" data-k="add-${PL.goals}" placeholder="Visit a new country, save $1,000…" autocomplete="off" enterkeyhint="done"><button class="btn">Add</button></form>
  </section>`;
}

const PLAN_SECS = [['today', 'Today'], ['projects', 'Projects'], ['ideas', 'Ideas'], ['goals', 'Goals']];
function viewPlan() {
  // Projects are always shown to both of them, whoever owns them.
  const projects = [...itemsOf(PL.projects), ...itemsOf(PL.ideas).filter((i) => stageOf(i) === 'doing' && (i.steps || []).length)];
  const sec = PLAN_SECS.some(([v]) => v === ui.planSec) ? ui.planSec : 'today';
  const count = {
    today: todayTodos().open.length,
    projects: projects.length,
    ideas: planOf(PL.ideas).filter((i) => !['done', 'shelf'].includes(stageOf(i))).length,
    goals: planOf(PL.goals).filter((i) => !i.done).length,
  };
  const body = {
    today: () => `<div class="plan-today">
      <div class="plan-week">${weekCard()}</div>
      <div>${todayCard(0)}${postCard()}</div></div>`,
    projects: () => {
      const open = projects.find((p) => p.id === ui.project);
      if (open) return `<button class="link small proj-back" data-act="proj-open" data-id="">${I.left} All projects</button>
        <div class="plan-cards one">${coverCard(open)}${projectCard(open)}</div>`;
      return `<p class="muted small">Your projects, plus ideas marked Doing that have steps. Tap one to see its steps.</p>
      <div class="proj-tiles">${projects.map(projectTile).join('')}</div>`
      + `<form class="add-row" data-form="item" data-list="${PL.projects}"><input name="t" data-k="add-${PL.projects}" placeholder="New project: trip, move, gift…" autocomplete="off" enterkeyhint="done"><button class="btn">Add</button></form>`;
    },
    ideas: () => ideaBoard(),
    goals: () => goalsCard(),
  }[sec]();
  return `<div class="hub-tiles">${HUB.map((m) => `<button class="hub-tile" data-act="tab" data-v="${m.page.id}">${m.page.icon}<span>${m.page.label}</span></button>`).join('')}</div>
  ${theirsButton()}
  <div class="seg plan-seg" role="tablist">${PLAN_SECS.map(([v, label]) => `<button class="${sec === v ? 'on' : ''}" role="tab" aria-selected="${sec === v}" data-act="plan-sec" data-v="${v}">${label}${count[v] ? ` <small>${count[v]}</small>` : ''}</button>`).join('')}</div>
  <div class="plan-sec" data-k="plan-sec-${sec}">${body}</div>
  <button class="btn ghost wide" data-act="tab" data-v="lists">${st('folder')} All our lists</button>`;
}

// Days
function viewDays() {
  const ms = milestones(4);
  return `
    <h3 class="sec first">This <em>week</em></h3>
    ${weekCard()}
    ${ms.length ? `<h3 class="sec">Mile<em>stones</em></h3>
      <div class="cd-row">${ms.map((m, i) => `<div class="cd t${i % 3}">
        <span class="cd-emoji">${st(m.n % 1000 === 0 ? 'trophy' : m.n % 500 === 0 ? 'party' : 'heart')}</span>
        <b class="cd-num">D+${m.n}</b>
        <span class="cd-title">${m.k ? `in ${m.k} days` : 'Today!'}</span>
        <small>${fmt(m.date, true)}</small></div>`).join('')}</div>` : ''}
    <h3 class="sec">All <em>days</em></h3>
    <div class="ev-grid">${sortedEvents().map(eventCard).join('')}</div>
    <button class="btn wide" data-act="new-event">＋ Add a special day</button>
    <button class="btn ghost wide" data-act="cal-all">${st('calendar')} Add all of these to iPhone Calendar</button>
    <p class="muted small center">First date, monthiversary, family birthdays, concerts…</p>`;
}

// Pet — raise a monkey together, starting from an egg
function hatchTimeline(p, w1, w2) {
  const t = w1 + w2;
  // Days until both of you reach 10 if you each warm it once a day (today counts if you haven't yet).
  const left = (id, w) => Math.max(0, PET_TARGET - w - ((p.lastWarm || {})[id] === dayKey() ? 0 : 1));
  const d = Math.max(left('p1', w1), left('p2', w2));
  const when = new Date(today()); when.setDate(when.getDate() + d);
  const eta = d === 0 ? 'Could hatch today if you both warm it' : `Could hatch ${d === 1 ? 'tomorrow' : `in ${d} days`} · ${fmt(when)}`;
  return `<p class="hatch-eta">${eta}</p><ol class="hatch-steps">${HATCH_STEPS.map((s_, i) => {
    const next = HATCH_STEPS[i + 1];
    const cls = t >= s_.at ? (next && t < next.at ? 'now' : 'done') : '';
    return `<li class="${cls}"><b>${s_.title}</b><span>${s_.note}</span><small>${s_.at ? `${s_.at} warms` : ''}</small></li>`;
  }).join('')}</ol>`;
}
function viewPet() {
  const p = petNow();
  const fx = ui.fx ? `<span class="fx" data-k="fx-${ui.fx.n}">${softIcon(ui.fx.e) || st(ui.fx.e)}</span>` : '';
  if (p.stage !== 'hatched') {
    const w1 = Math.min(p.warm.p1 || 0, PET_TARGET), w2 = Math.min(p.warm.p2 || 0, PET_TARGET);
    const prog = (w1 + w2) / (PET_TARGET * 2);
    return `
      <section class="pet-stage butter">
        <button class="pet-art egg ${prog === 0 ? 'still' : prog >= .5 ? 'shaky' : ''}" data-act="warm-ask" aria-label="Warm the egg">${eggSVG(prog, isDecember())}</button>${fx}
      </section>
      <h2 class="pet-title">${esc(HATCH_STEPS.filter((st_) => w1 + w2 >= st_.at).pop().title)}</h2>
      <p class="muted center">Warm it once a day, after a kiss. It only hatches once <b>both</b> of you have given it love.</p>
      <div class="warm-bars">
        ${['p1', 'p2'].map((id) => { const w = id === 'p1' ? w1 : w2; return `<div class="warm ${id}">
          <span><b>${esc(nameOf(id))}</b><small>${w}/${PET_TARGET}</small></span>
          <div class="bar"><i style="width:${(w / PET_TARGET) * 100}%"></i></div></div>`; }).join('')}
      </div>
      ${hatchTimeline(p, w1, w2)}
      ${warmedToday(p, ui.me) || (p.warm[ui.me] || 0) >= PET_TARGET
        ? `<button class="btn wide big-btn" disabled>${(p.warm[ui.me] || 0) >= PET_TARGET ? `Waiting for ${esc(nameOf(other(ui.me)))}` : 'Come back tomorrow'}</button>`
        : `<button class="btn wide big-btn" data-act="warm-ask">Warm the egg</button>`}`;
  }
  const lv = petLevel(p.xp), mood = petMood(p);
  const nm = p.name || 'Baby';
  const age = Math.max(0, daysBetween(new Date(new Date(p.hatchedAt).setHours(0, 0, 0, 0)), today()));
  const closet = p.closet || [];
  const req = todayRequest(), reqDone = p.reqDone === dayKey();
  const stat = (label, emoji, v, cls) => `<div class="stat ${cls}"><span>${emoji} ${label}</span><div class="bar ${v < 35 ? 'low' : ''}"><i style="width:${v}%"></i></div></div>`;
  const moodLine = mood === 'happy' ? `${esc(nm)} is so happy` : p.hunger < 35 ? `${esc(nm)} is hungry…` : p.happy < 35 ? `${esc(nm)} misses you` : `${esc(nm)} is doing okay`;
  return `
    <section class="pet-stage ${mood === 'sad' ? 'blue' : 'butter'}">
      <button class="pet-art monkey bounce" data-act="pet-act" data-v="cuddle" aria-label="Tap to cuddle, or rub to pet">${monkeySVG(lv.stage, isBedtime() ? 'sleep' : ui.fx ? (ui.fx.r?.mood || 'joy') : faceFor(p, mood), p.outfit, isBedtime() ? '' : ui.fx ? ui.fx.r?.prop || '' : idleProp(p, mood))}</button>${fx}
      <span class="pet-badge">${blob('burg', `<small>Day</small><b>${age + 1}</b>`)}</span>
    </section>
    <h2 class="pet-title"><button data-act="pet-rename">${esc(nm)}</button> <em>· ${lv.label.toLowerCase()}</em></h2>
    <p class="muted center">${isBedtime() ? `${esc(nm)} is sleeping. Shh…` : moodLine}</p>
    <p class="center small muted">Tap to cuddle · rub with your finger to pet</p>
    <section class="request ${reqDone ? 'done' : ''}">
      <span class="req-from">${esc(nm)} asks…</span>
      <b>${esc(req)}</b>
      ${reqDone ? `<small>Done for today! ${esc(nm)} is so proud. New ask tomorrow.</small>` : `<button class="btn" data-act="req-done">We did it</button>`}
    </section>
    <div class="stats">
      ${stat('Full', st('banana'), p.hunger, 'full')}
      ${stat('Happy', st('balloon'), p.happy, 'happy')}
      ${lv.next ? stat(`Grows up at ${lv.next} love`, st('sparkle'), Math.round((p.xp / lv.next) * 100), 'xp') : `<p class="center small"> ${p.xp} love points — fully grown!</p>`}
    </div>
    <div class="pet-actions">${Object.entries(PET_ACTS).map(([k, a]) => `<button class="pet-btn ${k}" data-act="pet-act" data-v="${k}"><span>${softIcon(a.emoji) || st(a.emoji)}</span>${a.label}</button>`).join('')}</div>
    <h3 class="sec">Dress <em>up</em></h3>
    <div class="closet">
      <button class="outfit ${!p.outfit ? 'on' : ''}" data-act="wear" data-v=""><span>${monkeySVG('grown', 'happy', 'none')}</span><small>Nothing</small></button>
      ${OUTFITS.map((o) => closet.includes(o.id)
        ? `<button class="outfit ${p.outfit === o.id ? 'on' : ''}" data-act="wear" data-v="${o.id}"><span>${monkeySVG('kid', 'happy', o.id)}</span><small>${esc(o.name)}</small></button>`
        : `<div class="outfit locked"><span>${st('lock')}</span><small>${esc(o.hint)}</small></div>`).join('')}
    </div>
    ${(p.log || []).length ? `<h3 class="sec">Care <em>diary</em></h3><ul class="log">${p.log.map((l) => `<li><span class="dot ${l.by}"></span>${esc(nameOf(l.by))} ${l.act === 'hatch' ? `hatched ${esc(p.name || 'the egg')}` : `${LOG_VERB[l.act] || PET_ACTS[l.act]?.verb || ''} ${esc(nm)}${l.food ? ` ${FOODS.find((f) => f.id === l.food)?.a || ''}` : ''}`}<small>${ago(l.at)}</small></li>`).join('')}</ul>` : ''}`;
}

// Firsts — a little timeline of your firsts
const FIRST_IDEAS = ['First date', 'First kiss', "First 'I love you'", 'First trip together', 'First photo together', 'First gift', 'First fight', 'First holiday together', 'First time meeting family'];
const firsts = () => entries('firsts').sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999') || (a.createdAt ?? 0) - (b.createdAt ?? 0));
function viewFirsts() {
  const fs = firsts();
  const have = new Set(fs.map((f) => (f.title || '').toLowerCase()));
  const ideas = FIRST_IDEAS.filter((t) => !have.has(t.toLowerCase()));
  return `
    <p class="muted">All your firsts, in order. Tap one to add the date and a note.</p>
    <div class="timeline">${fs.map((f, i) => {
      const d = parse(f.date);
      return `<button class="card first" data-act="first" data-id="${f.id}">
        ${d ? blob(BLOB_TONES[i % 3], `<small>${d.toLocaleDateString(undefined, { month: 'short' })}</small><b>${d.getDate()}</b>`) : blob('empty', `<b>${st(f.emoji || 'star')}</b>`)}
        <span class="grow"><b>${esc(f.title || 'Untitled')}</b><small>${d ? fmt(d, true) : 'Add the date'}${f.note ? ' · ' + esc(f.note) : ''}</small></span>
        <span class="first-st">${st(f.emoji || 'star')}</span></button>`;
    }).join('') || '<p class="empty">No firsts yet. Start with your first date!</p>'}</div>
    <form class="add-row" data-form="first"><input name="t" data-k="first-add" placeholder="Add a first…" autocomplete="off" enterkeyhint="done"><button class="btn">Add</button></form>
    ${ideas.length ? `<p class="lbl">Ideas</p><div class="chips">${ideas.map((t) => `<button class="chip" data-act="first-idea" data-v="${esc(t)}">＋ ${esc(t)}</button>`).join('')}</div>` : ''}`;
}

// This or That — answer for yourself, then see if you match
const TOT = [
  ['Coffee', 'Tea'], ['Beach', 'Mountains'], ['Morning', 'Night'], ['Sweet', 'Salty'], ['Movie night in', 'Dinner out'],
  ['Cats', 'Dogs'], ['Summer', 'Winter'], ['Texting', 'Calling'], ['Pizza', 'Sushi'], ['Big party', 'Small hangout'],
  ['Road trip', 'Flight'], ['Books', 'Movies'], ['Spicy', 'Mild'], ['City', 'Countryside'], ['Plan everything', 'Go with the flow'],
  ['Sunrise', 'Sunset'], ['Hugs', 'Kisses'], ['Rainy day', 'Sunny day'], ['Ice cream', 'Cake'], ['Netflix', 'YouTube'],
  ['Window seat', 'Aisle seat'], ['Breakfast', 'Dinner'], ['Hoodie', 'Jacket'], ['Board games', 'Video games'], ['Pancakes', 'Waffles'],
  ['Cuddle', 'Space'], ['Early bird', 'Night owl'], ['Camping', 'Hotel'], ['Chocolate', 'Vanilla'], ['Love letter', 'Surprise gift'],
  ['Fries', 'Onion rings'], ['Comedy', 'Horror'], ['Bubble tea', 'Smoothie'], ['Theme park', 'Museum'], ['Sleep in', 'Wake up early'],
  ['Sneakers', 'Boots'], ['Cook at home', 'Takeout'], ['Snow', 'Sand'], ['Slow dance', 'Silly dance'], ['Stay up talking', 'Fall asleep early'],
];
// Answers are saved per day. The 40 questions repeat, so each round gets its own keys
// (round 0 keeps the original `q{n}_{who}` keys); otherwise a repeated question would already look answered.
const TOT_START = new Date(2026, 11, 8);
const totDay = () => Math.round((today() - TOT_START) / 864e5);
const totQ = (day) => ((day % TOT.length) + TOT.length) % TOT.length;
const totKey = (day, who) => { const r = Math.floor(day / TOT.length); return `${r > 0 ? `r${r}_` : ''}q${totQ(day)}_${who}`; };
const totAns = (day, who) => D().meta.tot?.[totKey(day, who)];
const totPending = () => ui.me && totAns(totDay(), ui.me) == null;
// Today's question card: on Home and at the top of This or that.
function totCard(onHome) {
  const me = ui.me, them = other(me);
  const day = totDay(), q = totQ(day), mine = totAns(day, me), theirs = totAns(day, them);
  const pick = (d, who) => (totAns(d, who) === 2 ? 'Neither' : TOT[totQ(d)][totAns(d, who)]);
  const today = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const card = mine == null
    ? `<section class="tot" data-k="tot-${day}">
        <small class="kicker">Today's question · ${today}</small>
        <div class="tot-pair">
          <button class="tot-opt a" data-act="tot" data-i="${day}" data-v="0">${esc(TOT[q][0])}</button>
          <span class="tot-or">or</span>
          <button class="tot-opt b" data-act="tot" data-i="${day}" data-v="1">${esc(TOT[q][1])}</button>
        </div>
        <button class="tot-neither" data-act="tot" data-i="${day}" data-v="2">Neither</button>
        ${theirs != null ? `<p class="muted small tot-hint">${esc(nameOf(them))} already answered. Pick to see!</p>` : ''}</section>`
    : `<section class="tot done" data-k="tot-done-${day}">
        <small class="kicker">Today's question · ${today}</small>
        <p class="tot-q">${esc(TOT[q][0])} <em class="fancy">or</em> ${esc(TOT[q][1])}</p>
        ${theirs == null
          ? `<div class="tot-reveal wait">You picked <b>${esc(pick(day, me))}</b>. Waiting for ${esc(nameOf(them))}…</div>`
          : mine === theirs
            ? `<div class="tot-reveal match">${st('hearts')} You both picked <b>${esc(pick(day, me))}</b>!</div>`
            : `<div class="tot-reveal">You: <b>${esc(pick(day, me))}</b> · ${esc(nameOf(them))}: <b>${esc(pick(day, them))}</b></div>`}
        <p class="muted small">New question tomorrow · <button class="link-btn" data-act="tot-fix" data-i="${day}">Change my answer</button></p></section>`;
  return onHome ? card.replace('<small class="kicker">Today\'s question', `<button class="link-btn tot-more" data-act="tab" data-v="tot">All answers ${I.right}</button><small class="kicker">This or that`) : card;
}

function viewTot() {
  const me = ui.me, them = other(me);
  const days = Array.from({ length: Math.max(0, totDay() + 1) }, (_, d) => d);
  const both = days.filter((d) => totAns(d, me) != null && totAns(d, them) != null);
  const matches = both.filter((d) => totAns(d, me) === totAns(d, them)).length;
  const pick = (d, who) => (totAns(d, who) === 2 ? 'Neither' : TOT[totQ(d)][totAns(d, who)]);
  const card = totCard(false);
  return `
    <div class="map-stats">
      <div>${blob('blue', `<b>${both.length ? Math.round((matches / both.length) * 100) : 0}%</b><small>match</small>`)}</div>
      <div>${blob('butter', `<b>${matches}</b><small>same</small>`)}</div>
      <p class="muted small">One question a day. Once you've both answered, you'll see if you match.</p>
    </div>
    ${card}
    ${both.length ? `<h3 class="sec">Your <em>answers</em></h3><p class="muted small">Tap one to change your answer.</p><ul class="items tot-list">${both.slice().reverse().map((d) => `<li class="item ${totAns(d, me) === totAns(d, them) ? 'same' : ''}" data-act="tot-fix" data-i="${d}" role="button">
      <span class="item-body"><span>${esc(TOT[totQ(d)][0])} or ${esc(TOT[totQ(d)][1])}</span><small>${esc(nameOf('p1'))}: ${esc(pick(d, 'p1'))} · ${esc(nameOf('p2'))}: ${esc(pick(d, 'p2'))}</small></span>
      ${totAns(d, me) === totAns(d, them) ? `<span class="tot-heart">${st('heart')}</span>` : ''}</li>`).join('')}</ul>` : ''}`;
}

// Love coupons — write them for each other, redeem once
const COUPON_IDEAS = ['One free back rub', 'Breakfast in bed', 'I pick the movie', 'Dinner is on me', 'One big hug, anytime', 'Win one argument', 'A whole day of yes', 'Date night of your choice'];
function couponCard(c, mine) {
  return `<div class="coupon ${c.redeemed ? 'used' : ''}">
    <span class="c-st">${c.emoji ? st(c.emoji) : softIcon('gift')}</span>
    <span class="grow"><small class="kicker">${mine ? `For ${esc(nameOf(c.to))}` : `From ${esc(nameOf(c.from))}`}</small><b>${esc(c.title)}</b>${c.note ? `<small>${esc(c.note)}</small>` : ''}
      ${c.redeemed ? `<small class="c-used">Used ${fmt(new Date(c.redeemedAt))}</small>` : ''}</span>
    ${!mine && !c.redeemed ? `<button class="btn" data-act="coupon-use" data-id="${c.id}">Use</button>` : ''}
    ${mine && !c.redeemed ? `<button class="x" data-act="coupon-del" data-id="${c.id}" aria-label="Delete">✕</button>` : ''}
  </div>`;
}
function viewCoupons() {
  const me = ui.me, them = other(me);
  const all = entries('coupons').sort(sortBy('createdAt'));
  const forMe = couponsOpen() ? all.filter((c) => c.to === me) : [];
  const fromMe = all.filter((c) => c.from === me);
  return `
    ${couponsOpen() ? '' : `<div class="card butter"><b>${st('shh')} Shh, it's a surprise</b><p class="small">${esc(nameOf(them))} can't see these until Valentine's Day (Feb 14). Make them now and they'll be waiting.</p></div>`}
    ${couponsOpen() ? `<h3 class="sec first">For <em>you</em></h3>${forMe.map((c) => couponCard(c, false)).join('') || `<p class="empty">No coupons from ${esc(nameOf(them))} yet.</p>`}` : ''}
    <h3 class="sec">You're <em>giving</em></h3>
    ${fromMe.map((c) => couponCard(c, true)).join('') || '<p class="empty">Make your first coupon below.</p>'}
    <form class="stack coupon-form" data-form="coupon">
      <input class="field" name="title" data-k="cp-title" placeholder="One free back rub…" autocomplete="off" required maxlength="60">
      <input class="field" name="note" data-k="cp-note" placeholder="Small print (optional)" autocomplete="off" maxlength="80">
      <button class="btn wide">Give this coupon to ${esc(nameOf(them))}</button>
    </form>
    <div class="chips">${COUPON_IDEAS.map((t) => `<button class="chip" data-act="coupon-idea" data-v="${esc(t)}">${esc(t)}</button>`).join('')}</div>`;
}

// Map — where we've been together
let mapState = { box: null, map: null, vb: null, loading: null, justDragged: false, names: { world: [], us: [] } };
// Names for the type-ahead: countries plus US states ("Georgia" the state gets a label so it isn't the country).
function placeOptions() {
  const w = mapState.names.world, u = mapState.names.us;
  return [...w.map((name) => ({ kind: 'world', name, label: name })), ...u.map((name) => ({ kind: 'us', name, label: w.includes(name) ? `${name} (US state)` : name }))];
}
function viewMap() {
  const chips = [...visited('world').map((n) => ['world', n]), ...visited('us').map((n) => ['us', n])];
  return `
    <div class="map-stats">
      <div>${blob('blue', `<b>${visited('world').length}</b><small>countries</small>`)}</div>
      <div>${blob('butter', `<b>${visited('us').length}</b><small>states</small>`)}</div>
      <p class="muted small">Tap a country, or zoom into the US and tap a state, to mark somewhere you've been together</p>
    </div>
    <div class="map-wrap">
      <div class="map-box" id="mapbox" data-k="map-combined" data-static="1"><p class="empty">Loading map…</p></div>
      <div class="map-zoom"><button data-act="map-zoom" data-v="in" aria-label="Zoom in">+</button><button data-act="map-zoom" data-v="out" aria-label="Zoom out">−</button><button data-act="map-zoom" data-v="us" aria-label="Zoom to the US">USA</button><button data-act="map-zoom" data-v="world" aria-label="Whole world">${st('globe')}</button></div>
    </div>
    <form class="add-row" data-form="place">
      <input name="t" list="place-names" data-k="place-combined" placeholder="Type a country or US state…" autocomplete="off" enterkeyhint="done"><button class="btn">Add</button>
    </form>
    <datalist id="place-names">${placeOptions().map((o) => `<option value="${esc(o.label)}">`).join('')}</datalist>
    <div class="chips place-chips">${chips.map(([k, n]) => `<span class="chip ${k === 'world' ? 'blue' : ''}">${esc(n)}<button data-act="place-del" data-kind="${k}" data-v="${esc(n)}" aria-label="Remove">✕</button></span>`).join('') || '<span class="muted small">No places yet — where was your first trip?</span>'}</div>`;
}

// Zoom and drag the map by changing the SVG viewBox.
function setViewBox(vb) {
  const m = mapState.map; if (!m) return;
  let [x, y, w, h] = vb;
  w = Math.min(m.w, Math.max(m.w / 14, w)); h = w * (m.h / m.w);
  x = Math.min(m.w - w, Math.max(0, x)); y = Math.min(m.h - h, Math.max(0, y));
  mapState.vb = [x, y, w, h];
  mapState.box?.querySelector('svg')?.setAttribute('viewBox', mapState.vb.join(' '));
}
function zoomMap(how) {
  const m = mapState.map; if (!m) return;
  const [x, y, w, h] = mapState.vb || [0, 0, m.w, m.h];
  if (how === 'world') return setViewBox([0, 0, m.w, m.h]);
  if (how === 'us') { const [ux, uy, uw, uh] = m.usBox, W = Math.max(uw, uh * (m.w / m.h)) * 1.25; return setViewBox([ux + uw / 2 - W / 2, uy + uh / 2 - W * (m.h / m.w) / 2, W, 0]); }
  const k = how === 'in' ? 0.6 : 1 / 0.6;
  setViewBox([x + w / 2 - (w * k) / 2, y + h / 2 - (h * k) / 2, w * k, 0]);
}
function wireMapDrag(box) {
  let drag = null;
  box.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, vb: [...(mapState.vb || [0, 0, mapState.map.w, mapState.map.h])], moved: false }; });
  box.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 6) return;
    drag.moved = true;
    const svg = box.querySelector('svg'), s = drag.vb[2] / svg.getBoundingClientRect().width;
    setViewBox([drag.vb[0] - dx * s, drag.vb[1] - dy * s, drag.vb[2], 0]);
  });
  const end = () => { if (drag?.moved) { mapState.justDragged = true; setTimeout(() => { mapState.justDragged = false; }, 50); } drag = null; };
  box.addEventListener('pointerup', end); box.addEventListener('pointercancel', end); box.addEventListener('pointerleave', end);
}

async function paintMap() {
  if (ui.tab !== 'map') return;
  const box = $('#mapbox');
  if (!box) return;
  if (mapState.box !== box) {
    if (mapState.loading === box) return;
    mapState.loading = box;
    try {
      const m = await loadMap('combined');
      if (!box.isConnected) return;
      const vb = mapState.vb || [0, 0, m.w, m.h];
      box.innerHTML = `<svg viewBox="${vb.join(' ')}" role="img" aria-label="Map">${m.shapes.map((s) =>
        `<path class="${s.kind}" d="${s.d}" data-act="place" data-kind="${s.kind}" data-v="${esc(s.name)}"><title>${esc(s.name)}</title></path>`).join('')}</svg>`;
      mapState.box = box; mapState.map = m; mapState.vb = vb;
      mapState.names.world = m.shapes.filter((s) => s.kind === 'world').map((s) => s.name).sort();
      mapState.names.us = m.shapes.filter((s) => s.kind === 'us').map((s) => s.name).sort();
      wireMapDrag(box);
      render(); // fills the type-ahead list
    } catch {
      box.innerHTML = '<p class="empty">The map needs internet to load</p>';
    } finally {
      mapState.loading = null;
    }
  }
  const on = { world: new Set(visited('world')), us: new Set(visited('us')) };
  box.querySelectorAll('path').forEach((p) => p.classList.toggle('on', on[p.dataset.kind].has(p.dataset.v)));
}

function togglePlace(kind, name, force) {
  const key = kind === 'world' ? 'countries' : 'states';
  const cur = [...visited(kind)];
  const has = cur.includes(name);
  const want = force ?? !has;
  if (want === has) return;
  const next = want ? [...cur, name].sort() : cur.filter((n) => n !== name);
  store.set('meta', 'places', { [key]: next });
  toast(want ? `${name} added` : `${name} removed`);
}

const REEL_ROW = 62, REEL_COPIES = 8;
// ── date gacha ──────────────────────────────────────────────
const G_CAPS = [[78, 128, '#F4DD7E'], [104, 142, '#C1DBE8'], [134, 138, '#F2A69C'], [160, 124, '#B5CFA8'], [90, 104, '#CDEFEB'],
  [120, 114, '#E8C9A8'], [150, 98, '#F4DD7E'], [64, 102, '#F2A69C'], [176, 100, '#C1DBE8'], [108, 84, '#B5CFA8'], [138, 74, '#F2A69C'],
  [82, 76, '#C1DBE8'], [162, 72, '#E8C9A8'], [120, 56, '#F4DD7E']];
const gCap = (x, y, c, r = 15) => `<g transform="translate(${x} ${y})"><circle r="${r}" fill="#fff"/><path d="M${-r} 0A${r} ${r} 0 0 1 ${r} 0Z" fill="${c}"/><circle r="${r}" fill="none" stroke="#43302E" stroke-opacity=".25" stroke-width="1.5"/><path d="M${-r * .55} ${-r * .45}a${r * .7} ${r * .7} 0 0 1 ${r * .5} ${-r * .35}" stroke="#fff" stroke-width="2.5" stroke-linecap="round" fill="none" opacity=".8"/></g>`;
const gachaSVG = (phase, color) => `<svg class="g-machine ${phase}" viewBox="0 0 240 310" aria-hidden="true">
  <defs><clipPath id="g-glass"><circle cx="120" cy="100" r="84"/></clipPath>
    <radialGradient id="g-dial" cx=".35" cy=".3"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#C9CED3"/></radialGradient></defs>
  <ellipse cx="120" cy="296" rx="92" ry="9" fill="#43302E" opacity=".08"/>
  <g class="g-body">
    <circle cx="120" cy="100" r="86" fill="#fff" fill-opacity=".55" stroke="var(--line)" stroke-width="3"/>
    <g clip-path="url(#g-glass)"><g class="g-caps">${G_CAPS.map(([x, y, c]) => gCap(x, y + 30, c)).join('')}</g></g>
    <path d="M62 52a70 70 0 0 1 40-26" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".9"/>
    <rect x="78" y="180" width="84" height="16" rx="6" fill="var(--latte-2, #E8C9A8)"/>
    <rect x="40" y="192" width="160" height="96" rx="28" fill="#FFF6E2" stroke="var(--line)" stroke-width="3"/>
    <path d="M100 288v-20a20 20 0 0 1 40 0v20Z" fill="#F1E4CB" stroke="var(--line)" stroke-width="3"/>
    <circle class="g-ring" cx="120" cy="232" r="27" fill="none" stroke="var(--solid)" stroke-width="3"/>
    <g class="g-dial"><circle cx="120" cy="232" r="22" fill="url(#g-dial)" stroke="#9AA3AB" stroke-width="2"/><rect x="104" y="228" width="32" height="8" rx="4" fill="#fff" stroke="#9AA3AB" stroke-width="2"/></g>
  </g>
  <g class="g-drop">${gCap(120, 276, color, 13)}</g>
</svg>`;

function gachaHTML(s, top) {
  const q = s.q, steps = ['city', 'area', 'vibe', 'cost', 'far', 'machine'];
  const key = steps[s.step];
  const row = (k, v, label, sub = '') => `<button class="g-row ${String(q[k]) === String(v) ? 'on' : ''}" data-act="g-set" data-g="${k}" data-v="${v}"><b>${label}</b>${sub ? `<small>${sub}</small>` : ''}</button>`;
  const head = (t) => top(t) + `<div class="g-head">${s.step ? `<button class="icon-btn" data-act="g-step" data-v="${s.step - 1}" aria-label="Back">←</button>` : '<span></span>'}<div class="g-prog"><i style="width:${(s.step / 5) * 100}%"></i></div></div>`;
  const vibeName = q.vibe === 'any' ? 'Anything' : (TYPES.find((x) => x[0] === q.vibe) || [, 'Anything'])[1];
  const farName = (FAR[q.car ? 'car' : 'foot'].find((x) => x[0] === q.far) || [, ''])[1];
  if (key === 'city') return head('Which <em>city?</em>') + `<div class="g-rows">${Object.entries(CITIES).map(([c, cc]) => row('city', c, cc.name)).join('')}<button class="g-row" data-act="g-near"><b>Near me</b><small>Use this phone’s location</small></button></div>`;
  if (key === 'area') return head('Where <em>are we?</em>') + `<div class="g-rows">${AREAS.filter((x) => x.city === q.city).map((x) => row('area', x.name, x.name)).join('')}</div>`;
  if (key === 'vibe') return head('Feeling <em>like?</em>') + `<div class="g-rows">${TYPES.map(([v, l, ic]) => row('vibe', v, `${st(ic)} ${l}`)).join('')}${row('vibe', 'any', 'Anything')}</div>`;
  if (key === 'cost') return head('Spend <em>how much?</em>') + `<div class="g-rows">${COSTS.map(([v, l]) => row('cost', v, l, { free: 'Nothing at all', $: 'Under about $30', $$: 'About $30–100', $$$: 'Treat ourselves' }[v])).join('')}${row('cost', 'any', 'Any amount', 'Mostly cheap, now and then fancy')}</div>`;
  if (key === 'far') return head('How <em>far?</em>') + `<div class="seg g-seg"><button class="${q.car ? 'on' : ''}" data-act="g-set" data-g="car" data-v="1">We have the car</button><button class="${q.car ? '' : 'on'}" data-act="g-set" data-g="car" data-v="0">No car</button></div>
    <div class="g-rows">${FAR[q.car ? 'car' : 'foot'].map(([v, l]) => row('far', v, l)).join('')}</div>`;
  // the machine
  const it = s.pickId && D().items[s.pickId];
  const color = G_CAPS[(it?.text?.length || 0) % G_CAPS.length][2];
  const from = areaOf(q.area), to = it && areaOf(it.area), tr = travel(from, to, q.car, !q.car && q.far === '20');
  const open = s.phase === 'open' && it;
  return top('Date <em>gacha</em>') + `
    <button class="g-sum" data-act="g-step" data-v="0">${esc(q.area)} · ${vibeName} · ${q.cost === 'any' ? 'Any $' : costLabel(q.cost)} · ${farName}${s.wx ? ` · ${s.wx.temp}°` : ''}</button>
    <div class="g-stage ${s.phase}">
      ${gachaSVG(s.phase, color)}
      <button class="g-dial-hit" data-act="g-pull" aria-label="Turn the dial" ${s.phase === 'turning' ? 'disabled' : ''}></button>
      ${open ? `<div class="g-dim" data-act="g-away"></div>
      <div class="g-note" data-k="g-note-${s.pickId}-${s.token}">
        <small class="kicker">${esc((TYPES.find((x) => x[0] === it.type) || [, 'Date'])[1])}${it.area ? ` · ${esc(it.area)}` : ''}</small>
        <h3><em>${esc(it.text)}</em></h3>
        ${it.note ? `<p class="small">${esc(it.note)}</p>` : ''}
        <p class="g-facts">${it.cost ? `<span>${costLabel(it.cost)}</span>` : ''}${to && from ? `<span>${tr.min} min ${tr.mode === 'car' ? 'drive' : tr.mode === 'walk' ? 'walk' : 'by ' + tr.mode}</span>` : ''}${s.wx ? `<span>${s.wx.temp}°F${s.wx.rainy && it.type === 'outdoor' ? ', might rain' : ''}</span>` : ''}</p>
        ${s.loosened ? `<p class="muted small">${esc(s.loosened)}</p>` : ''}
        <div class="btn-row">${it.area ? `<a class="btn soft" href="${mapsLink(it)}" target="_blank" rel="noopener">${st('pin')} Map</a>` : ''}<button class="btn soft" data-act="g-plan">${st('calendar')} Plan it</button><button class="btn" data-act="g-went">We went ✓</button></div>
        <div class="g-small"><button data-act="g-pull">Another</button><button data-act="g-hide">Hide 3 weeks</button></div>
      </div>` : ''}
    </div>
    <p class="muted small center">${s.phase === 'idle' ? 'Tap the dial' : s.phase === 'turning' ? '&nbsp;' : 'Tap outside the note to put it away'}</p>
    <p class="muted tiny center">Date Gacha idea from <a href="https://playwithvivian.com" target="_blank" rel="noopener">playwithvivian.com</a></p>`;
}

function reelHTML(cands, pos, anim) {
  const n = cands.length, rows = [];
  for (let c = 0; c < REEL_COPIES; c++) cands.forEach((id, i) => rows.push(`<div class="reel-row${!anim && c * n + i === pos ? ' hit' : ''}">${esc(D().items[id].text)}</div>`));
  const y = REEL_ROW - pos * REEL_ROW;
  return `<div class="reel"><div class="reel-strip" data-k="reel" style="transform:translateY(${y}px);transition:${anim ? 'transform 3.2s cubic-bezier(.12,.72,.18,1)' : 'none'}">${rows.join('')}</div><span class="reel-frame"></span></div>`;
}

// ── bottom sheets ───────────────────────────────────────────
function sheetHTML() {
  const s = ui.sheet;
  const top = (t) => `<div class="sheet-top"><h2 class="sheet-title">${t}</h2><button class="icon-btn" data-act="close" aria-label="Close">✕</button></div>`;
  const emojiRow = (act, id, current) => `<div class="emoji-row">${EMOJIS.map((x) => `<button type="button" class="${x === current ? 'on' : ''}" data-act="${act}" data-id="${id || ''}" data-v="${x}">${st(x)}</button>`).join('')}</div>`;

  switch (s.type) {
    case 'quick': return top('Add <em>something</em>') + `
      <div class="quick">
        ${bookLocked() ? '' : `<button class="q butter" data-act="new-page"><span>${st('book')}</span><b>Book page</b><small>a memory</small></button>`}
        <button class="q blue" data-act="quick-list" data-id="dates"><span>${st('bulb')}</span><b>Date idea</b><small>for later</small></button>
        <button class="q blue" data-act="new-event"><span>${st('calendar')}</span><b>Special day</b><small>with countdown</small></button>
        <button class="q butter" data-act="quick-todo"><span>${st('check')}</span><b>To-do</b><small>for us both</small></button>
        <button class="q burg wide-q" data-act="new-list"><span>${st('folder')}</span><b>New list</b><small>gifts, trips, movies…</small></button>
      </div>`;

    case 'feed': return top(`What should ${esc(petNow().name || 'Mochi')} <em>eat?</em>`) + `
      <div class="food-grid">${FOODS.map((f) => `<button class="food" data-act="feed-food" data-v="${f.id}">${softIcon(f.id)}<b>${f.name}</b><small>${f.note}</small></button>`).join('')}</div>`;
    case 'kiss': return top('Kiss first') + `
      <div class="kiss-big">${kissSVG()}</div>
      <p class="center">Before you warm the egg, go give <b>${esc(nameOf(other(ui.me)))}</b> a kiss.</p>
      <div class="btn-row"><button class="btn ghost" data-act="close">Not yet</button><button class="btn" data-act="warm">I kissed ${esc(nameOf(other(ui.me)))}</button></div>`;

    case 'petName': return top('It hatched!') + `
      <div class="pet-reveal">${monkeySVG('baby', 'happy')}</div>
      <p class="center">Say hi to your baby monkey! What should we call it?</p>
      <form data-form="petname" class="stack">
        <input class="field" name="pname" data-k="pet-name" placeholder="Mochi, Boba, Coco…" autocomplete="off" required maxlength="20">
        <button class="btn wide">Name our baby</button>
      </form>`;

    case 'settings': return top('Settings') + `
      <label class="lbl">Names</label>
      <div class="stack">${['p1', 'p2'].map((id) => `<input class="field" data-bind="pf" data-pid="${id}" data-field="name" data-k="set-${id}" value="${esc(profile(id).name)}">`).join('')}</div>
      <label class="lbl">This phone belongs to</label>
      <div class="seg">${['p1', 'p2'].map((id) => `<button class="${ui.me === id ? 'on' : ''}" data-act="iam" data-v="${id}">${esc(nameOf(id))}</button>`).join('')}</div>
      <label class="lbl">2027 planner hub</label>
      <label class="btn soft wide import-btn">${D().meta.h27?.importedAt ? 'Import again' : 'Import from hub'}<input type="file" accept=".json,application/json" data-import-hub hidden></label>
      <p class="muted small">${D().meta.h27?.importedAt ? `Imported ${new Date(D().meta.h27.importedAt).toLocaleDateString()}. Importing again updates the same entries.` : 'Pick us-import.json from your computer. It is saved to your shared space, not to the app’s code.'}</p>
      ${postingSettings()}
      <label class="lbl">iPhone calendar</label>
      <div class="stack">
        <input class="field" data-bind="meta" data-id="calendar" data-field="relay" data-k="cal-relay" value="${esc(calCfg().relay || '')}" placeholder="Relay address (https://us-calendar….workers.dev)" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false">
        <input class="field" type="password" data-bind="meta" data-id="calendar" data-field="key" data-k="cal-key" value="${esc(calCfg().key || '')}" placeholder="Relay password" autocomplete="off">
      </div>
      <p class="muted small">${!calCfg().relay || !calCfg().key ? 'Shows your iPhone calendar in the week view and Today card.'
        : cal.err ? `Problem: ${esc(cal.err)}` : cal.at ? `${cal.occ.length} events loaded at ${hm(new Date(cal.at))}.` : 'Loading…'}</p>
      ${calCfg().relay && calCfg().key ? `<button class="btn soft wide" data-act="cal-refresh">${cal.busy ? 'Loading…' : 'Refresh calendar'}</button>` : ''}
      <label class="lbl">Sync</label>
      ${store.mode === 'local'
        ? `<div class="card butter"><b>Saved on this phone only</b><p class="small">Turn on Firebase in config.js so you and ${esc(nameOf(other(ui.me)))} share everything.</p></div>
           <button class="btn danger wide" data-act="reset-local">Start over on this phone</button>`
        : `<div class="card blue"><b>Syncing ✓</b><p class="small">Opened with your secret code</p></div><button class="btn danger wide" data-act="signout">Log out on this phone</button><p class="muted small">You'd need the secret code to get back in. Nothing gets deleted.</p>`}`;

    case 'item': {
      const it = D().items[s.id]; if (!it) return null;
      const a = `data-bind="item" data-id="${s.id}"`;
      return top('Edit') + `
        <label class="lbl">What</label><input class="field" ${a} data-field="text" data-k="it-text-${s.id}" value="${esc(it.text)}">
        <label class="lbl">Notes</label><textarea class="field" ${a} data-field="note" data-k="it-note-${s.id}" placeholder="Address, link, price, why…">${esc(it.note)}</textarea>
        ${PLAN_LISTS.includes(it.list) && it.list !== PL.projects ? `<label class="lbl">Who sees it</label>
        <div class="seg">${[[ownerOf(it) === 'both' ? ui.me : ownerOf(it), `Just ${esc(nameOf(ownerOf(it) === 'both' ? ui.me : ownerOf(it)))}`], ['both', 'Both of us']].map(([v, l]) => `<button class="${(ownerOf(it) === 'both') === (v === 'both') ? 'on' : ''}" data-act="set-owner" data-id="${s.id}" data-v="${v}">${l}</button>`).join('')}</div>` : ''}
        ${it.list === 'dates' ? `
        <label class="lbl">Budget</label>
        <div class="chip-row in-sheet">${COSTS.map(([v, l]) => `<button class="pill ${it.cost === v ? 'dark' : ''}" data-act="set-cost" data-id="${s.id}" data-v="${v}">${l}</button>`).join('')}</div>
        <label class="lbl">Vibe</label>
        <div class="chip-row in-sheet">${TYPES.map(([v, l, ic]) => `<button class="pill ${it.type === v ? 'dark' : ''}" data-act="set-type" data-id="${s.id}" data-v="${v}">${st(ic)} ${l}</button>`).join('')}</div>
        <label class="lbl">Where</label>
        <select class="field" ${a} data-field="area" data-k="it-area-${s.id}"><option value="">Anywhere / at home</option>${Object.entries(CITIES).map(([c, cc]) => `<optgroup label="${cc.name}">${AREAS.filter((x) => x.city === c).map((x) => `<option ${it.area === x.name ? 'selected' : ''}>${x.name}</option>`).join('')}</optgroup>`).join('')}</select>
        <label class="lbl">How much did it cost? (counts toward this month's budget)</label>
        <input class="field" ${a} data-field="spent" data-k="it-spent-${s.id}" inputmode="decimal" value="${esc(it.spent)}" placeholder="$ 0">` : ''}
        ${it.list === PL.todo ? `
        <div class="todo-when">
          <label><span class="lbl">Time</span><input type="time" class="field" ${a} data-field="at" data-k="it-at-${s.id}" value="${esc(it.at)}"></label>
          <label><span class="lbl">Deadline</span><input type="date" class="field" ${a} data-field="due" data-k="it-due-${s.id}" value="${esc(it.due)}"></label>
        </div>
        <label class="lbl">Planned for (empty means any day)</label>
        <input type="date" class="field" ${a} data-field="day" data-k="it-day-${s.id}" value="${esc(it.day)}">
        <label class="lbl">Short version, for low-battery days</label>
        <input class="field" ${a} data-field="short" data-k="it-short-${s.id}" value="${esc(it.short)}" placeholder="Gym 1 hour → walk 15 minutes">` : ''}
        ${it.list === PL.ideas ? `
        <label class="lbl">Stage</label>
        <div class="chip-row in-sheet">${STAGES.map(([v, l]) => `<button class="pill ${stageOf(it) === v ? 'dark' : ''}" data-act="idea-stage" data-id="${s.id}" data-v="${v}">${l}</button>`).join('')}</div>
        <label class="lbl">Tag</label><input class="field" ${a} data-field="tag" data-k="it-tag-${s.id}" value="${esc(it.tag)}" placeholder="web, print, app…">` : ''}
        ${it.list === PL.ideas || it.list === PL.projects ? `
        <label class="lbl">Steps</label>
        <ul class="items mini steps">${(it.steps || []).map((x, k) => `<li class="item ${x.done ? 'is-done' : ''}">
          <button class="check" data-act="step-toggle" data-id="${s.id}" data-i="${k}" aria-label="Done">${x.done ? '✓' : ''}</button>
          <span class="item-body"><span>${esc(x.text)}</span></span>
          <button class="x" data-act="step-del" data-id="${s.id}" data-i="${k}" aria-label="Remove">✕</button></li>`).join('')}</ul>
        <form class="add-row" data-form="step" data-id="${s.id}"><input name="t" data-k="sheet-step-${s.id}" placeholder="Add a step…" autocomplete="off" enterkeyhint="done"><button class="btn">Add</button></form>` : ''}
        ${isPlanItem(it) ? '' : `<label class="lbl">In list</label>`}${isPlanItem(it) ? '' : `<select class="field" ${a} data-field="list" data-k="it-list-${s.id}">${lists().map((l) => `<option value="${l.id}" ${l.id === it.list ? 'selected' : ''}>${esc(l.name)}</option>`).join('')}</select>`}
        <p class="muted small">${it.by ? `Added by ${esc(nameOf(it.by))} · ` : ''}${new Date(it.createdAt || Date.now()).toLocaleDateString()}</p>
        <button class="btn danger wide" data-act="item-del" data-id="${s.id}">Delete</button>`;
    }

    case 'pick': {
      const cands = s.cands.filter((id) => D().items[id]);
      if (!cands.length) return null;
      const it = s.id && D().items[s.id];
      const done = it && !s.spinning;
      return top('What should we <em>do?</em>') + `
        ${reelHTML(cands, s.pos ?? cands.length, s.spinning)}
        ${done ? `${it.note ? `<p class="reel-note" data-k="note-${s.id}">${esc(it.note)}</p>` : ''}
          <div class="btn-row"><button class="btn soft" data-act="spin">${st('dice')} Roll again</button><button class="btn" data-act="pick-done">We did it ✓</button></div>`
          : `<button class="btn wide big-btn" data-act="spin" ${s.spinning ? 'disabled' : ''}>${s.spinning ? 'Rolling…' : 'Roll!'}</button>`}`;
    }

    case 'gacha': return gachaHTML(s, top);
    case 'menu': {
      const row = ([id, label, icon]) => (id === 'book' && bookLocked()) || (id === 'coupons' && couponsLocked()) ? ''
        : `<button class="menu-row ${ui.tab === id ? 'on' : ''}" data-act="menu-go" data-v="${id}">${icon}<span>${label}</span>${id === 'tot' && totPending() ? '<i class="dot"></i>' : ''}</button>`;
      return top('All <em>pages</em>') + `<nav class="menu-list">${SIDE.map(row).join('')}</nav>
        <p class="side-group">2027</p><nav class="menu-list">${HUB.map((m) => row([m.page.id, m.page.label, m.page.icon])).join('')}</nav>
        <nav class="menu-list menu-foot"><button class="menu-row" data-act="settings">${I.gear}<span>Settings</span></button></nav>`;
    }
    case 'hub': { const m = HUB.find((x) => x.page.id === s.page); return m?.sheet ? m.sheet(s, hubCtx(), top) : null; }
    case 'post': return postSheet(s.id, top);

    case 'drawings': return top('Our <em>drawings</em>') + `<div class="draw-grid">${drawings().map((d) => `<figure>
        <img src="${d.img}" alt="">
        <figcaption>${esc(nameOf(d.by))} · ${new Date(d.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}${d.by === ui.me ? ` <button class="x" data-act="draw-del" data-id="${d.id}" aria-label="Delete">✕</button>` : ''}</figcaption>
      </figure>`).join('') || '<p class="muted center">No drawings yet</p>'}</div>`;

    case 'visit': {
      const v = D().meta.visit || {};
      return top('Next time we <em>see each other</em>') + `
        <label class="lbl">Date</label>
        <input type="date" class="field" data-bind="meta" data-id="visit" data-field="date" data-k="visit-date" value="${esc(v.date)}">
        <label class="lbl">Where / what (optional)</label>
        <input class="field" data-bind="meta" data-id="visit" data-field="note" data-k="visit-note" value="${esc(v.note)}" placeholder="Airport pickup, your place…">
        ${v.date ? `<button class="btn ghost wide" data-act="cal-visit">${st('calendar')} Add to iPhone Calendar</button>` : ''}
        <button class="btn wide" data-act="close">Done</button>`;
    }

    case 'first': {
      const f = D().firsts[s.id]; if (!f) return null;
      const a = `data-bind="first" data-id="${s.id}"`;
      return top('A <em>first</em>') + `
        <label class="lbl">What</label><input class="field" ${a} data-field="title" data-k="f-t-${s.id}" value="${esc(f.title)}" placeholder="First date">
        <label class="lbl">When</label><input type="date" class="field" ${a} data-field="date" data-k="f-d-${s.id}" value="${esc(f.date)}">
        <label class="lbl">Little note</label><textarea class="field" ${a} data-field="note" data-k="f-n-${s.id}" placeholder="Where it was, what happened…">${esc(f.note)}</textarea>
        <label class="lbl">Sticker</label>${emojiRow('first-emoji', s.id, f.emoji || 'star')}
        <button class="btn wide" data-act="close">Done</button>
        <button class="btn danger wide" data-act="first-del" data-id="${s.id}">Delete</button>`;
    }

    case 'newList': return top('New list') + `
      <p class="lbl">Quick start</p>
      <div class="chips">${[['heart', "Valentine's plan"], ['cheers', 'Anniversary plan'], ['gift', `Gift ideas for ${nameOf(other(ui.me))}`], ['film', 'Movies & shows to watch'], ['bowl', 'Places to eat'], ['plane', 'Trip ideas']]
        .map(([em, n]) => `<button class="chip" data-act="tpl" data-emoji="${em}" data-name="${esc(n)}">${st(em)} ${esc(n)}</button>`).join('')}</div>
      <p class="lbl">Or make your own</p>
      <form data-form="newlist">
        <input class="field" name="lname" data-k="nl-name" placeholder="List name" autocomplete="off" required>
        ${emojiRow('nl-emoji', '', s.emoji)}
        <button class="btn wide">Create list</button>
      </form>`;

    case 'listEdit': {
      const l = D().lists[s.id]; if (!l) return null;
      return top('Edit list') + `
        <label class="lbl">Name</label><input class="field" data-bind="list" data-id="${s.id}" data-field="name" data-k="le-${s.id}" value="${esc(l.name)}">
        <label class="lbl">Emoji</label>${emojiRow('list-emoji', s.id, l.emoji)}
        <button class="btn danger wide" data-act="list-del" data-id="${s.id}">Delete this list</button>`;
    }

    case 'overslept': {
      const h = s.h || 1, plan = oversleptPlan(h * 60), n = plan.length;
      return top('I <em>overslept</em>') + `
        <p class="muted small">How late is the day starting? Timed to-dos move later by that much. Anything that would end up after 11 pm moves to tomorrow, unless its deadline is today or earlier. To-dos without a time stay as they are.</p>
        <div class="day-modes">${[1, 2, 3, 4].map((x) => `<button class="pill ${h === x ? 'dark' : ''}" data-act="overslept-h" data-v="${x}">${x} h late</button>`).join('')}</div>
        ${n ? `<ul class="sched shift">${plan.map((p) => `<li><time>${esc(showHM(p.from))}</time><span>${esc(p.text)}<small>${p.tomorrow ? `Tomorrow at ${esc(showHM(p.from))}` : `Now ${esc(showHM(p.to))}${p.late ? ' · deadline today, kept' : ''}`}</small></span></li>`).join('')}</ul>
          <button class="btn wide" data-act="overslept-go">Reschedule ${n} to-do${n > 1 ? 's' : ''}</button>`
        : `<p class="muted small center">No timed to-dos today. Give a to-do a time from its edit sheet.</p>`}`;
    }

    case 'event': {
      const e = D().events[s.id]; if (!e) return null;
      const a = `data-bind="event" data-id="${s.id}"`;
      const plan = e.plan || [];
      return top(esc(evTitle(e))) + `
        ${e.kind === 'bday' ? '' : `<label class="lbl">Name</label><input class="field" ${a} data-field="title" data-k="ev-t-${s.id}" value="${esc(e.title)}" placeholder="e.g. First date">`}
        <label class="lbl">Date${e.kind === 'bday' ? ' (with birth year)' : e.kind === 'anniv' ? ' (the day it started)' : ''}</label>
        <input type="date" class="field" ${a} data-field="date" data-k="ev-d-${s.id}" value="${esc(e.date)}">
        <label class="switch"><input type="checkbox" ${a} data-field="yearly" data-k="ev-y-${s.id}" ${e.yearly ? 'checked' : ''}> Repeats every year</label>
        ${e.kind === 'bday' ? '' : `<label class="lbl">Emoji</label>${emojiRow('ev-emoji', s.id, e.emoji)}`}
        <label class="lbl">Plan</label>
        <ul class="items mini">${plan.map((p, i) => `<li class="item ${p.done ? 'is-done' : ''}">
          <button class="check" data-act="plan-toggle" data-id="${s.id}" data-i="${i}">${p.done ? '✓' : ''}</button>
          <span class="item-body"><span>${esc(p.text)}</span></span>
          <button class="x" data-act="plan-del" data-id="${s.id}" data-i="${i}" aria-label="Remove">✕</button></li>`).join('')}</ul>
        <form class="add-row" data-form="plan" data-id="${s.id}"><input name="t" data-k="plan-${s.id}" placeholder="Book dinner, buy flowers…" autocomplete="off" enterkeyhint="done"><button class="btn">Add</button></form>
        <label class="lbl">Notes & gift ideas</label>
        <textarea class="field" ${a} data-field="notes" data-k="ev-n-${s.id}" placeholder="Ideas, sizes, where to buy…">${esc(e.notes)}</textarea>
        ${e.date ? `<button class="btn ghost wide" data-act="cal-event" data-id="${s.id}">${st('calendar')} Add to iPhone Calendar</button>` : ''}
        ${e.kind === 'bday' ? '' : `<button class="btn danger wide" data-act="ev-del" data-id="${s.id}">Delete this day</button>`}`;
    }

    case 'page': {
      const p = D().pages[s.id]; if (!p) return null;
      const a = `data-bind="page" data-id="${s.id}"`;
      return top('Book page') + `
        <label class="photo-pick">
          ${p.photo ? `<img src="${p.photo}" alt="">` : `<span>${I.photo}<br>Add a photo</span>`}
          <input type="file" accept="image/*" data-photo="${s.id}" hidden>
        </label>
        ${p.photo ? `<button class="link small" data-act="photo-del" data-id="${s.id}">Remove photo</button>` : ''}
        <label class="lbl">Title</label><input class="field" ${a} data-field="title" data-k="pg-t-${s.id}" value="${esc(p.title)}" placeholder="Our first date">
        <label class="lbl">Date</label><input type="date" class="field" ${a} data-field="date" data-k="pg-d-${s.id}" value="${esc(p.date)}">
        <label class="lbl">The story</label>
        <textarea class="field tall" ${a} data-field="text" data-k="pg-x-${s.id}" placeholder="What happened, what you felt, the little details you never want to forget…">${esc(p.text)}</textarea>
        <button class="btn wide" data-act="close">Done</button>
        <button class="btn danger wide" data-act="page-del" data-id="${s.id}">Tear out this page</button>`;
    }
  }
  return null;
}

// ── rendering (a tiny DOM-morph so typing never loses focus) ─
function morphChildren(from, to) {
  const a = [...from.childNodes], b = [...to.childNodes];
  b.forEach((nb, i) => {
    const na = a[i];
    if (!na) { from.appendChild(nb); return; }
    const sameEl = na.nodeType === nb.nodeType && na.nodeName === nb.nodeName &&
      (na.nodeType !== 1 || (na.getAttribute('data-k') || '') === (nb.getAttribute('data-k') || ''));
    if (!sameEl) { from.replaceChild(nb, na); return; }
    if (na.nodeType !== 1) { if (na.nodeValue !== nb.nodeValue) na.nodeValue = nb.nodeValue; return; }
    morph(na, nb);
  });
  for (let i = b.length; i < a.length; i++) a[i].remove();
}
function morph(from, to) {
  for (const { name } of [...from.attributes]) if (!to.hasAttribute(name)) from.removeAttribute(name);
  for (const { name, value } of [...to.attributes]) if (from.getAttribute(name) !== value) from.setAttribute(name, value);
  if (from.hasAttribute('data-static')) return;
  const focused = document.activeElement === from;
  if (from.tagName === 'TEXTAREA') { if (!focused) from.value = to.value; return; }
  if (from.tagName === 'INPUT') {
    if (from.type === 'file') return;
    if (!focused) { if (from.type === 'checkbox') from.checked = to.checked; else from.value = to.value; }
    return;
  }
  morphChildren(from, to);
  if (from.tagName === 'SELECT' && !focused) from.value = to.value;
}
function patch(target, html) {
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  morphChildren(target, tmp);
}

function render() {
  if (ui.me) localStorage.setItem('us:theme', ui.me);
  document.documentElement.dataset.theme = ui.me || localStorage.getItem('us:theme') || '';
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() || '#FFF9E3');
  document.body.classList.toggle('snowy', isDecember());
  if (isDecember() && !$('#snow')) document.body.insertAdjacentHTML('afterbegin', `<div id="snow" aria-hidden="true">${Array.from({ length: 22 }, (_, i) => `<i style="left:${(i * 37) % 100}%;animation-delay:${-(i * 1.7) % 12}s;animation-duration:${9 + (i % 5) * 2}s"></i>`).join('')}</div>`);
  patch($('#app'), appHTML());
  mountPad();
  { const m = HUB.find((x) => x.page.id === ui.tab); m?.mount?.(hubCtx()); }
  paintMap();
  const dlg = $('#sheet');
  const html = ui.sheet ? sheetHTML() : null;
  if (html == null) {
    if (ui.sheet) ui.sheet = null;
    if (dlg.open) closeDialog(dlg);
    return;
  }
  dlg.classList.remove('closing');
  patch($('#sheet-body'), html);
  if (!dlg.open) dlg.showModal();
}

// ── motion (ideas from open-ui, MIT: github.com/21ar/open-ui) ──
// Sheet: slides down and the backdrop fades before it closes (ref 1316930259, Plasma detail sheet).
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function closeDialog(dlg) {
  if (calm()) { dlg.close(); return; }
  if (dlg.classList.contains('closing')) return;
  dlg.classList.add('closing');
  setTimeout(() => { if (dlg.classList.contains('closing')) { dlg.classList.remove('closing'); if (!ui.sheet) dlg.close(); } }, 190);
}
// Ticking something off: the circle springs and fills (ref 1548189896, Google to-do check).
document.addEventListener('click', (e) => {
  const c = e.target.closest('.check');
  if (!c || calm() || c.dataset.act === 'toggle') return;
  const sel = ['act', 'id', 'i', 'v', 'f'].filter((k) => c.dataset[k] != null).map((k) => `[data-${k}="${CSS.escape(c.dataset[k])}"]`).join('');
  if (!sel) return;
  setTimeout(() => {
    const n = document.querySelector(`.check${sel}`) || c;
    if (!/✓/.test(n.textContent) && n.getAttribute('aria-pressed') !== 'true') return;
    n.classList.remove('just'); void n.offsetWidth; n.classList.add('just');
    n.addEventListener('animationend', () => n.classList.remove('just'), { once: true });
  }, 30);
}, true);

let toastTimer;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
}

// ── actions ─────────────────────────────────────────────────
function closeSheet() {
  const s = ui.sheet;
  if (s?.type === 'event') {
    const e = D().events[s.id];
    if (e && ((!e.kind && !e.date) || e.kind === 'plan') && !e.title) store.remove('events', s.id); // abandoned blank day or plan
  }
  if (s?.type === 'first') {
    const f = D().firsts[s.id];
    if (f && !f.title && !f.date) store.remove('firsts', s.id);
  }
  if (s?.type === 'page') {
    const p = D().pages[s.id];
    if (p && !p.title && !p.text && !p.photo) store.remove('pages', s.id);
    else if (p && ui.tab === 'book') { showPage(s.id); ui.dir = 'next'; }
  }
  setUI({ sheet: null });
}

function pickFrom(lid, avoid) {
  const open = itemsOf(lid).filter((i) => !i.done && (lid !== 'dates' || passFilters(i)));
  if (!open.length) return null;
  const pool = open.length > 1 ? open.filter((i) => i.id !== avoid) : open;
  return pool[Math.floor(Math.random() * pool.length)].id;
}

function createList(name, emoji) {
  const id = uid();
  store.set('lists', id, { name, emoji: emoji || 'star', order: Date.now(), createdAt: Date.now() });
  setUI({ sheet: null, tab: 'lists', list: id });
}

const arrOf = (col, id, field) => (D()[col][id]?.[field] || []).map((x) => (typeof x === 'object' ? { ...x } : x));

function turn(delta) {
  const n = pages().length;
  const next = Math.max(0, Math.min(n, ui.page + delta));
  if (next !== ui.page) setUI({ page: next, dir: delta > 0 ? 'next' : 'prev' });
}

document.addEventListener('click', (e) => {
  if (e.target === $('#sheet')) { closeSheet(); return; } // tap on the dim backdrop
  const t = e.target.closest('[data-act]');
  if (!t || t.disabled) return;
  if (swallowClick && t.closest('.pet-art')) { swallowClick = false; return; }
  const { act, id, v, pid, field } = t.dataset;
  const i = +t.dataset.i;

  switch (act) {
    case 'tab': setUI({ tab: v, list: null }); window.scrollTo(0, 0); break;
    case 'settings': setUI({ sheet: { type: 'settings' } }); break;
    case 'show-theirs': setUI({ showTheirs: !ui.showTheirs }); break;
    case 'proj-open': setUI({ coverDraw: null, project: id || null }); scrollTo(0, 0); break;
    case 'set-owner': store.set('items', id, { owner: v }); break;
    case 'post-open': setUI({ sheet: { type: 'post', id } }); break;
    case 'post-copy': { const x = myPosts().find((p) => p.id === id); if (x?.caption) copyText(x.caption).then((ok) => toast(ok ? 'Caption copied' : "Couldn't copy")); break; }
    case 'cal-refresh': loadCal(true); render(); break;
    case 'menu': setUI({ sheet: { type: 'menu' } }); break;
    case 'menu-go': setUI({ sheet: null, tab: v, list: null }); window.scrollTo(0, 0); break;
    case 'close': closeSheet(); break;
    case 'iam': localStorage.setItem('us:me', v); setUI({ me: v }); break;
    case 'signout': store.lock(); setUI({ sheet: null }); break;

    case 'person': setUI({ person: v }); break;
    case 'chip-del': { const a = arrOf('profiles', pid, field); a.splice(i, 1); store.set('profiles', pid, { [field]: a }); break; }
    case 'kv-del': { const a = arrOf('profiles', pid, field); a.splice(i, 1); store.set('profiles', pid, { [field]: a }); break; }
    case 'kv-add': {
      const a = [...arrOf('profiles', pid, field), { k: '', v: '' }];
      store.set('profiles', pid, { [field]: a });
      $(`[data-k="kv-${pid}-${field}-${a.length - 1}-k"]`)?.focus();
      break;
    }

    case 'open-list': setUI({ tab: 'lists', list: id }); window.scrollTo(0, 0); break;
    case 'back': setUI({ list: null }); break;
    case 'new-list': setUI({ sheet: { type: 'newList', emoji: 'star' } }); break;
    case 'tpl': createList(t.dataset.name, t.dataset.emoji); break;
    case 'nl-emoji': ui.sheet.emoji = v; render(); break;
    case 'list-edit': setUI({ sheet: { type: 'listEdit', id } }); break;
    case 'list-emoji': store.set('lists', id, { emoji: v }); break;
    case 'list-del':
      if (confirm(`Delete "${D().lists[id]?.name}" and everything in it?`)) {
        itemsOf(id).forEach((x) => store.remove('items', x.id));
        store.remove('lists', id);
        setUI({ sheet: null, list: null });
      }
      break;
    case 'toggle': {
      const it = D().items[id];
      const commit = () => store.set('items', id, { done: !it.done, doneAt: it.done ? null : Date.now() });
      // Let the tick land before a done to-do leaves the list.
      if (!it.done && !calm() && t.classList.contains('check')) {
        t.textContent = '✓'; t.closest('.item')?.classList.add('is-done'); t.classList.add('just');
        setTimeout(commit, 420);
      } else commit();
      break;
    }
    case 'item': setUI({ sheet: { type: 'item', id } }); break;
    case 'item-del': if (confirm('Delete this?')) { store.remove('items', id); setUI({ sheet: null }); } break;
    case 'show-done': ui.showDone[id] = !ui.showDone[id]; render(); break;
    case 'pick': {
      const lid = t.dataset.list;
      const open = itemsOf(lid).filter((x) => !x.done && (lid !== 'dates' || passFilters(x)));
      if (!open.length) { toast('Add some ideas to that list first'); break; }
      const cands = open.sort(() => Math.random() - 0.5).slice(0, 8).map((x) => x.id);
      setUI({ sheet: { type: 'pick', list: lid, cands, pos: cands.length, spinning: false, id: null } });
      break;
    }
    case 'spin': {
      const s = ui.sheet, n = s.cands.length, w = Math.floor(Math.random() * n);
      const cur = (s.pos ?? n) % n, token = Date.now();
      // jump (invisibly) to the same word near the bottom of the strip, then roll down to the winner near the top
      setUI({ sheet: { ...s, pos: cur + n * (REEL_COPIES - 1), spinning: false, id: null, token } });
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (ui.sheet?.token !== token) return;
        setUI({ sheet: { ...ui.sheet, pos: w + n, spinning: true } });
        setTimeout(() => { if (ui.sheet?.token === token) setUI({ sheet: { ...ui.sheet, spinning: false, id: s.cands[w] } }); }, 3300);
      }));
      break;
    }
    case 'gacha': {
      if (!itemsOf('dates').some((x) => !x.done)) { toast('Add some date ideas first'); break; }
      const g = gPrefs();
      setUI({ sheet: { type: 'gacha', step: 0, q: { city: g.city || 'syr', area: g.area || '', vibe: g.vibe || 'any', cost: g.cost || 'any', far: g.far || '30', car: g.car ?? true }, phase: 'idle' } });
      if (g.city) weather(g.city).then((w) => { if (ui.sheet?.type === 'gacha') setUI({ sheet: { ...ui.sheet, wx: w } }); });
      break;
    }
    case 'g-set': {
      const s = ui.sheet, k = t.dataset.g;
      let val = v;
      if (k === 'car') val = v === '1';
      const q = { ...s.q, [k]: val };
      if (k === 'city' && val !== s.q.city) q.area = AREAS.find((x) => x.city === val)?.name;
      if (k === 'car') q.far = val ? '30' : '25';
      gSave({ [k]: val, ...(k === 'city' ? { area: q.area } : {}), ...(k === 'car' ? { far: q.far } : {}) });
      const next = k === 'car' ? s.step : s.step + 1;
      setUI({ sheet: { ...s, q, step: next, phase: 'idle' } });
      if (k === 'city') weather(val).then((w) => { if (ui.sheet?.type === 'gacha') setUI({ sheet: { ...ui.sheet, wx: w } }); });
      break;
    }
    case 'g-near': {
      if (!navigator.geolocation) { toast('Location isn’t available here, pick an area'); break; }
      navigator.geolocation.getCurrentPosition((pos) => {
        const me = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        const near = AREAS.map((x) => ({ x, d: (x.lat - me.lat) ** 2 + (x.lng - me.lng) ** 2 })).sort((a, b) => a.d - b.d)[0].x;
        gSave({ city: near.city, area: near.name });
        setUI({ sheet: { ...ui.sheet, q: { ...ui.sheet.q, city: near.city, area: near.name }, step: 2 } });
      }, () => toast('Couldn’t get your location, pick an area'), { timeout: 8000 });
      break;
    }
    case 'g-step': setUI({ sheet: { ...ui.sheet, step: +v, phase: 'idle' } }); break;
    case 'g-pull': {
      const s = ui.sheet;
      if (s.phase === 'turning') break;
      const recent = JSON.parse(localStorage.getItem('us:gacha-recent') || '[]');
      const { item, loosened } = pickIdea(itemsOf('dates'), { ...s.q, recent, rainy: s.wx?.rainy });
      if (!item) { toast('Add some date ideas first'); break; }
      localStorage.setItem('us:gacha-recent', JSON.stringify([item.id, ...recent].slice(0, 5)));
      const token = Date.now(), slow = !matchMedia('(prefers-reduced-motion: reduce)').matches;
      setUI({ sheet: { ...s, phase: 'turning', pickId: item.id, loosened, token } });
      setTimeout(() => { if (ui.sheet?.token === token) setUI({ sheet: { ...ui.sheet, phase: 'open' } }); }, slow ? 2100 : 300);
      break;
    }
    case 'g-away': setUI({ sheet: { ...ui.sheet, phase: 'idle' } }); break;
    case 'g-hide': {
      store.set('items', ui.sheet.pickId, { hiddenUntil: Date.now() + 21 * 864e5 });
      toast('Hidden for 3 weeks');
      setUI({ sheet: { ...ui.sheet, phase: 'idle' } });
      break;
    }
    case 'g-went': {
      const gid = ui.sheet.pickId;
      store.set('items', gid, { done: true, doneAt: Date.now() });
      toast('Yay! How much did it cost?');
      setUI({ sheet: { type: 'item', id: gid } });
      break;
    }
    case 'pick-done': {
      const pid2 = ui.sheet.id;
      store.set('items', pid2, { done: true, doneAt: Date.now() });
      if (D().items[pid2]?.list === 'dates') { toast('Yay! How much did it cost?'); setUI({ sheet: { type: 'item', id: pid2 } }); }
      else { toast('Yay! Marked as done'); setUI({ sheet: null }); }
      break;
    }

    case 'event': setUI({ sheet: { type: 'event', id } }); break;
    case 'new-event': {
      const nid = uid();
      store.set('events', nid, { title: '', emoji: 'heart', date: '', yearly: true, plan: [], notes: '', createdAt: Date.now() });
      setUI({ tab: 'days', sheet: { type: 'event', id: nid } });
      break;
    }
    case 'ev-emoji': store.set('events', id, { emoji: v }); break;
    case 'ev-del': if (confirm('Delete this day?')) { store.remove('events', id); setUI({ sheet: null }); } break;
    case 'plan-toggle': { const p = arrOf('events', id, 'plan'); p[i].done = !p[i].done; store.set('events', id, { plan: p }); break; }
    case 'plan-del': { const p = arrOf('events', id, 'plan'); p.splice(i, 1); store.set('events', id, { plan: p }); break; }

    case 'week': setUI({ week: +v ? (ui.week || 0) + +v : 0 }); break;
    case 'new-plan': {
      const nid = uid();
      store.set('events', nid, { kind: 'plan', title: '', emoji: 'calendar', date: v, yearly: false, plan: [], notes: '', by: ui.me, createdAt: Date.now() });
      setUI({ sheet: { type: 'event', id: nid } });
      break;
    }
    case 'g-plan': {
      const it = D().items[ui.sheet.pickId]; if (!it) break;
      const nid = uid();
      store.set('events', nid, { kind: 'plan', title: it.text, emoji: 'heart', date: '', yearly: false, plan: [], notes: [it.area, it.note].filter(Boolean).join(' · '), item: ui.sheet.pickId, by: ui.me, createdAt: Date.now() });
      toast('Pick a day for it');
      setUI({ sheet: { type: 'event', id: nid } });
      break;
    }
    case 'plan-item-del': store.remove('items', id); toast('Deleted'); break;
    case 'low-battery': {
      const on = !lowOn();
      store.set('meta', 'plan-day', { low: on ? iso(today()) : '' });
      toast(on ? 'Low battery on for today' : 'Low battery off');
      break;
    }
    case 'overslept': setUI({ sheet: { type: 'overslept', h: 1 } }); break;
    case 'overslept-h': setUI({ sheet: { ...ui.sheet, h: +v } }); break;
    case 'overslept-go': {
      const plan = oversleptPlan((ui.sheet.h || 1) * 60);
      ui.undo = { day: iso(today()), prev: plan.map((p) => ({ id: p.id, at: D().items[p.id]?.at || '', day: D().items[p.id]?.day || '' })) };
      plan.forEach((p) => store.set('items', p.id, p.set));
      const moved = plan.filter((p) => p.tomorrow).length;
      toast(moved ? `Rescheduled · ${moved} moved to tomorrow` : 'Rescheduled');
      setUI({ sheet: null });
      break;
    }
    case 'overslept-undo': {
      (ui.undo?.prev || []).forEach((p) => store.set('items', p.id, { at: p.at, day: p.day }));
      toast('Plan restored');
      setUI({ undo: null });
      break;
    }
    case 'todo-clear': planOf(PL.todo).filter((x) => x.done).forEach((x) => store.remove('items', x.id)); break;
    case 'idea-move': store.set('items', id, { stage: v, done: v === 'done', doneAt: v === 'done' ? Date.now() : null }); break;
    case 'board-stage': setUI({ stage: v }); break;
    case 'plan-sec': localStorage.setItem('us:planSec', v); setUI({ planSec: v }); scrollTo(0, 0); break;
    case 'idea-stage': store.set('items', id, { stage: v, done: v === 'done' }); break;
    case 'step-toggle': { const p = arrOf('items', id, 'steps'); p[i].done = !p[i].done; store.set('items', id, { steps: p }); break; }
    case 'step-del': { const p = arrOf('items', id, 'steps'); p.splice(i, 1); store.set('items', id, { steps: p }); break; }
    case 'quick-todo': setUI({ sheet: null, tab: 'plan' }); $(`[data-k="add-${PL.todo}"]`)?.focus(); break;

    case 'pen': setUI({ pen: v }); break;
    case 'pad-clear': if (pad) clearPad(); break;
    case 'pad-send': {
      if (!pad || !padDirty) { toast('Draw something first'); break; }
      store.set('items', uid(), { list: DRAW, img: pad.toDataURL('image/jpeg', 0.82), by: ui.me, to: other(ui.me), seen: false, done: false, text: 'Drawing', createdAt: Date.now() });
      clearPad();
      toast(`Sent to ${nameOf(other(ui.me))}`);
      break;
    }
    case 'cover-draw': setUI({ coverDraw: id || null }); break;
    case 'cover-del': store.set('items', id, { cover: '' }); break;
    case 'cover-save': {
      if (!pad || !padDirty) { toast('Draw something first'); break; }
      shrinkDataURL(pad.toDataURL('image/png'), 320, 0.85).then((cover) => {
        store.set('items', id, { cover }); clearPad(); setUI({ coverDraw: null }); toast('Cover saved');
      });
      break;
    }
    case 'drawings': {
      drawings().filter((d) => d.to === ui.me && !d.seen).forEach((d) => store.set('items', d.id, { seen: true }));
      setUI({ sheet: { type: 'drawings' } });
      break;
    }
    case 'draw-del': if (confirm('Delete this drawing?')) store.remove('items', id); break;
    case 'turn': turn(+v); break;
    case 'quick': setUI({ sheet: { type: 'quick' } }); break;
    case 'quick-list':
      if (!D().lists[id]) { toast('That list was deleted'); break; }
      setUI({ sheet: null, tab: 'lists', list: id });
      $(`[data-k="add-${id}"]`)?.focus();
      break;
    case 'teaser': toast('Shh… it’s a surprise'); break;

    case 'nudge': case 'goodnight': {
      const them = other(ui.me);
      const kind = act === 'goodnight' ? 'night' : 'love';
      store.set('meta', 'nudges', { [ui.me]: { at: Date.now(), s: kind === 'night' ? 'moon' : ['heart', 'hearts', 'kiss', 'flower', 'sparkle'][Math.floor(Math.random() * 5)], kind } });
      if (kind === 'night') localStorage.setItem('us:bed', dayKey());
      toast(kind === 'night' ? `Said goodnight to ${nameOf(them)}. Sleep well!` : `Sent! ${nameOf(them)} will see it on their phone`);
      render();
      break;
    }
    case 'bed-ok': localStorage.setItem('us:bed', dayKey()); render(); break;
    case 'visit': setUI({ sheet: { type: 'visit' } }); break;
    case 'cal-visit': { const v = D().meta.visit || {}; addToCalendar('See each other', [{ title: `See ${nameOf(other(ui.me))}`, date: parse(v.date), note: v.note }]); break; }
    case 'cal-event': addToCalendar(evTitle(D().events[id]), [eventForCal(D().events[id])]); break;
    case 'cal-all': addToCalendar('Our special days', entries('events').filter((e) => e.date).map(eventForCal)); break;

    case 'first': setUI({ sheet: { type: 'first', id } }); break;
    case 'first-idea': {
      const nid = uid();
      store.set('firsts', nid, { title: v, date: '', note: '', emoji: 'star', by: ui.me, createdAt: Date.now() });
      setUI({ sheet: { type: 'first', id: nid } });
      break;
    }
    case 'first-emoji': store.set('firsts', id, { emoji: v }); break;
    case 'first-del': if (confirm('Delete this first?')) { store.remove('firsts', id); setUI({ sheet: null }); } break;

    case 'tot': if (i !== totDay() || totAns(i, ui.me) != null) break; store.set('meta', 'tot', { [totKey(i, ui.me)]: +v }); render(); break;
    case 'tot-fix': { // cycle your own answer: first → second → neither
      if (!ui.me || totAns(i, ui.me) == null) break;
      const nxt = (totAns(i, ui.me) + 1) % 3;
      store.set('meta', 'tot', { [totKey(i, ui.me)]: nxt });
      toast(`Changed to ${nxt === 2 ? 'Neither' : TOT[totQ(i)][nxt]}`);
      break;
    }

    case 'coupon-idea': { const f = $('[data-k="cp-title"]'); if (f) { f.value = v; f.focus(); } break; }
    case 'coupon-use': {
      const c = D().coupons[id];
      if (c && confirm(`Use "${c.title}"? ${nameOf(c.from)} will see that you used it.`)) {
        store.set('coupons', id, { redeemed: true, redeemedAt: Date.now() });
        burst('gift', { mood: 'joy', prop: 'gift' }); toast(`Coupon used! Go collect from ${nameOf(c.from)}`);
      }
      break;
    }
    case 'coupon-del': if (confirm('Delete this coupon?')) store.remove('coupons', id); break;

    case 'wear': store.set('meta', 'pet', { outfit: v }); break;
    case 'req-done': doRequest(); break;

    case 'f-cost': setUI({ fCost: v }); break;
    case 'f-type': setUI({ fType: v }); break;
    case 'set-cost': store.set('items', id, { cost: D().items[id]?.cost === v ? '' : v }); break;
    case 'set-type': store.set('items', id, { type: D().items[id]?.type === v ? '' : v }); break;

    case 'warm-ask': {
      const p = petNow();
      if ((p.warm[ui.me] || 0) >= PET_TARGET) { toast(`Your part is done — now ${nameOf(other(ui.me))} needs to warm it too`); break; }
      if (warmedToday(p, ui.me)) { toast('You already warmed it today. Come back tomorrow'); break; }
      setUI({ sheet: { type: 'kiss' } }); break;
    }
    case 'warm': setUI({ sheet: null }); warmEgg(); break;
    case 'pet-act': if (v === 'feed' && petNow().stage === 'hatched') setUI({ sheet: { type: 'feed' } }); else careFor(v); break;
    case 'feed-food': setUI({ sheet: null }); careFor('feed', v); break;
    case 'pet-rename': setUI({ sheet: { type: 'petName' } }); break;

    case 'map-zoom': zoomMap(v); break;
    case 'place': if (!mapState.justDragged) togglePlace(t.dataset.kind, v); break;
    case 'place-del': togglePlace(t.dataset.kind, v, false); break;

    case 'reset-local':
      if (confirm('Erase everything saved on this phone and start fresh?')) {
        localStorage.removeItem('us-app:data');
        localStorage.removeItem('us:me');
        location.reload();
      }
      break;
    case 'read': setUI({ tab: 'book', page: i, dir: 'next' }); window.scrollTo(0, 0); break;
    case 'new-page': {
      const nid = uid();
      const d = today();
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      store.set('pages', nid, { title: '', text: '', date: iso, photo: '', by: ui.me, createdAt: Date.now() });
      setUI({ tab: 'book', sheet: { type: 'page', id: nid } });
      break;
    }
    case 'page': setUI({ sheet: { type: 'page', id } }); break;
    case 'photo-del': store.set('pages', id, { photo: '' }); break;
    case 'page-del': if (confirm('Tear out this page? This deletes it for both of you.')) { store.remove('pages', id); setUI({ sheet: null, page: Math.max(0, ui.page - 1) }); } break;
    default: { const c = hubCtx(); HUB.some((m) => m.act?.(act, t, c)); }
  }
});

// ── pet care ────────────────────────────────────────────────
let fxCount = 0;
function burst(e, r = null) {
  const n = ++fxCount;
  ui.fx = { e, n, r };
  render();
  setTimeout(() => { if (ui.fx?.n === n) { ui.fx = null; render(); } }, r ? 1900 : 1100);
}
// Sticker-style reactions Mochi makes when you care for it.
const PLAY_REACTS = [{ mood: 'squee' }, { mood: 'smart' }, { mood: 'wink' }, { mood: 'joy', prop: 'confetti' }];
function reactionFor(kind, food) {
  if (food) return { mood: fxCount % 2 ? 'yum' : 'content', prop: food.id };
  if (kind === 'play') return PLAY_REACTS[fxCount % PLAY_REACTS.length];
  if (kind === 'cuddle') return { mood: 'love', prop: 'heart' };
  if (kind === 'pet') return { mood: 'chill', prop: 'heart' };
  return { mood: 'joy' };
}
function warmEgg() {
  const p = petNow();
  if (p.stage === 'hatched') return;
  const warm = { ...p.warm };
  if (warmedToday(p, ui.me)) return;
  const lastWarm = { ...(p.lastWarm || {}), [ui.me]: dayKey() };
  if ((warm[ui.me] || 0) >= PET_TARGET) {
    toast(`Your part is done — now ${nameOf(other(ui.me))} needs to warm it too`);
    return;
  }
  warm[ui.me] = (warm[ui.me] || 0) + 1;
  if (warm.p1 >= PET_TARGET && warm.p2 >= PET_TARGET) {
    const now = Date.now();
    store.set('meta', 'pet', { stage: 'hatched', warm, name: '', hatchedAt: now, updatedAt: now, hunger: 70, happy: 85, xp: 0, log: [{ by: ui.me, act: 'hatch', at: now }] });
    burst('chick');
    setTimeout(() => setUI({ sheet: { type: 'petName' } }), 700);
  } else {
    store.set('meta', 'pet', { stage: 'egg', warm, lastWarm });
    burst(['heart', 'sparkle', 'hearts', 'star'][warm[ui.me] % 4]);
  }
}
function careFor(kind, foodId) {
  const food = kind === 'feed' ? FOODS.find((f) => f.id === foodId) : null;
  const a = food ? { ...PET_ACTS.feed, hunger: food.hunger, happy: food.happy, emoji: food.id } : PET_ACTS[kind];
  const p = petNow();
  if (!a || p.stage !== 'hatched') return;
  const before = petLevel(p.xp).stage;
  const xp = p.xp + a.xp;
  const now = Date.now();
  store.set('meta', 'pet', {
    hunger: clamp(p.hunger + a.hunger), happy: clamp(p.happy + a.happy), xp, updatedAt: now,
    log: [{ by: ui.me, act: kind, at: now, ...(food ? { food: food.id } : {}) }, ...(p.log || [])].slice(0, 8),
  });
  burst(a.emoji, reactionFor(kind, food));
  const after = petLevel(xp);
  if (after.stage !== before) setTimeout(() => toast(`${p.name || 'Your baby'} grew up! Now: ${after.label}`), 600);
}

function doRequest() {
  const p = petNow();
  if (p.stage !== 'hatched' || p.reqDone === dayKey()) return;
  const now = Date.now(), before = petLevel(p.xp).stage, xp = p.xp + 15;
  store.set('meta', 'pet', { reqDone: dayKey(), happy: clamp(p.happy + 20), hunger: p.hunger, xp, updatedAt: now,
    log: [{ by: ui.me, act: 'request', at: now }, ...(p.log || [])].slice(0, 8) });
  burst('sparkle');
  const after = petLevel(xp);
  if (after.stage !== before) setTimeout(() => toast(`${p.name || 'Your baby'} grew up! Now: ${after.label}`), 600);
}

// Stroke the monkey with a finger (or mouse) to pet it.
let stroke = null, lastPetSave = 0, swallowClick = false;
document.addEventListener('pointerdown', (e) => {
  stroke = e.target.closest('.pet-art.monkey') ? { x: e.clientX, y: e.clientY, dist: 0, hearts: 0 } : null;
});
document.addEventListener('pointermove', (e) => {
  if (!stroke) return;
  stroke.dist += Math.hypot(e.clientX - stroke.x, e.clientY - stroke.y);
  stroke.x = e.clientX; stroke.y = e.clientY;
  if (stroke.dist > 120) { stroke.dist = 0; stroke.hearts++; petStroke(); }
});
document.addEventListener('pointerup', () => { if (stroke?.hearts) { swallowClick = true; setTimeout(() => { swallowClick = false; }, 400); } stroke = null; });
document.addEventListener('pointercancel', () => { stroke = null; });
function petStroke() {
  const p = petNow();
  if (p.stage !== 'hatched') return;
  burst(['heart', 'hearts', 'sparkle'][fxCount % 3], reactionFor('pet'));
  const now = Date.now();
  if (now - lastPetSave < 800) return;
  lastPetSave = now;
  const recent = (p.log || [])[0];
  const log = recent?.act === 'pet' && recent.by === ui.me && now - recent.at < 6e5 ? p.log : [{ by: ui.me, act: 'pet', at: now }, ...(p.log || [])].slice(0, 8);
  store.set('meta', 'pet', { happy: clamp(p.happy + 3), hunger: p.hunger, xp: p.xp + 1, updatedAt: now, log });
}

// After a page is saved, jump the book to it.
function showPage(id) {
  const idx = pages().findIndex((p) => p.id === id);
  if (idx >= 0) ui.page = idx + 1;
}

// Inline editing: save as you type (debounced) and on change.
const timers = {};
function save(el) {
  const { bind, pid, field, id } = el.dataset;
  const v = el.type === 'checkbox' ? el.checked : el.value;
  switch (bind) {
    case 'pf':
      if (field === 'name' && !v.trim()) return;
      store.set('profiles', pid, { [field]: v });
      break;
    case 'kv': {
      const a = arrOf('profiles', pid, field);
      if (!a[+el.dataset.i]) return;
      a[+el.dataset.i][el.dataset.part] = v;
      store.set('profiles', pid, { [field]: a });
      break;
    }
    case 'bday': store.set('events', 'bday_' + pid, { kind: 'bday', person: pid, emoji: 'cake', yearly: true, date: v, noYear: false }); break;
    case 'item': store.set('items', id, { [field]: v }); break;
    case 'list': if (v.trim()) store.set('lists', id, { [field]: v }); break;
    case 'event': store.set('events', id, { [field]: v, ...(field === 'date' && D().events[id]?.kind === 'bday' ? { noYear: false } : {}) }); break;
    case 'page': store.set('pages', id, { [field]: v }); if (field === 'date') showPage(id); break;
    case 'meta': store.set('meta', id, { [field]: field === 'budget' ? (parseFloat(v) || 0) : v }); break;
    case 'first': store.set('firsts', id, { [field]: v }); break;
  }
}
document.addEventListener('change', (e) => { if (e.target.dataset.bind) save(e.target); });

// One-time import of the 2027 planner hub: { v, meta: {docId: fields}, items: [{id, ...}], photos: [{id, name, src}] }.
// Ids are fixed, so importing again updates entries instead of duplicating them.
function shrinkDataURL(src, max, quality) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      resolve(c.toDataURL('image/jpeg', quality));
    };
    img.onerror = reject;
    img.src = src;
  });
}
document.addEventListener('change', async (e) => {
  const inp = e.target;
  if (!inp.matches?.('[data-import-hub]') || !inp.files?.[0]) return;
  let data;
  try { data = JSON.parse(await inp.files[0].text()); } catch { toast("That file isn't an import file"); return; }
  inp.value = '';
  if (!data || data.v !== 1 || typeof data.meta !== 'object') { toast("That file isn't an import file"); return; }
  if (!confirm('Import your 2027 planner hub? Everything goes into your shared space, so both of you will see it.')) return;
  toast('Importing…');
  let n = 0;
  try {
    for (const [id, fields] of Object.entries(data.meta)) {
      if (!id.startsWith('h27-')) continue;
      // Progress docs (-st) keep flat fields; page content goes in as one text field.
      await store.set('meta', id, id.endsWith('-st') ? fields : { json: JSON.stringify(fields) });
    }
    for (const it of data.items || []) { if (!it.id) continue; const { id, ...rest } = it; await store.set('items', id, { by: ui.me, ...rest }); }
    for (const p of data.photos || []) {
      try { await store.set('items', p.id, { list: 'h27:photos', name: p.name, img: await shrinkDataURL(p.src, 900, 0.72), createdAt: Date.now() }); n++; } catch { /* skip a broken photo */ }
    }
    await store.set('meta', 'h27', { importedAt: Date.now() });
  } catch (err) { console.error(err); toast(`Import stopped: ${err.message || err}`); return; }
  toast(`Imported${n ? ` with ${n} photos` : ''}`);
});
document.addEventListener('input', (e) => {
  const el = e.target;
  if (!el.dataset.bind || el.type === 'checkbox' || el.type === 'date' || el.tagName === 'SELECT') return;
  clearTimeout(timers[el.dataset.k]);
  timers[el.dataset.k] = setTimeout(() => save(el), 500);
});

// Posting plan from Idea Dump: replaces the stored plan; shown only to whoever imported it.
document.addEventListener('change', async (e) => {
  const inp = e.target;
  if (!inp.matches?.('[data-import-posting]') || !inp.files?.[0]) return;
  let data;
  try { data = JSON.parse(await inp.files[0].text()); } catch { data = null; }
  inp.value = '';
  if (!data || data.type !== 'us-posting-plan' || !Array.isArray(data.posts)) { toast("That isn't a posting plan from Idea Dump"); return; }
  const clean = {
    profile: { perWeek: +data.profile?.perWeek || 0 },
    posts: data.posts.filter((x) => x && x.id).map((x) => ({
      id: String(x.id), title: String(x.title || ''), date: /^\d{4}-\d{2}-\d{2}$/.test(x.date || '') ? x.date : '',
      status: String(x.status || 'idea'), topic: String(x.topic || ''), hook: String(x.hook || ''), style: String(x.style || ''),
      caption: String(x.caption || ''), script: String(x.script || ''), trialHooks: Array.isArray(x.trialHooks) ? x.trialHooks.map(String) : [],
    })),
  };
  try { await store.set('meta', 'posting', { owner: ui.me, json: JSON.stringify(clean), importedAt: Date.now() }); }
  catch (err) { toast(`Import stopped: ${err.message || err}`); return; }
  toast(`Imported ${clean.posts.length} posts`);
});

// Project covers: small photos, since they show at tile size.
document.addEventListener('change', async (e) => {
  const el = e.target;
  if (!el.dataset?.projCover || !el.files?.[0]) return;
  try { store.set('items', el.dataset.projCover, { cover: await shrinkImage(el.files[0], 320, 0.75) }); toast('Cover saved'); }
  catch { toast("Couldn't read that photo"); }
  el.value = '';
});

// Photos: shrink on the phone so they fit the free database plan.
document.addEventListener('change', async (e) => {
  const el = e.target;
  if (!el.dataset.photo || !el.files?.[0]) return;
  toast('Adding photo…');
  try {
    const photo = await shrinkImage(el.files[0], 1000, 0.72);
    store.set('pages', el.dataset.photo, { photo });
    showPage(el.dataset.photo);
  } catch {
    toast("Couldn't read that photo");
  }
  el.value = '';
});
function shrinkImage(file, max, quality) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', quality));
    };
    img.onerror = reject;
    img.src = url;
  });
}

document.addEventListener('submit', async (e) => {
  const f = e.target, kind = f.dataset.form;
  if (!kind) return;
  e.preventDefault();

  if (kind === 'login') {
    const code = f.elements.code.value;
    ui.authErr = ''; ui.unlocking = true; render();
    try {
      const ok = await store.unlock(code);
      if (!ok) ui.authErr = "That's not our code. Try again.";
    } catch (err) {
      ui.authErr = err.code === 'auth/admin-restricted-operation' || err.code === 'auth/operation-not-allowed'
        ? 'Anonymous sign-in is turned off in Firebase.' : err.message;
    }
    ui.unlocking = false; render();
    return;
  }
  if (kind === 'onboard') {
    store.set('profiles', 'p1', { name: f.elements.me.value.trim() });
    store.set('profiles', 'p2', { name: f.elements.them.value.trim() });
    localStorage.setItem('us:me', 'p1');
    setUI({ me: 'p1' });
    return;
  }
  if (kind === 'petname') {
    const name = f.elements.pname.value.trim();
    if (name) { store.set('meta', 'pet', { name }); setUI({ sheet: null, tab: 'pet' }); toast(`Welcome to the family, ${name}!`); }
    return;
  }
  if (kind === 'place') {
    const raw = f.elements.t.value.trim();
    const opts = placeOptions();
    const low = raw.toLowerCase();
    const match = opts.find((o) => o.label.toLowerCase() === low) || opts.find((o) => o.name.toLowerCase() === low);
    if (raw && !opts.length) { toast('The map is still loading'); return; }
    if (raw && !match) { toast(`Couldn't find "${raw}" on the map. Pick one from the list`); return; }
    if (raw) { togglePlace(match.kind, match.name, true); f.elements.t.value = ''; }
    return;
  }
  if (kind === 'coupon') {
    const title = f.elements.title.value.trim();
    if (!title) return;
    store.set('coupons', uid(), { from: ui.me, to: other(ui.me), title, note: f.elements.note.value.trim(), emoji: ['heart', 'kiss', 'gift', 'star', 'flower'][Math.floor(Math.random() * 5)], redeemed: false, createdAt: Date.now() });
    f.reset(); toast(couponsOpen() ? `Coupon sent to ${nameOf(other(ui.me))}` : `Saved! ${nameOf(other(ui.me))} gets it on Valentine's`);
    return;
  }
  if (kind === 'newlist') {
    const name = f.elements.lname.value.trim();
    if (name) createList(name, ui.sheet?.emoji);
    return;
  }

  const input = f.elements.t;
  const v = input.value.trim();
  if (!v) return;
  input.value = '';
  if (kind === 'item') store.set('items', uid(), { list: f.dataset.list, text: v, done: false, by: ui.me, createdAt: Date.now(), ...(PLAN_LISTS.includes(f.dataset.list) ? { owner: ui.me } : {}), ...(f.dataset.list === PL.ideas ? { stage: 'spark', steps: [] } : {}), ...(f.dataset.list === PL.projects ? { steps: [] } : {}) });
  if (kind === 'step') { const id = f.dataset.id; store.set('items', id, { steps: [...arrOf('items', id, 'steps'), { id: uid(), text: v, done: false }] }); }
  if (kind === 'chip') { const { pid, field } = f.dataset; store.set('profiles', pid, { [field]: [...arrOf('profiles', pid, field), v] }); }
  if (kind === 'first') { const nid = uid(); store.set('firsts', nid, { title: v, date: '', note: '', emoji: 'star', by: ui.me, createdAt: Date.now() }); setUI({ sheet: { type: 'first', id: nid } }); }
  if (kind === 'plan') { const id = f.dataset.id; store.set('events', id, { plan: [...arrOf('events', id, 'plan'), { id: uid(), text: v, done: false }] }); }
});

// Swipe left/right to turn book pages.
let touchX = null;
document.addEventListener('touchstart', (e) => { touchX = e.target.closest('[data-swipe]') ? e.touches[0].clientX : null; }, { passive: true });
document.addEventListener('touchend', (e) => {
  if (touchX == null) return;
  const dx = e.changedTouches[0].clientX - touchX;
  touchX = null;
  if (Math.abs(dx) > 50) turn(dx < 0 ? 1 : -1);
}, { passive: true });

// Escape / swipe-down closes the dialog. Skip a late 'close' from a sheet that was already
// replaced by a new one, or it would shut (and maybe delete) the new one.
$('#sheet').addEventListener('close', () => { if (ui.sheet && !$('#sheet').open) closeSheet(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) { render(); loadCal(); } }); // refresh countdowns and calendar
setInterval(() => { if (!document.hidden) loadCal(); }, 15 * 60000);
setInterval(() => { if (!document.hidden && (ui.tab === 'pet' || ui.tab === 'home')) render(); }, 60000);
window.addEventListener('store-error', (e) => toast(e.detail));

// ── boot ────────────────────────────────────────────────────
let seeded = false;
// Little pop-ups when your person does something on their phone.
function notices() {
  if (!ui.me) return;
  const them = other(ui.me);
  const n = (D().meta.nudges || {})[them];
  const seen = +localStorage.getItem('us:seenNudge') || 0;
  if (n && n.at > seen) {
    localStorage.setItem('us:seenNudge', n.at);
    if (seen && Date.now() - n.at < 36e5) toast(n.kind === 'night' ? `${nameOf(them)} said goodnight` : `${nameOf(them)} is thinking of you`);
  }
  const used = entries('coupons').filter((c) => c.from === ui.me && c.redeemed);
  const seenC = JSON.parse(localStorage.getItem('us:seenCoupons') || 'null');
  const fresh = seenC ? used.filter((c) => !seenC.includes(c.id)) : [];
  if (!seenC || fresh.length) localStorage.setItem('us:seenCoupons', JSON.stringify(used.map((c) => c.id)));
  if (fresh.length) toast(`${nameOf(them)} used your coupon: ${fresh[0].title}`);
}
// Adds the Christmas countdown and festive date ideas once (both phones check, the first one writes).
let xmasBusy = false;
// One-time fix (Dec 2026): plan items added before owners existed were Lumi's (p1), but imports made
// from LuLu's phone tagged them 'by: p2'. Side hustle items are for both. The 2027 hub is Lumi's.
function setPlanOwners() {
  if (D().meta.app?.planOwners) return;
  store.set('meta', 'app', { planOwners: true });
  PLAN_LISTS.flatMap(itemsOf).forEach((i) => { if (!i.owner) store.set('items', i.id, { owner: i.id.startsWith('hustle-') ? 'both' : 'p1' }); });
  if (D().meta.h27 && !D().meta.h27.owner) store.set('meta', 'h27', { owner: 'p1' });
}
function ensureChristmas() {
  if (xmasBusy) return;
  xmasBusy = true;
  if (!D().events.christmas) store.set('events', 'christmas', { title: 'Christmas', emoji: 'gift', date: '2026-12-25', yearly: true, plan: [], notes: '' });
  if (D().lists.dates && !D().meta.app?.xmasIdeas) {
    store.set('meta', 'app', { xmasIdeas: true });
    const now = Date.now();
    [['Look at Christmas lights', 'free', 'outdoor'], ['Bake Christmas cookies', '$', 'cozy'], ['Christmas movie night with cocoa', 'free', 'cozy'],
      ['Wrap gifts together', 'free', 'creative'], ['Christmas market date', '$$', 'food']]
      .forEach(([text, cost, type], i) => store.set('items', uid(), { list: 'dates', text, cost, type, done: false, createdAt: now + i }));
  }
  xmasBusy = false;
}
function resetPetOnce() {
  const p = D().meta.pet;
  if (!p || p.reset === PET_RESET) return;
  store.set('meta', 'pet', { reset: PET_RESET, stage: 'egg', warm: { p1: 0, p2: 0 }, lastWarm: {}, name: '', hatchedAt: null,
    xp: 0, hunger: 70, happy: 85, log: [], outfit: '', reqDone: null, updatedAt: Date.now() });
}
function unlockOutfits() {
  const pet = D().meta.pet;
  if (!pet) return;
  const closet = pet.closet || [];
  const fresh = OUTFITS.filter((o) => !closet.includes(o.id) && outfitInSeason(o));
  if (!fresh.length) return;
  store.set('meta', 'pet', { closet: [...closet, ...fresh.map((o) => o.id)], ...(pet.stage === 'hatched' && !pet.outfit ? { outfit: fresh[0].id } : {}) });
  if (pet.stage === 'hatched') setTimeout(() => toast(`New outfit unlocked: ${fresh[0].name}!`), 400);
}
store.on(() => {
  if (store.ready && !store.error && !seeded && !D().meta.app) { seeded = true; seed(); }
  if (store.ready && !store.error) { resetPetOnce(); ensureChristmas(); setPlanOwners(); unlockOutfits(); notices(); loadCal(); }
  render();
});
render();
store.init().catch((err) => { store.fatal = 'Could not connect: ' + err.message; render(); });

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
