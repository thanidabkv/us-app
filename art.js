// Hand-drawn SVG art for your pet: the egg and the monkey at each age.
const FUR = '#8B5E45', FUR_DARK = '#5E3B2C', FACE = '#F6DFC6', BLUSH = '#F2A69C', INK = '#43302E';
const BUTTER = '#FFF1B5', BUTTER_2 = '#F4DD7E', BLUE = '#C1DBE8';

// progress: 0..1 (how close to hatching)
export function eggSVG(progress = 0) {
  const crack1 = progress >= 0.35 ? 1 : 0;
  const crack2 = progress >= 0.7 ? 1 : 0;
  return `<svg class="egg-svg" viewBox="0 0 200 230" aria-label="Egg">
    <ellipse cx="100" cy="214" rx="62" ry="10" fill="rgba(67,48,46,.12)"/>
    <path d="M100 18 C152 18 178 112 178 148 C178 194 142 212 100 212 C58 212 22 194 22 148 C22 112 48 18 100 18Z" fill="#FFF8E0" stroke="${BUTTER_2}" stroke-width="5"/>
    <circle cx="70" cy="80" r="13" fill="${BLUE}"/>
    <circle cx="132" cy="64" r="9" fill="${BLUE}"/>
    <circle cx="138" cy="150" r="16" fill="${BLUE}"/>
    <circle cx="58" cy="160" r="9" fill="${BLUE}"/>
    <circle cx="100" cy="118" r="7" fill="${BUTTER_2}"/>
    <path d="M118 30 Q136 34 146 52" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".8"/>
    <path d="M52 124 L68 112 L80 126 L96 108 L110 124 L126 110 L140 124" stroke="${INK}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity="${crack1}"/>
    <path d="M84 60 L94 72 L88 82 L100 92" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity="${crack2}"/>
  </svg>`;
}

// stage: 'baby' | 'kid' | 'grown', mood: 'happy' | 'okay' | 'sad'
// Holiday outfits, drawn in the head's coordinates (head centre 100,100, radius 60).
const RED = '#D9695F', PINK = '#F2A69C', GOLD = '#F4DD7E', CREAM = '#FFF8E0';
const OUTFIT_ART = {
  santa: `<path d="M50 66C60 30 92 10 126 14c22 3 38 16 44 32-10-4-22-4-30 2 6 6 10 12 12 18Z" fill="${RED}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <rect x="42" y="56" width="116" height="18" rx="9" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="170" cy="48" r="11" fill="#fff" stroke="${INK}" stroke-width="3"/>`,
  party: `<g transform="rotate(-12 100 46)"><path d="M78 50 100 4l22 46Z" fill="${GOLD}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M86 34h28M92 20h16" stroke="${RED}" stroke-width="5" stroke-linecap="round"/><circle cx="100" cy="6" r="7" fill="${PINK}" stroke="${INK}" stroke-width="3"/></g>`,
  heart: `<path d="M44 84C48 46 152 46 156 84" stroke="${RED}" stroke-width="8" fill="none" stroke-linecap="round"/>
    <path d="M78 52q-6-14-2-26M122 52q6-14 2-26" stroke="${INK}" stroke-width="3" fill="none"/>
    <path d="M76 30c-8-5-12-8-12-12a5 5 0 0 1 12-2 5 5 0 0 1 12 2c0 4-4 7-12 12Z" fill="${PINK}" stroke="${INK}" stroke-width="2.5" transform="translate(0 -4)"/>
    <path d="M124 30c-8-5-12-8-12-12a5 5 0 0 1 12-2 5 5 0 0 1 12 2c0 4-4 7-12 12Z" fill="${PINK}" stroke="${INK}" stroke-width="2.5" transform="translate(0 -4)"/>`,
  witch: `<ellipse cx="100" cy="54" rx="64" ry="11" fill="${INK}"/><path d="M68 52 98 6q10-6 14 6l20 40Z" fill="${INK}"/>
    <path d="M72 44h56" stroke="${GOLD}" stroke-width="7"/><rect x="94" y="38" width="12" height="12" rx="2" fill="none" stroke="${INK}" stroke-width="3"/>`,
  flowers: [56, 78, 100, 122, 144].map((x, i) => {
    const y = 50 - Math.sin((x - 56) / 88 * Math.PI) * 10, c = [PINK, GOLD, '#C1DBE8', GOLD, PINK][i];
    return [0, 72, 144, 216, 288].map((a) => `<circle cx="${x}" cy="${y - 7}" r="6" fill="${c}" stroke="${INK}" stroke-width="1.6" transform="rotate(${a} ${x} ${y})"/>`).join('') + `<circle cx="${x}" cy="${y}" r="4" fill="${CREAM}" stroke="${INK}" stroke-width="1.6"/>`;
  }).join(''),
  crown: `<path d="M64 52V22l18 16 18-24 18 24 18-16v30Z" fill="${GOLD}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="100" cy="40" r="5" fill="${RED}"/><circle cx="78" cy="44" r="3.5" fill="#C1DBE8"/><circle cx="122" cy="44" r="3.5" fill="#C1DBE8"/>`,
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
  mochi:  { src: 'assets/mochi.webp',  w: 344, h: 443, eyes: [[120, 162], [222, 162]], er: 19, head: 'translate(-5 -41) scale(1.85)' },
  mochi2: { src: 'assets/mochi2.webp', w: 297, h: 380, eyes: [[105, 140], [190, 140]], er: 16, head: 'translate(-14 -37) scale(1.64)' },
};
const SKIN = '#F2D3AE';
function picSVG(key, mood, outfit, cls, extra = '') {
  const p = PICS[key], wear = OUTFIT_ART[outfit] || '';
  const sleepy = mood === 'sleep' ? p.eyes.map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="${p.er + 3}" ry="${p.er + 3}" fill="${SKIN}"/><path d="M${x - p.er} ${y - 2}q${p.er} ${p.er * .9} ${p.er * 2} 0" stroke="#3A2620" stroke-width="${p.er * .32}" stroke-linecap="round" fill="none"/>`).join('') : '';
  return `<svg class="monkey-svg ${cls}" viewBox="0 -44 ${p.w} ${p.h + 64}" aria-label="Mochi">
    <ellipse cx="${p.w / 2}" cy="${p.h + 6}" rx="${p.w * .36}" ry="${p.w * .045}" fill="rgba(67,48,46,.12)"/>
    <image href="${p.src}" x="0" y="0" width="${p.w}" height="${p.h}"/>
    ${sleepy}<g transform="${p.head}">${wear}</g>${extra}</svg>`;
}

export function monkeySVG(stage = 'baby', mood = 'happy', outfit = '') {
  if (stage === 'baby') {
    const shell = `<path d="M20 250l26-24 24 26 26-28 26 28 26-28 26 28 26-28 24 26 26-24c10 60-18 118-128 118S10 310 20 250Z" fill="#FFF8E0" stroke="${BUTTER_2}" stroke-width="7" stroke-linejoin="round"/>
      <circle cx="80" cy="310" r="14" fill="${BLUE}"/><circle cx="200" cy="300" r="18" fill="${BLUE}"/>`;
    return picSVG('mochi2', mood, outfit, 'baby', shell);
  }
  return picSVG(stage === 'kid' ? 'mochi2' : 'mochi', mood, outfit, stage);
}

// Two monkeys squished cheek to cheek, for the "kiss first" card.
export function kissSVG() {
  return `<svg class="kiss-svg" viewBox="0 -30 506 500" aria-label="Two monkeys cheek to cheek">
    <ellipse cx="253" cy="456" rx="190" ry="16" fill="rgba(67,48,46,.12)"/>
    <image href="assets/hug.webp" x="0" y="0" width="506" height="451"/>
    <path d="M272 10c-12-8-19-13-19-20a9 9 0 0 1 19-3 9 9 0 0 1 19 3c0 7-7 12-19 20Z" fill="#F2A69C" stroke="#7A4B32" stroke-width="3"/>
    <path d="M310-12c-7-5-11-8-11-12a5 5 0 0 1 11-2 5 5 0 0 1 11 2c0 4-4 7-11 12Z" fill="#F2A69C" stroke="#7A4B32" stroke-width="2.5"/>
  </svg>`;
}
