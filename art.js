// Hand-drawn SVG art for your pet: the egg and the monkey at each age.
const FUR = '#8B5E45', FUR_DARK = '#5E3B2C', FACE = '#F6DFC6', BLUSH = '#F2A69C', INK = '#43302E';
const BUTTER = '#FFF1B5', BUTTER_2 = '#F4DD7E', BLUE = '#C1DBE8';

// progress: 0..1 (how close to hatching)
// The egg changes as you warm it: cracks at 25% and 50%, and from 75% Mochi peeks out through a hole.
export function eggSVG(progress = 0, santa = false) {
  const crack1 = progress >= 0.25 ? 1 : 0;
  const crack2 = progress >= 0.5 ? 1 : 0;
  const peek = progress >= 0.75;
  return `<svg class="egg-svg" viewBox="0 0 200 230" aria-label="Egg">
    <ellipse cx="100" cy="214" rx="62" ry="10" fill="rgba(67,48,46,.12)"/>
    <path d="M100 18 C152 18 178 112 178 148 C178 194 142 212 100 212 C58 212 22 194 22 148 C22 112 48 18 100 18Z" fill="#FFF8E0" stroke="${BUTTER_2}" stroke-width="5"/>
    <circle cx="70" cy="80" r="13" fill="${BLUE}"/>
    <circle cx="132" cy="64" r="9" fill="${BLUE}"/>
    <circle cx="138" cy="150" r="16" fill="${BLUE}"/>
    <circle cx="58" cy="160" r="9" fill="${BLUE}"/>
    <path d="M118 30 Q136 34 146 52" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".8"/>
    ${peek ? `<path d="M62 104 L74 92 L84 104 L96 88 L108 102 L120 90 L132 104 L140 98 C140 122 124 132 100 132 C76 132 62 122 62 104Z" fill="#C98E5E" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M70 106 C82 98 118 98 132 106 C132 122 118 128 100 128 C82 128 70 122 70 106Z" fill="#F4D9B4"/>
      <circle cx="86" cy="112" r="4.5" fill="${INK}"/><circle cx="114" cy="112" r="4.5" fill="${INK}"/>` : ''}
    <path d="M52 140 L68 128 L80 142 L96 124 L110 140 L126 126 L140 140" stroke="${INK}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity="${crack1}"/>
    <path d="M${peek ? '140 96 L150 84 L146 74' : '84 60 L94 72 L88 82 L100 92'}" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity="${crack2}"/>
    ${santa ? `<g transform="rotate(-12 100 30)"><path d="M62 40 C70 6 118 -4 140 14 C150 22 154 34 156 44 Z" fill="#D9574F"/><path d="M140 14 C156 18 166 30 168 44" stroke="#D9574F" stroke-width="10" stroke-linecap="round" fill="none"/>
      <circle cx="170" cy="48" r="10" fill="#FFFDF7"/><rect x="54" y="34" width="108" height="18" rx="9" fill="#FFFDF7"/></g>` : ''}
  </svg>`;
}

// stage: 'baby' | 'kid' | 'grown', mood: 'happy' | 'okay' | 'sad'
// Holiday outfits, drawn in the head's coordinates (head centre 100,100, radius 60).
const RED = '#D9695F', PINK = '#F2A69C', GOLD = '#F4DD7E', CREAM = '#FFF8E0';
// Outfits, drawn soft and shaded to match the plush picture. Head coordinates: head circle centre 100,102, radius 58.
const ARC = (r, deg) => { const t = deg * Math.PI / 180; return [100 - r * Math.sin(t), 102 - r * Math.cos(t), 100 + r * Math.sin(t)]; };
const band = (r, deg, w, paint, shadow = true) => { const [x0, y, x1] = ARC(r, deg);
  return `${shadow ? `<path d="M${x0} ${y + 3}A${r} ${r} 0 0 1 ${x1} ${y + 3}" stroke="rgba(90,45,30,.22)" stroke-width="${w}" stroke-linecap="round" fill="none"/>` : ''}<path d="M${x0} ${y}A${r} ${r} 0 0 1 ${x1} ${y}" stroke="${paint}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`; };
const ball = (x, y, r, id, c0, c1) => `<radialGradient id="${id}" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="${c0}"/><stop offset="1" stop-color="${c1}"/></radialGradient><circle cx="${x}" cy="${y + 2}" r="${r}" fill="rgba(90,45,30,.18)"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id})"/>`;
const softHeart = (x, y, s, id) => `<g transform="translate(${x} ${y}) scale(${s})"><radialGradient id="${id}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FFB8AE"/><stop offset="1" stop-color="#E06A62"/></radialGradient><path d="M0 9C-10 2-14-3-14-7.5a7 7 0 0 1 14-2.5 7 7 0 0 1 14 2.5C14-3 10 2 0 9Z" fill="url(#${id})"/></g>`;
const flower = (x, y, c0, c1, id) => `<radialGradient id="${id}" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="${c0}"/><stop offset="1" stop-color="${c1}"/></radialGradient>${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="${x}" cy="${y - 6}" rx="5" ry="6.5" fill="url(#${id})" transform="rotate(${a} ${x} ${y})"/>`).join('')}<circle cx="${x}" cy="${y}" r="3.6" fill="#FFE9A8"/>`;
const OUTFIT_ART = {
  santa: `<linearGradient id="o-santa" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#EE7D70"/><stop offset="1" stop-color="#B9473F"/></linearGradient>
    <linearGradient id="o-fluff" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#E6DED6"/></linearGradient>
    <path d="M52 74C50 34 84 14 116 15c26 1 46 16 54 38-9-6-21-6-28-1 7 7 11 14 11 22Z" fill="url(#o-santa)"/>
    <path d="M60 66C62 38 84 24 106 22" stroke="rgba(255,255,255,.28)" stroke-width="6" stroke-linecap="round" fill="none"/>
    ${band(60, 62, 15, 'url(#o-fluff)')}${ball(171, 56, 10, 'o-pom', '#FFFFFF', '#DDD4CB')}`,
  party: `<linearGradient id="o-party" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFE38A"/><stop offset="1" stop-color="#E7B94B"/></linearGradient>
    <g transform="rotate(-14 100 46)"><path d="M78 52 100 2l22 50q-22 7-44 0Z" fill="url(#o-party)"/>
    <path d="M85 36q15 4 30 0M91 22q9 3 18 0" stroke="#F2A69C" stroke-width="5" stroke-linecap="round" fill="none"/>${ball(100, 4, 7, 'o-ppom', '#FFC9C1', '#E9837A')}</g>`,
  heart: `${band(60, 64, 6, '#E9837A', false)}<path d="M80 50q-5-12-3-24M120 50q5-12 3-24" stroke="#C9766C" stroke-width="2.5" fill="none" stroke-linecap="round"/>${softHeart(77, 22, 1, 'o-h1')}${softHeart(123, 22, 1, 'o-h2')}`,
  witch: `<linearGradient id="o-witch" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6E5A78"/><stop offset="1" stop-color="#3E3046"/></linearGradient>
    <ellipse cx="100" cy="58" rx="66" ry="12" fill="rgba(90,45,30,.2)"/><ellipse cx="100" cy="55" rx="66" ry="12" fill="url(#o-witch)"/>
    <path d="M70 54 96 8q10-8 16 4l18 42q-30 7-60 0Z" fill="url(#o-witch)"/><path d="M73 47q27 6 54 0" stroke="#F4D06F" stroke-width="7" fill="none"/>`,
  flowers: [-50, -25, 0, 25, 50].map((deg, i) => { const t = deg * Math.PI / 180, x = 100 + 60 * Math.sin(t), y = 102 - 60 * Math.cos(t);
    const [c0, c1] = [['#FFD1CA', '#EE9389'], ['#FFF0B3', '#EFC75A'], ['#DCEBF3', '#9DC4DA'], ['#FFF0B3', '#EFC75A'], ['#FFD1CA', '#EE9389']][i];
    return flower(x, y, c0, c1, `o-fl${i}`); }).join(''),
  crown: `<linearGradient id="o-crown" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE7A0"/><stop offset="1" stop-color="#E0A93E"/></linearGradient>
    <path d="M70 52V26l15 13 15-20 15 20 15-13v26q-30 6-60 0Z" fill="url(#o-crown)"/>
    <circle cx="100" cy="40" r="4.5" fill="#E9837A"/><circle cx="81" cy="45" r="3" fill="#9DC4DA"/><circle cx="119" cy="45" r="3" fill="#9DC4DA"/>`,
};

// Doodle-sticker monkey: chunky brown outlines, peanut face, dot eyes, little "ω" mouth.
const D_INK = '#5A3626', D_FUR = '#A9714B', D_FUR2 = '#8E5B3A', D_FACE = '#F5E1C4', D_PINK = '#F2A69C';
const FURG = `<defs>
  <radialGradient id="mkf" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#C99668"/><stop offset=".65" stop-color="#A9744C"/><stop offset="1" stop-color="#8A5A3B"/></radialGradient>
  <radialGradient id="mkc" cx=".45" cy=".35" r=".75"><stop offset="0" stop-color="#FCEBD5"/><stop offset="1" stop-color="#EBC9A3"/></radialGradient>
  <radialGradient id="mkb" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#F49A90" stop-opacity=".85"/><stop offset="1" stop-color="#F49A90" stop-opacity="0"/></radialGradient>
</defs>`;
const EDGE = '#7A4B32', LIMB = '#A06A45';
const FURF = 'url(#mkf)';
const ol = (w = 5) => `stroke="${D_INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
// limb drawn as a fat outlined stroke
const limb = (d, w = 15) => `<path d="${d}" stroke="${EDGE}" stroke-width="${w + 3}" stroke-linecap="round" fill="none"/><path d="${d}" stroke="${LIMB}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;

// The head, in its own coordinates: centre 100,100, about 58 wide each side, top of the tuft near y 30.
const soft = (w = 2) => `stroke="${EDGE}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const eye = (x, y, r = 10) => `<ellipse cx="${x}" cy="${y}" rx="${r * .92}" ry="${r}" fill="#2B1B16"/><circle cx="${x + r * .35}" cy="${y - r * .4}" r="${r * .36}" fill="#fff"/><circle cx="${x - r * .35}" cy="${y + r * .35}" r="${r * .16}" fill="#fff" opacity=".9"/>`;
const arc = (x, y) => `<path d="M${x - 9} ${y + 2}q9-11 18 0" stroke="#2B1B16" stroke-width="4.5" stroke-linecap="round" fill="none"/>`;
export function monkeyHead(mood = 'happy', extra = '') {
  const eyes = {
    happy: eye(79, 102, 12) + eye(121, 102, 12),
    okay: eye(79, 102, 11) + eye(121, 102, 11),
    sad: eye(79, 104, 10.5) + eye(121, 104, 10.5) + `<path d="M68 88l14 4M132 88l-14 4" stroke="#2B1B16" stroke-width="3.5" stroke-linecap="round"/><path d="M128 114q-4 8 0 11 4-3 0-11Z" fill="#C1DBE8" stroke="#8FB8CF" stroke-width="1.5"/>`,
    sleep: `<path d="M71 100q9 8 18 0M111 100q9 8 18 0" stroke="#2B1B16" stroke-width="4.5" stroke-linecap="round" fill="none"/>`,
    joy: arc(80, 100) + arc(120, 100),
    look: eye(75, 102, 12) + eye(113, 102, 12),
  }[mood] || '';
  const mouth = {
    happy: `<path d="M88 124q12 13 24 0" stroke="#2B1B16" stroke-width="3.5" stroke-linecap="round" fill="none"/>`,
    joy: `<path d="M88 123q12 13 24 0" stroke="#2B1B16" stroke-width="3.5" stroke-linecap="round" fill="none"/>`,
    okay: `<path d="M92 126q8 6 16 0" stroke="#2B1B16" stroke-width="3.2" stroke-linecap="round" fill="none"/>`,
    sad: `<path d="M92 131q8-7 16 0" stroke="#2B1B16" stroke-width="3.2" stroke-linecap="round" fill="none"/>`,
    sleep: `<ellipse cx="100" cy="128" rx="3.5" ry="4" fill="#2B1B16"/>`,
    look: `<path d="M86 125q9 9 18 0" stroke="#2B1B16" stroke-width="3.2" stroke-linecap="round" fill="none"/>`,
  }[mood] || '';
  return `
    <circle cx="44" cy="106" r="20" fill="${FURF}" ${soft()}/><circle cx="46" cy="106" r="12" fill="url(#mkc)"/>
    <circle cx="156" cy="106" r="20" fill="${FURF}" ${soft()}/><circle cx="154" cy="106" r="12" fill="url(#mkc)"/>
    <path d="M97 48c-5-12 5-17 8-8 4-8 13-5 9 5" fill="${FURF}" ${soft()}/>
    <path d="M100 44c34 0 58 24 58 58 0 33-25 56-58 56s-58-23-58-56c0-34 24-58 58-58Z" fill="${FURF}" ${soft()}/>
    <path d="M100 80c10-14 40-14 44 10 3 16-5 24-10 30 9 14-3 32-34 32s-43-18-34-32c-5-6-13-14-10-30 4-24 34-24 44-10Z" fill="url(#mkc)"/>
    <ellipse cx="68" cy="120" rx="12" ry="8" fill="url(#mkb)"/><ellipse cx="132" cy="120" rx="12" ry="8" fill="url(#mkb)"/>
    ${eyes}
    <ellipse cx="100" cy="114" rx="4" ry="2.6" fill="#8A5A3B"/>
    ${mouth}${extra}`;
}

const FLOWER = `<g transform="translate(146 58)">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-9" rx="7" ry="9" fill="#F4DD7E" stroke="${D_INK}" stroke-width="3" transform="rotate(${a})"/>`).join('')}<circle r="4.5" fill="#fff" stroke="${D_INK}" stroke-width="2.5"/></g>`;

// Mochi is the Gemini plush picture; outfits and sleepy eyes are drawn on top of it.
const PICS = {
  mochi:  { src: 'assets/mochi-px.webp',  w: 399, h: 342, eyes: [[148, 160], [250, 160]], er: 19, head: 'translate(-16 -59) scale(2.17)' },
  mochi2: { src: 'assets/mochi2-px.webp', w: 351, h: 291, eyes: [[133, 138], [218, 138]], er: 16, head: 'translate(-17 -52) scale(1.94)' },
};
const SKIN = '#F2D3AE';
// Doodle faces drawn on the blank plush face: dot eyes, ω mouth, little brows.
const INKF = '#2A1C17';
function doodleFace(p, mood) {
  const [[lx, ly], [rx]] = p.eyes, u = (rx - lx) / 2, cx = (lx + rx) / 2, y = ly + u * .08;
  const w = u * .13, line = (d) => `<path d="${d}" stroke="${INKF}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  const dot = (x, yy, r = u * .16) => `<circle cx="${x}" cy="${yy}" r="${r}" fill="${INKF}"/>`;
  const my = y + u * .6, mw = u * .23;
  const omega = (s = 1) => line(`M${cx - mw * 2 * s} ${my}q${mw * s} ${mw * 1.3 * s} ${mw * 2 * s} 0q${mw * s} ${mw * 1.3 * s} ${mw * 2 * s} 0`);
  const brows = (tilt = 0) => line(`M${lx - u * .22} ${y - u * .42 + tilt}l${u * .36} ${-tilt * 1.4}M${rx + u * .22} ${y - u * .42 + tilt}l${-u * .36} ${-tilt * 1.4}`);
  const blush = (k = 1) => [lx - u * .3, rx + u * .3].map((x) => `<ellipse cx="${x}" cy="${y + u * .62}" rx="${u * .26}" ry="${u * .15}" fill="#F0A9A0" opacity="${.75 * k}"/>`).join('');
  const spiral = () => [lx - u * .3, rx + u * .3].map((x) => {
    let d = ''; for (let i = 0; i <= 26; i++) { const t = i / 26 * Math.PI * 3.6, r = u * .03 + u * .2 * i / 26; d += `${i ? 'L' : 'M'}${(x + Math.cos(t) * r).toFixed(1)} ${(y + u * .62 + Math.sin(t) * r * .8).toFixed(1)}`; }
    return `<path d="${d}" stroke="#E58C88" stroke-width="${w * .8}" fill="none" stroke-linecap="round"/>`; }).join('');
  const squint = () => line(`M${lx - u * .18} ${y - u * .16}l${u * .3} ${u * .16}l${-u * .3} ${u * .16}M${rx + u * .18} ${y - u * .16}l${-u * .3} ${u * .16}l${u * .3} ${u * .16}`);
  const closedU = () => line(`M${lx - u * .2} ${y - u * .04}q${u * .2} ${u * .24} ${u * .4} 0M${rx - u * .2} ${y - u * .04}q${u * .2} ${u * .24} ${u * .4} 0`);
  const flat = () => line(`M${lx - u * .22} ${y}h${u * .44}M${rx - u * .22} ${y}h${u * .44}`);
  const tears = [[lx - u * .15, -1], [rx + u * .15, 1]].map(([x, sd]) => `<path d="M${x} ${y + u * .05}c${sd * u * .3} ${-u * .1} ${sd * u * .8} ${u * .05} ${sd * u * 1.1} ${u * .2}c${-sd * u * .15} ${u * .02} ${-sd * u * .25} ${u * .08} ${-sd * u * .3} ${u * .16}c${-sd * u * .1} ${-u * .04} ${-sd * u * .25} ${-u * .02} ${-sd * u * .35} ${u * .08}c${-sd * u * .1} ${-u * .1} ${-sd * u * .3} ${-u * .2} ${-sd * u * .45} ${-u * .44}Z" fill="#BFE0F0" stroke="#7FB4CF" stroke-width="${w * .3}" stroke-linejoin="round" transform="translate(${x} ${y}) scale(1.7) translate(${-x} ${-y})"/>`).join('');
  const tongue = `<path d="M${cx - u * .17} ${my + u * .02}v${u * .18}a${u * .17} ${u * .17} 0 0 0 ${u * .34} 0v${-u * .18}Z" fill="#F29C9C" stroke="${INKF}" stroke-width="${w * .7}"/>`;
  const faces = {
    happy: dot(lx, y) + dot(rx, y) + omega() + blush(.6),
    okay: dot(lx, y) + dot(rx, y) + line(`M${cx - mw * 1.2} ${my + u * .04}h${mw * 2.4}`),
    sad: dot(lx, y + u * .04) + dot(rx, y + u * .04) + brows(u * .12) + line(`M${cx - mw * 1.6} ${my + u * .14}q${mw * 1.6} ${-mw * 1.5} ${mw * 3.2} 0`)
      + `<path d="M${rx + u * .05} ${y + u * .22}q${-u * .1} ${u * .22} 0 ${u * .3}q${u * .1} ${-u * .08} 0 ${-u * .3}Z" fill="#9FC9E0"/>`,
    cry: squint() + tears + `<rect x="${cx - u * .14}" y="${my - u * .12}" width="${u * .28}" height="${u * .34}" rx="${u * .1}" fill="#fff" stroke="${INKF}" stroke-width="${w}"/>`,
    sleep: line(`M${lx - u * .2} ${y}h${u * .4}M${rx - u * .2} ${y}h${u * .4}`) + `<ellipse cx="${cx}" cy="${my + u * .06}" rx="${u * .08}" ry="${u * .1}" fill="${INKF}"/>`,
    joy: line(`M${lx - u * .2} ${y + u * .08}l${u * .2} ${-u * .16}l${u * .2} ${u * .16}M${rx - u * .2} ${y + u * .08}l${u * .2} ${-u * .16}l${u * .2} ${u * .16}`) + omega(1.15) + blush(),
    look: dot(lx - u * .12, y) + dot(rx - u * .12, y) + omega(.9),
    love: closedU() + omega() + blush(),
    squee: squint() + omega(1.1) + spiral(),
    content: flat() + omega(1.1) + spiral(),
    wink: dot(lx, y) + line(`M${rx + u * .18} ${y - u * .14}l${-u * .3} ${u * .14}l${u * .3} ${u * .14}`) + line(`M${lx - u * .25} ${y - u * .38}l${u * .3} ${u * .08}`) + omega() + blush(.7),
    yum: dot(lx, y) + dot(rx, y) + tongue + omega(),
    drool: dot(lx, y) + dot(rx, y) + tongue + omega() + `<path d="M${cx + u * .2} ${my + u * .2}q${-u * .07} ${u * .2} 0 ${u * .3}q${u * .07} ${-u * .1} 0 ${-u * .3}Z" fill="#BFE0F0" stroke="#7FB4CF" stroke-width="${w * .45}"/>`,
    chill: closedU() + omega(),
    smart: dot(lx, y, u * .17) + dot(rx, y, u * .17) + omega()
      + [lx, rx].map((x) => `<rect x="${x - u * .5}" y="${y - u * .36}" width="${u}" height="${u * .72}" rx="${u * .18}" fill="none" stroke="#5E5A5A" stroke-width="${w * .8}"/>`).join('')
      + line(`M${lx + u * .5} ${y - u * .08}h${rx - lx - u}`).replace(INKF, '#5E5A5A')
      + `<path d="M${rx - u * .4} ${y - u * .5}L${rx + u * .36} ${y - u * .72}" stroke="${INKF}" stroke-width="${w * 1.5}" stroke-linecap="round"/>`
      + `<path transform="translate(${rx + u * .78} ${y - u * .72}) scale(${u / 40})" d="M0-10Q1.5-1.5 10 0Q1.5 1.5 0 10Q-1.5 1.5-10 0Q-1.5-1.5 0-10Z" fill="#F6D86B" stroke="#C9A43A" stroke-width="1.2"/>`,
  };
  return faces[mood] || faces.happy;
}

const HEART = (x, y, k, c = '#F08A82') => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 9C-7 4-10 0-10-4a5 5 0 0 1 10-2 5 5 0 0 1 10 2c0 4-3 8-10 13Z" fill="${c}" stroke="#7A4B4B" stroke-width="1.6" stroke-linejoin="round"/>`;
function propSVG(p, prop) {
  if (!prop) return '';
  const c = p.w / 2;
  if (prop === 'heart') return HEART(c + p.h * .46, p.h * .4, p.h / 150) + HEART(c + p.h * .54, p.h * .27, p.h / 300, '#F7B3AC');
  if (prop === 'bananahat') { const k = p.h * .36; return `<svg x="${c - k * .5}" y="${-k * .5}" width="${k}" height="${k}" viewBox="0 0 48 48" overflow="visible"><g transform="rotate(-6 24 24)">${SOFT.banana}</g></svg>`; }
  if (prop === 'confetti') return [[.08, .1, '#F2C14E', 20], [.88, .05, '#8FC7E8', -30], [.18, -.08, '#F08A82', 45], [.8, .3, '#A8D98A', 10], [.04, .42, '#C9A3E6', -20], [.94, .55, '#F2C14E', 60], [.6, -.1, '#8FC7E8', 30], [.3, .5, '#F08A82', -40]]
    .map(([x, y, col, r]) => `<rect x="${c + (x - .5) * p.h}" y="${p.h * y}" width="${p.h * .045}" height="${p.h * .025}" fill="${col}" transform="rotate(${r} ${c + (x - .5) * p.h} ${p.h * y})"/>`).join('');
  if (SOFT[prop]) { const k = p.h * .3; return `<svg x="${c - p.h * .44}" y="${p.h * .64}" width="${k}" height="${k}" viewBox="0 0 48 48">${SOFT[prop]}</svg>`; }
  return '';
}

function picSVG(key, mood, outfit, cls, extra = '', size = 1, prop = '') {
  const p = PICS[key], wear = OUTFIT_ART[outfit] || '';
  extra += propSVG(p, prop);
  const F = PICS.mochi, fw = F.w, fh = F.h, s = (fh / p.h) * size, ox = (fw - p.w * s) / 2, oy = fh - p.h * s;
  const sleepy = doodleFace(p, mood);
  return `<svg class="monkey-svg ${cls}" viewBox="0 -44 ${fw} ${fh + 64}" aria-label="Mochi">
    <ellipse cx="${fw / 2}" cy="${fh + 6}" rx="${p.w * s * .36}" ry="${p.w * s * .045}" fill="rgba(67,48,46,.12)"/>
    <g transform="translate(${ox} ${oy}) scale(${s})">
    <image href="${p.src}" x="0" y="0" width="${p.w}" height="${p.h}"/>
    <g shape-rendering="crispEdges">${sleepy}<g transform="${p.head}">${wear}</g>${extra}</g></g></svg>`;
}

export function monkeySVG(stage = 'baby', mood = 'happy', outfit = '', prop = '') {
  if (stage === 'baby') {
    const shell = `<defs><linearGradient id="egg-sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFDF6"/><stop offset=".6" stop-color="#FBF1DC"/><stop offset="1" stop-color="#EBDDBF"/></linearGradient>
      <radialGradient id="egg-spot" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#DCEBF3"/><stop offset="1" stop-color="#A9CBDD"/></radialGradient></defs>
      <path d="M8 246l30-26 26 30 30-32 28 30 30-32 28 30 30-32 26 30 30-26c10 70-24 130-130 130S-2 316 8 246Z" fill="rgba(90,45,30,.16)" transform="translate(0 6)"/>
      <path d="M8 246l30-26 26 30 30-32 28 30 30-32 28 30 30-32 26 30 30-26c10 70-24 130-130 130S-2 316 8 246Z" fill="url(#egg-sh)"/>
      <ellipse cx="86" cy="316" rx="16" ry="12" fill="url(#egg-spot)"/><ellipse cx="206" cy="300" rx="20" ry="15" fill="url(#egg-spot)"/><ellipse cx="160" cy="352" rx="10" ry="7" fill="url(#egg-spot)"/>`;
    return picSVG('mochi2', mood, outfit, 'baby', `<g transform="translate(30 31) scale(.8)">${shell}</g>`, .62, prop);
  }
  return stage === 'kid' ? picSVG('mochi2', mood, outfit, 'kid', '', .74, prop) : picSVG('mochi', mood, outfit, 'grown', '', 1, prop);
}

// Two Mochis hugging cheek to cheek, for the "kiss first" card.
export function kissSVG() {
  const F = PICS.mochi, face = doodleFace(F, 'love');
  return `<svg class="kiss-svg" viewBox="0 -60 630 450" aria-label="Two monkeys hugging">
    <ellipse cx="315" cy="376" rx="230" ry="14" fill="rgba(67,48,46,.12)"/>
    <image href="assets/hug2-px.webp" x="0" y="0" width="630" height="372"/>
    <g shape-rendering="crispEdges">
      <g transform="translate(0 10) rotate(9 200 172)">${face}</g>
      <g transform="translate(220 10) rotate(-9 200 172) translate(400 0) scale(-1 1)">${face}</g>
      ${HEART(315, -30, 2.4)}${HEART(360, -52, 1.2, '#F7B3AC')}
    </g></svg>`;
}

// Soft, shaded icons that match the plush Mochi (feed / play / cuddle and their bursts).
const SOFT = {
  banana: `<defs><linearGradient id="si-ban" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE48A"/><stop offset="1" stop-color="#E9B843"/></linearGradient></defs>
    <path d="M9 12c-2 18 9 31 25 31 6 0 10-2 12-5-15 0-25-11-27-26-3-3-7-3-10 0Z" fill="rgba(90,45,30,.16)" transform="translate(0 2)"/>
    <path d="M9 12c-2 18 9 31 25 31 6 0 10-2 12-5-15 0-25-11-27-26-3-3-7-3-10 0Z" fill="url(#si-ban)"/>
    <path d="M10 13c-1-4 0-7 2-8l3 6Z" fill="#8A6A3B"/><circle cx="45.5" cy="38" r="1.8" fill="#8A6A3B"/>`,
  ball: `<defs><radialGradient id="si-ball" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#F2F7A8"/><stop offset="1" stop-color="#B9CC4E"/></radialGradient></defs>
    <circle cx="24" cy="27" r="16" fill="rgba(90,45,30,.16)"/><circle cx="24" cy="25" r="16" fill="url(#si-ball)"/>
    <path d="M12 14c6 6 6 16 0 22M36 14c-6 6-6 16 0 22" stroke="#F6F9D2" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
  heart: `<defs><radialGradient id="si-heart" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#FFC1B8"/><stop offset="1" stop-color="#E0635B"/></radialGradient></defs>
    <path d="M24 42C10 33 5 26 5 18a10 10 0 0 1 19-4 10 10 0 0 1 19 4c0 8-5 15-19 24Z" fill="rgba(90,45,30,.16)" transform="translate(0 2)"/>
    <path d="M24 42C10 33 5 26 5 18a10 10 0 0 1 19-4 10 10 0 0 1 19 4c0 8-5 15-19 24Z" fill="url(#si-heart)"/>`,
};
Object.assign(SOFT, {
  apple: `<defs><radialGradient id="si-apl" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FF9E8F"/><stop offset="1" stop-color="#D24E45"/></radialGradient></defs>
    <path d="M24 16c-6-4-17-3-17 10 0 9 7 18 13 18 2 0 3-1 4-1s2 1 4 1c6 0 13-9 13-18 0-13-11-14-17-10Z" fill="rgba(90,45,30,.16)" transform="translate(0 2)"/>
    <path d="M24 16c-6-4-17-3-17 10 0 9 7 18 13 18 2 0 3-1 4-1s2 1 4 1c6 0 13-9 13-18 0-13-11-14-17-10Z" fill="url(#si-apl)"/>
    <path d="M24 16c0-4 1-7 3-9" stroke="#8A6A3B" stroke-width="2.6" stroke-linecap="round"/><path d="M27 11c4-4 9-3 10-1-3 3-7 3-10 1Z" fill="#9CC46A"/>`,
  strawberry: `<defs><radialGradient id="si-stb" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#FF9C92"/><stop offset="1" stop-color="#D9473F"/></radialGradient></defs>
    <path d="M24 44C14 38 8 28 9 21c1-6 8-7 15-7s14 1 15 7c1 7-5 17-15 23Z" fill="rgba(90,45,30,.16)" transform="translate(0 2)"/>
    <path d="M24 44C14 38 8 28 9 21c1-6 8-7 15-7s14 1 15 7c1 7-5 17-15 23Z" fill="url(#si-stb)"/>
    <path d="M14 15c3-6 7-4 10-1 3-3 7-5 10 1-3 2-7 3-10 1-3 2-7 1-10-1Z" fill="#8DBE5E"/>
    ${[[17, 24], [24, 22], [31, 24], [20, 31], [28, 31], [24, 38]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.1" ry="1.6" fill="#FFE9A8"/>`).join('')}`,
  cookie: `<defs><radialGradient id="si-ck" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#F3CD90"/><stop offset="1" stop-color="#C98F4F"/></radialGradient></defs>
    <circle cx="24" cy="26" r="16" fill="rgba(90,45,30,.16)"/><circle cx="24" cy="24" r="16" fill="url(#si-ck)"/>
    ${[[18, 18], [29, 20], [21, 29], [31, 29], [25, 24]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.6" ry="2.2" fill="#6E4430"/>`).join('')}`,
  milk: `<defs><linearGradient id="si-mk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#DDE7EE"/></linearGradient></defs>
    <path d="M14 18l4-8h12l4 8v24H14Z" fill="rgba(90,45,30,.16)" transform="translate(0 2)"/>
    <path d="M14 18l4-8h12l4 8v24H14Z" fill="url(#si-mk)"/><path d="M14 24h20v12H14Z" fill="#AFD0E2"/><rect x="18" y="6" width="12" height="5" rx="2" fill="#E9837A"/>
    `,
  riceball: `<defs><radialGradient id="si-rb" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#E8E1D6"/></radialGradient></defs>
    <path d="M24 8c8 0 18 20 18 28 0 6-6 8-18 8S6 42 6 36C6 28 16 8 24 8Z" fill="rgba(90,45,30,.16)" transform="translate(0 2)"/>
    <path d="M24 8c8 0 18 20 18 28 0 6-6 8-18 8S6 42 6 36C6 28 16 8 24 8Z" fill="url(#si-rb)"/><rect x="15" y="30" width="18" height="14" rx="3" fill="#3F4A3C"/>`,
});
SOFT.hearts = SOFT.heart; SOFT.sparkle = SOFT.heart;
// The foods are pixel sprites drawn in the same plush style as Mochi.
for (const f of ['banana', 'strawberry', 'apple', 'riceball', 'milk', 'cookie', 'gift']) SOFT[f] = `<image href="assets/food-${f}.webp" x="0" y="0" width="48" height="48" style="image-rendering:pixelated"/>`;
export const softIcon = (name) => SOFT[name] ? `<svg class="st soft" viewBox="0 0 48 48" aria-hidden="true">${SOFT[name]}</svg>` : null;
