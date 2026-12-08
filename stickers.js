// Hand-drawn sticker icons, same look as the egg & monkey art (used instead of emoji).
const INK = '#43302E', BUTTER = '#FFF1B5', GOLD = '#F4DD7E', BLUE = '#C1DBE8', DBLUE = '#97BFD6',
  PINK = '#F2A69C', RED = '#D9695F', CREAM = '#FFF8E0', SAGE = '#B5CFA8', BROWN = '#8B5E45';
const o = `stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`;
const shine = (d) => `<path d="${d}" stroke="#fff" stroke-width="2.5" stroke-linecap="round" fill="none" opacity=".85"/>`;
const HEART = 'M24 41C11 32 6 25 6 18a9 9 0 0 1 18-4 9 9 0 0 1 18 4c0 7-5 14-18 23Z';

const S = {
  heart: `<path d="${HEART}" fill="${PINK}" ${o}/>${shine('M12 17q1-4 5-4')}`,
  hearts: `<path d="M17 36C7 29 4 24 4 19a6.5 6.5 0 0 1 13-3 6.5 6.5 0 0 1 13 3c0 5-4 10-13 17Z" fill="${PINK}" ${o}/><path d="M32 43C24 37 21 33 21 29a5.5 5.5 0 0 1 11-2.5A5.5 5.5 0 0 1 43 29c0 4-3 8-11 14Z" fill="${BLUE}" ${o}/>`,
  kiss: `<path d="M5 24C11 15 17 12 24 17 31 12 37 15 43 24 34 22 14 22 5 24Z" fill="${RED}" ${o}/><path d="M5 24c8 13 30 13 38 0-9 3-29 3-38 0Z" fill="${RED}" ${o}/>${shine('M27 29q5 0 8-2')}`,
  cake: `<rect x="9" y="24" width="30" height="16" rx="4" fill="${BUTTER}" ${o}/><path d="M9 28q4 4 7.5 0t7.5 0 7.5 0 7.5 0v-2a4 4 0 0 0-4-4H13a4 4 0 0 0-4 4Z" fill="${PINK}" ${o}/><rect x="21.5" y="11" width="5" height="11" rx="1.5" fill="${BLUE}" ${o}/><path d="M24 4q4 4 0 7-4-3 0-7Z" fill="${GOLD}" ${o}/>`,
  gift: `<rect x="9" y="21" width="30" height="19" rx="3" fill="${BLUE}" ${o}/><rect x="7" y="15" width="34" height="7" rx="2.5" fill="${BUTTER}" ${o}/><path d="M24 15v25" stroke="${PINK}" stroke-width="5"/><path d="M24 15v25" ${o} fill="none" opacity=".0"/><path d="M24 15c-3-6-11-7-10-2s7 2 10 2Zm0 0c3-6 11-7 10-2s-7 2-10 2Z" fill="${PINK}" ${o}/>`,
  cheers: `<path d="M10 8h12l-1 9a5 5 0 0 1-10 0Z" fill="${GOLD}" ${o} transform="rotate(-12 16 14)"/><path d="M26 8h12l-1 9a5 5 0 0 1-10 0Z" fill="${GOLD}" ${o} transform="rotate(12 32 14)"/><path d="M15 23l-2 14m-4 1h8M33 23l2 14m-4 1h8" ${o} fill="none"/><circle cx="24" cy="6" r="1.6" fill="${INK}"/>`,
  plane: `<path d="M5 23 43 8 31 41l-8-12Z" fill="${BLUE}" ${o}/><path d="M43 8 23 29l-2 9 5-6" fill="${DBLUE}" ${o}/>`,
  bowl: `<path d="M6 24h36a18 15 0 0 1-36 0Z" fill="${BLUE}" ${o}/><path d="M12 24q3-5 6 0t6 0 6 0 6 0" ${o} fill="none"/><path d="M28 18 40 4m-8 15L44 8" ${o} fill="none"/>`,
  film: `<rect x="7" y="19" width="34" height="21" rx="3" fill="${INK}"/><path d="m7 12 32-6 1.3 7-32 6Z" fill="${BUTTER}" ${o}/><path d="m14 11 4 6m5-8 4 6m5-8 4 6" ${o} fill="none"/><circle cx="24" cy="30" r="5" fill="${BUTTER}"/>`,
  flower: `${[0, 72, 144, 216, 288].map((a) => `<circle cx="24" cy="13" r="8" fill="${PINK}" ${o} transform="rotate(${a} 24 24)"/>`).join('')}<circle cx="24" cy="24" r="6" fill="${GOLD}" ${o}/>`,
  house: `<rect x="10" y="21" width="28" height="19" rx="2" fill="${BUTTER}" ${o}/><path d="M6 23 24 7l18 16Z" fill="${PINK}" ${o}/><rect x="20" y="28" width="8" height="12" rx="2" fill="${BLUE}" ${o}/>`,
  star: `<path d="m24 5 5.6 12 13 1.4-9.7 8.8 2.8 12.8L24 33.5 12.3 40l2.8-12.8-9.7-8.8 13-1.4Z" fill="${GOLD}" ${o}/>${shine('M19 19l2-4')}`,
  basket: `<path d="M14 20a10 11 0 0 1 20 0" ${o} fill="none"/><path d="M6 20h36l-4 20H10Z" fill="${GOLD}" ${o}/><path d="M9 27h30M12 34h24" ${o} fill="none" opacity=".5"/><path d="M14 20l4 6 4-6 4 6 4-6 4 6" stroke="${RED}" stroke-width="3" fill="none" stroke-linejoin="round"/>`,
  tree: `<path d="M24 4 37 20h-6l9 12H8l9-12h-6Z" fill="${SAGE}" ${o}/><rect x="21" y="32" width="6" height="9" fill="${BROWN}" ${o}/><circle cx="20" cy="22" r="2" fill="${RED}"/><circle cx="29" cy="27" r="2" fill="${GOLD}"/>`,
  letter: `<rect x="6" y="12" width="36" height="25" rx="3" fill="${BUTTER}" ${o}/><path d="m7 14 17 13 17-13" ${o} fill="none"/><path d="M24 34c-4-3-6-4.5-6-6.5a3 3 0 0 1 6-1 3 3 0 0 1 6 1c0 2-2 3.5-6 6.5Z" fill="${RED}"/>`,
  bulb: `<path d="M24 5a13 13 0 0 1 7 24v4H17v-4A13 13 0 0 1 24 5Z" fill="${GOLD}" ${o}/><rect x="17" y="33" width="14" height="7" rx="2" fill="${BLUE}" ${o}/>${shine('M17 14q2-4 6-4')}`,
  check: `<rect x="7" y="7" width="34" height="34" rx="10" fill="${BLUE}" ${o}/><path d="m15 25 6 6 12-14" stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
  note: `<path d="M10 6h20l8 8v28H10Z" fill="${CREAM}" ${o}/><path d="M30 6v8h8" ${o} fill="none"/><path d="M16 22h16M16 28h16M16 34h10" ${o} fill="none" opacity=".55"/>`,
  calendar: `<rect x="7" y="10" width="34" height="31" rx="5" fill="${BUTTER}" ${o}/><path d="M7 15a5 5 0 0 1 5-5h24a5 5 0 0 1 5 5v5H7Z" fill="${PINK}" ${o}/><path d="M16 6v8M32 6v8" ${o}/><circle cx="17" cy="28" r="2" fill="${INK}"/><circle cx="24" cy="28" r="2" fill="${INK}"/><path d="M31 34c-3-2-4.5-3-4.5-4.5a2.2 2.2 0 0 1 4.5-.8 2.2 2.2 0 0 1 4.5.8c0 1.5-1.5 2.5-4.5 4.5Z" fill="${RED}"/>`,
  book: `<path d="M24 12C18 8 11 8 5 10v28c6-2 13-2 19 2Z" fill="${BUTTER}" ${o}/><path d="M24 12c6-4 13-4 19-2v28c-6-2-13-2-19 2Z" fill="${BLUE}" ${o}/><path d="M24 12v28" ${o}/>`,
  folder: `<path d="M5 12a3 3 0 0 1 3-3h10l4 5h18a3 3 0 0 1 3 3v20a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3Z" fill="${BLUE}" ${o}/><path d="M5 19h38" ${o}/>`,
  lock: `<path d="M15 21v-6a9 9 0 0 1 18 0v6" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/><rect x="9" y="20" width="30" height="21" rx="6" fill="${GOLD}" ${o}/><path d="M24 33c-3-2-4.5-3-4.5-4.5a2.2 2.2 0 0 1 4.5-.8 2.2 2.2 0 0 1 4.5.8c0 1.5-1.5 2.5-4.5 4.5Z" fill="${RED}"/>`,
  dice: `<rect x="7" y="7" width="34" height="34" rx="9" fill="${CREAM}" ${o} transform="rotate(-8 24 24)"/>${[[16, 16], [32, 16], [24, 24], [16, 32], [32, 32]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.8" fill="${INK}" transform="rotate(-8 24 24)"/>`).join('')}`,
  map: `<path d="M5 12l12-4 14 4 12-4v28l-12 4-14-4-12 4Z" fill="${BUTTER}" ${o}/><path d="M17 8v28M31 12v28" ${o} opacity=".4"/><path d="M24 31s-7-7-7-12a7 7 0 0 1 14 0c0 5-7 12-7 12Z" fill="${RED}" ${o}/><circle cx="24" cy="19" r="2.5" fill="#fff"/>`,
  globe: `<circle cx="24" cy="24" r="18" fill="${BLUE}" ${o}/><path d="M13 14c5 0 6 5 3 7s1 7 5 6 2 7-1 9M31 9c-2 4 1 6 4 6s4 5 1 8 2 7 4 6" fill="none" stroke="${INK}" stroke-width="2" opacity=".35"/><path d="M10 18q4 2 6 0t5 3-2 6 3 5" fill="${SAGE}" opacity=".9"/><path d="M28 12q5 1 4 5t5 7-3 8" fill="${SAGE}" opacity=".9"/>`,
  pin: `<path d="M24 43S11 30 11 19a13 13 0 0 1 26 0c0 11-13 24-13 24Z" fill="${RED}" ${o}/><circle cx="24" cy="19" r="5" fill="#fff" ${o}/>`,
  banana: `<path d="M8 14c2 14 14 24 30 20 3-1 4-4 2-5-12 3-22-4-26-16Z" fill="${GOLD}" ${o}/><path d="M8 14l-2-4 4-1 4 4" fill="${BROWN}" ${o}/>`,
  ball: `<circle cx="24" cy="24" r="17" fill="#E4EE8F" ${o}/><path d="M11 13c7 5 7 17 0 22M37 13c-7 5-7 17 0 22" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  hug: `<circle cx="17" cy="20" r="9" fill="${FACE()}" ${o}/><circle cx="31" cy="20" r="9" fill="${FACE()}" ${o}/><path d="M6 42c0-8 5-12 11-12s11 4 11 12M20 42c0-8 5-12 11-12s11 4 11 12" fill="${BLUE}" ${o}/><path d="M24 14c-1.6-1-2.5-1.6-2.5-2.4a1.2 1.2 0 0 1 2.5-.5 1.2 1.2 0 0 1 2.5.5c0 .8-.9 1.4-2.5 2.4Z" fill="${RED}"/>`,
  balloon: `<ellipse cx="24" cy="18" rx="12" ry="14" fill="${PINK}" ${o}/><path d="m21 32 3 3 3-3Z" fill="${PINK}" ${o}/><path d="M24 35q-4 4 0 7t0 4" ${o} fill="none"/>${shine('M17 13q2-4 5-4')}`,
  sparkle: `<path d="M20 6q2 12 14 14-12 2-14 14-2-12-14-14 12-2 14-14Z" fill="${GOLD}" ${o}/><path d="M36 28q1 5 6 6-5 1-6 6-1-5-6-6 5-1 6-6Z" fill="${BLUE}" ${o}/>`,
  party: `<path d="M8 41 17 15l16 16Z" fill="${GOLD}" ${o}/><path d="m12 30 5 5m-2-12 9 9" stroke="${RED}" stroke-width="3" stroke-linecap="round"/><circle cx="31" cy="11" r="2.5" fill="${PINK}"/><circle cx="39" cy="20" r="2.5" fill="${BLUE}"/><path d="M24 6q2 4 0 7M36 28q4 0 6 2M40 8l-3 4" ${o} fill="none"/>`,
  trophy: `<path d="M14 6h20v10a10 10 0 0 1-20 0Z" fill="${GOLD}" ${o}/><path d="M14 9H8q0 9 7 9M34 9h6q0 9-7 9" ${o} fill="none"/><path d="M21 26h6l1 8h-8Z" fill="${GOLD}" ${o}/><rect x="14" y="34" width="20" height="7" rx="2" fill="${BROWN}" ${o}/>`,
  chick: `<circle cx="24" cy="21" r="12" fill="${GOLD}" ${o}/><circle cx="20" cy="19" r="1.8" fill="${INK}"/><circle cx="28" cy="19" r="1.8" fill="${INK}"/><path d="m22 23 2 3 2-3Z" fill="#F2A23C" ${o}/><path d="M8 28l5 5 5-5 6 5 6-5 5 5 5-5v6a16 9 0 0 1-32 0Z" fill="${CREAM}" ${o}/>`,
  moon: `<path d="M30 6a18 18 0 1 0 12 26A15 15 0 0 1 30 6Z" fill="${GOLD}" ${o}/>`,
  warn: `<path d="M24 6 43 39H5Z" fill="${GOLD}" ${o}/><path d="M24 18v10" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><circle cx="24" cy="33.5" r="2.2" fill="${INK}"/>`,
  no: `<circle cx="24" cy="24" r="17" fill="${PINK}" ${o}/><path d="m17 17 14 14M31 17 17 31" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`,
  couch: `<path d="M10 22V15a5 5 0 0 1 5-5h18a5 5 0 0 1 5 5v7" fill="${DBLUE}" ${o}/><rect x="4" y="20" width="8" height="15" rx="4" fill="${BLUE}" ${o}/><rect x="36" y="20" width="8" height="15" rx="4" fill="${BLUE}" ${o}/><rect x="11" y="25" width="26" height="10" rx="3" fill="${BLUE}" ${o}/><path d="M9 35v5M39 35v5" ${o}/>`,
  leaf: `<path d="M8 40C8 18 22 8 42 7c0 21-12 33-34 33Z" fill="${SAGE}" ${o}/><path d="M8 40 30 18" ${o} fill="none"/>`,
  mountain: `<circle cx="35" cy="12" r="5" fill="${GOLD}" ${o}/><path d="M3 40 18 14l9 14 5-7 13 19Z" fill="${BLUE}" ${o}/><path d="m14 21 4-7 4 6-4 2Z" fill="#fff" ${o}/>`,
  palette: `<path d="M24 6C13 6 5 14 5 24s8 18 17 18c4 0 4-3 2-5s-1-6 3-6h6c5 0 10-3 10-9C43 13 34 6 24 6Z" fill="${BUTTER}" ${o}/><circle cx="15" cy="21" r="3" fill="${RED}"/><circle cx="22" cy="13" r="3" fill="${GOLD}"/><circle cx="32" cy="14" r="3" fill="${DBLUE}"/><circle cx="35" cy="23" r="3" fill="${SAGE}"/>`,
  money: `<rect x="5" y="13" width="38" height="22" rx="4" fill="${SAGE}" ${o}/><circle cx="24" cy="24" r="6" fill="${CREAM}" ${o}/><circle cx="11" cy="24" r="1.8" fill="${INK}"/><circle cx="37" cy="24" r="1.8" fill="${INK}"/>`,
  clipboard: `<rect x="9" y="9" width="30" height="33" rx="4" fill="${CREAM}" ${o}/><rect x="17" y="5" width="14" height="8" rx="3" fill="${BLUE}" ${o}/><path d="m15 23 3 3 5-6M15 33l3 3 5-6M27 24h7M27 34h7" ${o} fill="none"/>`,
  shh: `<circle cx="24" cy="24" r="18" fill="${GOLD}" ${o}/><path d="M15 20q3-3 6 0M27 20q3-3 6 0" ${o} fill="none"/><rect x="21.5" y="24" width="5" height="16" rx="2.5" fill="${FACE()}" ${o}/><circle cx="14" cy="27" r="3" fill="${PINK}" opacity=".7"/><circle cx="34" cy="27" r="3" fill="${PINK}" opacity=".7"/>`,
  eyes: `<ellipse cx="16" cy="24" rx="9" ry="12" fill="#fff" ${o}/><ellipse cx="32" cy="24" rx="9" ry="12" fill="#fff" ${o}/><circle cx="19" cy="22" r="4.5" fill="${INK}"/><circle cx="35" cy="22" r="4.5" fill="${INK}"/>`,
};
function FACE() { return '#F6DFC6'; }

// Old emoji saved in your data map onto a sticker
const FROM_EMOJI = {
  '💝': 'heart', '💗': 'heart', '💛': 'heart', '❤️': 'heart', '🎂': 'cake', '🥂': 'cheers', '🎁': 'gift', '✈️': 'plane', '🍜': 'bowl',
  '🎬': 'film', '🌸': 'flower', '🏠': 'house', '⭐': 'star', '🧺': 'basket', '🎄': 'tree', '💌': 'letter', '💡': 'bulb', '✅': 'check',
  '✨': 'sparkle', '📝': 'note', '📅': 'calendar', '📖': 'book', '🗂️': 'folder',
};
export const STICKER_PICKS = ['heart', 'cake', 'cheers', 'gift', 'plane', 'bowl', 'film', 'flower', 'house', 'star', 'basket', 'tree', 'letter', 'balloon', 'map', 'sparkle'];

export function st(name, cls = '') {
  const k = S[name] ? name : FROM_EMOJI[name] || 'heart';
  return `<svg class="st ${cls}" viewBox="0 0 48 48" aria-hidden="true">${S[k]}</svg>`;
}
