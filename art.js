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

export function monkeySVG(stage = 'baby', mood = 'happy', outfit = '') {
  const eyes = {
    happy: `<path d="M68 98 Q79 86 90 98 M110 98 Q121 86 132 98" stroke="${INK}" stroke-width="5.5" stroke-linecap="round" fill="none"/>`,
    okay: `<circle cx="79" cy="98" r="8" fill="${INK}"/><circle cx="121" cy="98" r="8" fill="${INK}"/>
           <circle cx="82" cy="95" r="2.8" fill="#fff"/><circle cx="124" cy="95" r="2.8" fill="#fff"/>`,
    sad: `<circle cx="79" cy="100" r="7" fill="${INK}"/><circle cx="121" cy="100" r="7" fill="${INK}"/>
          <circle cx="81" cy="97" r="2.4" fill="#fff"/><circle cx="123" cy="97" r="2.4" fill="#fff"/>
          <path d="M66 86 L88 82 M134 86 L112 82" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
          <path d="M132 108 Q128 118 132 122 Q136 118 132 108Z" fill="${BLUE}" stroke="#8FB8CF" stroke-width="1.5"/>`,
    sleep: `<path d="M68 98 Q79 106 90 98 M110 98 Q121 106 132 98" stroke="${INK}" stroke-width="5" stroke-linecap="round" fill="none"/>`,
  }[mood];
  const mouth = {
    happy: `<path d="M86 128 Q100 146 114 128 Z" fill="${INK}"/><path d="M93 136 Q100 141 107 136" stroke="${BLUSH}" stroke-width="4" stroke-linecap="round" fill="none"/>`,
    okay: `<path d="M89 131 Q100 139 111 131" stroke="${INK}" stroke-width="4.5" stroke-linecap="round" fill="none"/>`,
    sad: `<path d="M88 138 Q100 128 112 138" stroke="${INK}" stroke-width="4.5" stroke-linecap="round" fill="none"/>`,
    sleep: `<ellipse cx="100" cy="134" rx="6" ry="5" fill="${INK}"/>`,
  }[mood];

  const head = `
    <circle cx="44" cy="102" r="25" fill="${FUR}"/><circle cx="44" cy="102" r="14" fill="${FACE}"/>
    <circle cx="156" cy="102" r="25" fill="${FUR}"/><circle cx="156" cy="102" r="14" fill="${FACE}"/>
    <circle cx="100" cy="100" r="60" fill="${FUR}"/>
    <path d="M90 44 C88 30 102 26 104 38 C108 28 122 32 116 46" fill="${FUR}" stroke="${FUR}" stroke-width="6" stroke-linejoin="round"/>
    <circle cx="80" cy="96" r="26" fill="${FACE}"/><circle cx="120" cy="96" r="26" fill="${FACE}"/>
    <ellipse cx="100" cy="125" rx="41" ry="28" fill="${FACE}"/>
    <ellipse cx="66" cy="120" rx="9" ry="6" fill="${BLUSH}" opacity=".75"/>
    <ellipse cx="134" cy="120" rx="9" ry="6" fill="${BLUSH}" opacity=".75"/>
    ${eyes}
    <ellipse cx="95" cy="116" rx="2.8" ry="2.2" fill="${FUR_DARK}"/><ellipse cx="105" cy="116" rx="2.8" ry="2.2" fill="${FUR_DARK}"/>
    ${mouth}
    ${OUTFIT_ART[outfit] || ''}`;

  if (stage === 'baby') {
    // Tiny head peeking out of the cracked eggshell
    return `<svg class="monkey-svg baby" viewBox="0 0 200 230" aria-label="Baby monkey">
      <ellipse cx="100" cy="216" rx="64" ry="9" fill="rgba(67,48,46,.12)"/>
      <g transform="translate(22 30) scale(.78)">${head}</g>
      <path d="M30 150 L46 136 L60 152 L76 134 L92 152 L108 134 L124 152 L140 134 L154 152 L170 138 C176 170 160 210 100 210 C40 210 24 170 30 150Z" fill="#FFF8E0" stroke="${BUTTER_2}" stroke-width="5" stroke-linejoin="round"/>
      <circle cx="68" cy="182" r="9" fill="${BLUE}"/><circle cx="134" cy="176" r="12" fill="${BLUE}"/>
    </svg>`;
  }

  const bow = stage === 'grown' && !OUTFIT_ART[outfit]
    ? `<g transform="translate(140 50) rotate(18)"><path d="M0 0 L-18 -11 L-18 11Z M0 0 L18 -11 L18 11Z" fill="${BUTTER}" stroke="${BUTTER_2}" stroke-width="3" stroke-linejoin="round"/><circle r="5" fill="${BUTTER_2}"/></g>`
    : '';
  const s = stage === 'kid' ? 0.86 : 1;
  return `<svg class="monkey-svg ${stage}" viewBox="0 0 200 250" aria-label="Monkey">
    <ellipse cx="100" cy="238" rx="60" ry="9" fill="rgba(67,48,46,.12)"/>
    <g transform="translate(${100 - 100 * s} ${250 - 250 * s}) scale(${s})">
      <path d="M140 205 C188 205 192 156 164 150 C148 147 146 168 160 168" stroke="${FUR}" stroke-width="10" stroke-linecap="round" fill="none"/>
      <ellipse cx="100" cy="200" rx="48" ry="36" fill="${FUR}"/>
      <ellipse cx="100" cy="206" rx="29" ry="23" fill="${FACE}"/>
      <ellipse cx="62" cy="224" rx="16" ry="10" fill="${FUR_DARK}"/><ellipse cx="138" cy="224" rx="16" ry="10" fill="${FUR_DARK}"/>
      <ellipse cx="58" cy="192" rx="11" ry="20" fill="${FUR}" transform="rotate(20 58 192)"/>
      <ellipse cx="142" cy="192" rx="11" ry="20" fill="${FUR}" transform="rotate(-20 142 192)"/>
      ${head}
      ${bow}
    </g>
  </svg>`;
}

// Two monkeys squished cheek to cheek, for the "kiss first" card.
export function kissSVG() {
  const face = (cx, cy, r, look) => {
    const k = r / 60;
    const P = (x, y) => `${(cx + (x - 100) * k).toFixed(1)} ${(cy + (y - 100) * k).toFixed(1)}`;
    const C = (x, y, rr, fill, extra = '') => `<circle cx="${(cx + (x - 100) * k).toFixed(1)}" cy="${(cy + (y - 100) * k).toFixed(1)}" r="${(rr * k).toFixed(1)}" fill="${fill}" ${extra}/>`;
    const E = (x, y, rx, ry, fill, extra = '') => `<ellipse cx="${(cx + (x - 100) * k).toFixed(1)}" cy="${(cy + (y - 100) * k).toFixed(1)}" rx="${(rx * k).toFixed(1)}" ry="${(ry * k).toFixed(1)}" fill="${fill}" ${extra}/>`;
    const eyes = look === 'closed'
      ? `<path d="M${P(66, 100)} Q${P(79, 86)} ${P(92, 100)} M${P(108, 100)} Q${P(121, 86)} ${P(134, 100)}" stroke="${INK}" stroke-width="${5 * k}" stroke-linecap="round" fill="none"/>`
      : C(76, 98, 9, INK) + C(116, 98, 9, INK) + C(73, 95, 3.2, '#fff') + C(113, 95, 3.2, '#fff');
    const mouth = look === 'closed'
      ? `<path d="M${P(80, 128)} Q${P(100, 152)} ${P(120, 128)} Z" fill="${INK}"/><path d="M${P(90, 131)} Q${P(100, 135)} ${P(110, 131)}" stroke="#fff" stroke-width="${5 * k}" stroke-linecap="round" fill="none"/>`
      : `<path d="M${P(86, 132)} Q${P(96, 140)} ${P(106, 132)}" stroke="${INK}" stroke-width="${4 * k}" stroke-linecap="round" fill="none"/>`;
    return C(44, 102, 24, FUR) + C(44, 102, 13, FACE) + C(156, 102, 24, FUR) + C(156, 102, 13, FACE) + C(100, 100, 60, FUR)
      + C(80, 96, 26, FACE) + C(120, 96, 26, FACE) + E(100, 124, 42, 29, FACE)
      + E(64, 120, 12, 8, BLUSH, 'opacity=".85"') + E(136, 120, 12, 8, BLUSH, 'opacity=".85"')
      + eyes + E(95, 115, 2.8, 2.2, FUR_DARK) + E(105, 115, 2.8, 2.2, FUR_DARK) + mouth;
  };
  return `<svg class="kiss-svg" viewBox="0 0 250 190" aria-label="Two monkeys cheek to cheek">
    <ellipse cx="128" cy="180" rx="96" ry="8" fill="rgba(67,48,46,.12)"/>
    <g>${face(92, 104, 64, 'closed')}
      <path d="M78 36c-6-10 4-18 10-10 2-12 16-10 13 2" fill="${FUR}" stroke="${FUR}" stroke-width="5" stroke-linejoin="round"/></g>
    <g>${face(186, 118, 48, 'look')}
      <g transform="translate(196 64) rotate(14)"><path d="M0 0-15-9v18ZM0 0l15-9v18Z" fill="${BUTTER}" stroke="${BUTTER_2}" stroke-width="3" stroke-linejoin="round"/><circle r="4.5" fill="${BUTTER_2}"/></g></g>
    <path d="M148 40c-7-5-11-8-11-12a5 5 0 0 1 11-2 5 5 0 0 1 11 2c0 4-4 7-11 12Z" fill="${BLUSH}" stroke="${INK}" stroke-width="2.5"/>
    <path d="M170 22c-4-3-6-4.5-6-6.5a2.8 2.8 0 0 1 6-1.2 2.8 2.8 0 0 1 6 1.2c0 2-2 3.5-6 6.5Z" fill="${BLUSH}" stroke="${INK}" stroke-width="2"/>
  </svg>`;
}
