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
const FURG = `<defs><radialGradient id="mkf" cx=".36" cy=".28" r=".85"><stop offset="0" stop-color="#C38D62"/><stop offset="1" stop-color="#93603E"/></radialGradient></defs>`;
const FURF = 'url(#mkf)';
const ol = (w = 5) => `stroke="${D_INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
// limb drawn as a fat outlined stroke
const limb = (d, w = 15) => `<path d="${d}" stroke="${D_INK}" stroke-width="${w + 7}" stroke-linecap="round" fill="none"/><path d="${d}" stroke="#A87048" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;

// The head, in its own coordinates: centre 100,100, about 58 wide each side, top of the tuft near y 30.
export function monkeyHead(mood = 'happy', extra = '') {
  const eyes = {
    happy: `<path d="M74 99q8-10 16 0M110 99q8-10 16 0" ${ol(5)} fill="none"/>`,
    okay: `<circle cx="82" cy="97" r="6" fill="${D_INK}"/><circle cx="118" cy="97" r="6" fill="${D_INK}"/><circle cx="84" cy="95" r="2" fill="#fff"/><circle cx="120" cy="95" r="2" fill="#fff"/>`,
    sad: `<circle cx="82" cy="99" r="5.5" fill="${D_INK}"/><circle cx="118" cy="99" r="5.5" fill="${D_INK}"/><circle cx="84" cy="97" r="1.8" fill="#fff"/><circle cx="120" cy="97" r="1.8" fill="#fff"/>
          <path d="M72 86l14 3M128 86l-14 3" ${ol(4)}/><path d="M126 108q-4 8 0 11 4-3 0-11Z" fill="#C1DBE8" stroke="#8FB8CF" stroke-width="1.5"/>`,
    sleep: `<path d="M74 97q8 7 16 0M110 97q8 7 16 0" ${ol(5)} fill="none"/>`,
    look: `<circle cx="78" cy="97" r="6" fill="${D_INK}"/><circle cx="114" cy="97" r="6" fill="${D_INK}"/><circle cx="80" cy="95" r="2" fill="#fff"/><circle cx="116" cy="95" r="2" fill="#fff"/>`,
  }[mood] || '';
  const mouth = {
    happy: `<path d="M89 125q5.5 9 11 0 5.5 9 11 0" ${ol(4.5)} fill="none"/>`,
    okay: `<path d="M90 126q5 6 10 0 5 6 10 0" ${ol(4)} fill="none"/>`,
    sad: `<path d="M91 131q9-8 18 0" ${ol(4.5)} fill="none"/>`,
    sleep: `<ellipse cx="100" cy="128" rx="4" ry="4.5" fill="${D_INK}"/>`,
    look: `<path d="M86 126q5 6 10 0 5 6 10 0" ${ol(4)} fill="none"/>`,
  }[mood] || '';
  return `
    <circle cx="45" cy="104" r="19" fill="${FURF}" ${ol()}/><circle cx="47" cy="104" r="10" fill="${D_FACE}"/>
    <circle cx="155" cy="104" r="19" fill="${FURF}" ${ol()}/><circle cx="153" cy="104" r="10" fill="${D_FACE}"/>
    <path d="M98 46c-6-12 6-18 9-8 4-8 15-4 9 7" fill="${FURF}" ${ol(4.5)}/>
    <path d="M100 44c34 0 57 24 57 57 0 33-24 55-57 55s-57-22-57-55c0-33 23-57 57-57Z" fill="${FURF}" ${ol()}/>
    <path d="M100 76c9-13 37-13 41 9 3 17-6 25-11 31 11 13 0 34-30 34s-41-21-30-34c-5-6-14-14-11-31 4-22 32-22 41-9Z" fill="${D_FACE}" ${ol(3.5)}/>
    <ellipse cx="70" cy="117" rx="8" ry="5" fill="${D_PINK}" opacity=".8"/><ellipse cx="130" cy="117" rx="8" ry="5" fill="${D_PINK}" opacity=".8"/>
    ${eyes}
    <circle cx="96" cy="114" r="1.8" fill="${D_INK}"/><circle cx="104" cy="114" r="1.8" fill="${D_INK}"/>
    ${mouth}${extra}`;
}

const FLOWER = `<g transform="translate(146 58)">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-9" rx="7" ry="9" fill="#F4DD7E" stroke="${D_INK}" stroke-width="3" transform="rotate(${a})"/>`).join('')}<circle r="4.5" fill="#fff" stroke="${D_INK}" stroke-width="2.5"/></g>`;

export function monkeySVG(stage = 'baby', mood = 'happy', outfit = '') {
  const wear = OUTFIT_ART[outfit] || '';
  if (stage === 'baby') {
    return `<svg class="monkey-svg baby" viewBox="0 0 200 230" aria-label="Baby monkey">${FURG}
      <ellipse cx="100" cy="216" rx="64" ry="9" fill="rgba(67,48,46,.12)"/>
      <g transform="translate(22 26) scale(.78)">${monkeyHead(mood, wear)}</g>
      <circle cx="66" cy="148" r="11" fill="${FURF}" ${ol(4.5)}/><circle cx="134" cy="148" r="11" fill="${FURF}" ${ol(4.5)}/>
      <path d="M30 152l16-14 14 16 16-18 16 18 16-18 16 18 16-18 14 16 16-14c6 32-10 58-70 58S24 184 30 152Z" fill="#FFF8E0" stroke="${BUTTER_2}" stroke-width="5" stroke-linejoin="round"/>
      <circle cx="68" cy="184" r="9" fill="${BLUE}"/><circle cx="134" cy="178" r="12" fill="${BLUE}"/>
    </svg>`;
  }
  // lanky baby-monkey proportions: smallish head, slim bean body, long thin arms and legs
  const s = stage === 'kid' ? 0.88 : 1;
  const flower = stage === 'grown' && !wear ? FLOWER : '';
  const wave = mood === 'happy';
  const rightArm = wave ? limb('M124 124c12 6 20-4 24-22 2-8 4-14 6-20', 8) +
      `<g transform="translate(155 76) rotate(14)"><rect x="-6" y="-14" width="5" height="16" rx="2.5" fill="#A87048" ${ol(2.5)}/><rect x="1" y="-14" width="5" height="16" rx="2.5" fill="#A87048" ${ol(2.5)}/><circle cx="0" cy="3" r="7" fill="#A87048" ${ol(2.5)}/></g>`
    : limb('M124 124c10 10 14 30 12 50', 8) + `<circle cx="136" cy="178" r="6.5" fill="#A87048" ${ol(2.5)}/>`;
  return `<svg class="monkey-svg ${stage}" viewBox="0 0 200 260" aria-label="Monkey">${FURG}
    <ellipse cx="100" cy="250" rx="50" ry="7" fill="rgba(67,48,46,.12)"/>
    <g transform="translate(${100 - 100 * s} ${260 - 260 * s}) scale(${s})">
      ${limb('M114 192c30 10 52-4 50-26-2-14-16-14-18-4', 6)}
      ${limb('M92 186c-4 18-10 30-12 54', 9)}${limb('M108 186c4 18 10 30 12 54', 9)}
      <ellipse cx="76" cy="243" rx="11" ry="6" fill="#A87048" ${ol(2.5)}/><ellipse cx="124" cy="243" rx="11" ry="6" fill="#A87048" ${ol(2.5)}/>
      <path d="M100 116c-16 0-24 15-24 37 0 24 9 39 24 39s24-15 24-39c0-22-8-37-24-37Z" fill="${FURF}" ${ol(3.5)}/>
      ${limb('M76 124c-10 10-14 30-12 50', 8)}<circle cx="64" cy="178" r="6.5" fill="#A87048" ${ol(2.5)}/>
      ${rightArm}
      <g transform="translate(36 10) scale(.64)">${monkeyHead(mood, wear + flower)}</g>
    </g>
  </svg>`;
}

// Two monkeys squished cheek to cheek, for the "kiss first" card.
export function kissSVG() {
  return `<svg class="kiss-svg" viewBox="0 0 250 190" aria-label="Two monkeys cheek to cheek">${FURG}
    <ellipse cx="128" cy="180" rx="96" ry="8" fill="rgba(67,48,46,.12)"/>
    <g transform="translate(-6 0) scale(1.02)">${monkeyHead('happy')}</g>
    <g transform="translate(106 38) scale(.8)">${monkeyHead('look', FLOWER)}</g>
    <path d="M150 34c-7-5-11-8-11-12a5 5 0 0 1 11-2 5 5 0 0 1 11 2c0 4-4 7-11 12Z" fill="${D_PINK}" stroke="${D_INK}" stroke-width="2.5"/>
    <path d="M172 18c-4-3-6-4.5-6-6.5a2.8 2.8 0 0 1 6-1.2 2.8 2.8 0 0 1 6 1.2c0 2-2 3.5-6 6.5Z" fill="${D_PINK}" stroke="${D_INK}" stroke-width="2"/>
  </svg>`;
}
