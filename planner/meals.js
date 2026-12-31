// Meals page: tap what is in the kitchen, it drops into a basket that falls and bounces,
// and the page suggests dinners from it. Also a shared shopping list and a week of dinners.
// Groceries and recipes are generic, so they live in this file. Only the basket, the shopping
// list and the planned dinners are saved, as flat fields in meta `h27-meals-st`.
export const page = { id: 'meals', label: 'Meals', title: 'Our <em>meals</em>', icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16a8 7 0 0 1-16 0Z"/><path d="M9 8c0-1.5 1-2 1-3.5M13 8c0-1.5 1-2 1-3.5"/></svg>' };

// ── hand-drawn groceries, same ink-outline look as stickers.js ──
const INK = '#43302E', BUTTER = '#FFF1B5', GOLD = '#F4DD7E', BLUE = '#C1DBE8', PINK = '#F2A69C', RED = '#D9695F',
  CREAM = '#FFF8E0', SAGE = '#B5CFA8', GREEN = '#7FB069', DGREEN = '#4E8A4A', BROWN = '#8B5E45', TAN = '#E3B778', PURP = '#B79AC9', ORANGE = '#EE9A4D', WHITE = '#FFFFFF';
const o = `stroke="${INK}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`;
const shine = (d) => `<path d="${d}" stroke="#fff" stroke-width="2.5" stroke-linecap="round" fill="none" opacity=".85"/>`;

const G = [
  // [id, name, group, svg]
  ['egg', 'Eggs', 'Protein', `<ellipse cx="24" cy="26" rx="13" ry="16" fill="${CREAM}" ${o}/>${shine('M17 20q2-6 6-7')}`],
  ['chicken', 'Chicken', 'Protein', `<path d="M14 30c-6-6-2-20 10-20s16 12 10 20c-4 5-14 5-20 0Z" fill="${TAN}" ${o}/><path d="M20 36l-6 6m0 0-3-1m3 1 1 3" ${o} fill="none"/>${shine('M18 18q3-4 8-4')}`],
  ['pork', 'Pork', 'Protein', `<rect x="7" y="13" width="34" height="22" rx="8" fill="${PINK}" ${o}/><path d="M13 21h22M13 27h22" stroke="${CREAM}" stroke-width="3" stroke-linecap="round"/>`],
  ['beef', 'Beef', 'Protein', `<path d="M8 22c0-8 10-12 20-10s14 8 12 16-14 12-22 9S8 30 8 22Z" fill="${RED}" ${o}/><circle cx="29" cy="24" r="4" fill="${CREAM}" ${o}/>`],
  ['shrimp', 'Shrimp', 'Protein', `<path d="M36 12c-14-2-26 8-24 20 1 6 7 8 11 5-4-2-5-6-3-10 3-6 10-8 16-7Z" fill="${ORANGE}" ${o}/><path d="M14 34l-5 6 7-1" fill="${ORANGE}" ${o}/><path d="M22 20l3 4m3-7 2 5" ${o} fill="none" opacity=".5"/>`],
  ['fish', 'Fish', 'Protein', `<path d="M6 24c6-9 20-12 30 0-10 12-24 9-30 0Z" fill="${BLUE}" ${o}/><path d="M36 24l7-7v14Z" fill="${BLUE}" ${o}/><circle cx="14" cy="22" r="2" fill="${INK}"/>`],
  ['tofu', 'Tofu', 'Protein', `<path d="M8 18l10-6h22v18l-10 6H8Z" fill="${CREAM}" ${o}/><path d="M8 18h22l10-6M30 18v18" ${o} fill="none"/>`],
  ['rice', 'Rice', 'Carbs', `<path d="M6 24h36a18 15 0 0 1-36 0Z" fill="${BLUE}" ${o}/><path d="M9 24c2-8 8-11 15-11s13 3 15 11" fill="${WHITE}" ${o}/>`],
  ['noodles', 'Noodles', 'Carbs', `<path d="M6 26h36a18 14 0 0 1-36 0Z" fill="${PINK}" ${o}/><path d="M12 26c0-8 4-4 6-10m2 10c0-8 4-4 6-10m2 10c0-8 4-4 6-10" ${o} fill="none"/><path d="M30 6l-8 20m14-18-9 18" ${o} fill="none"/>`],
  ['pasta', 'Pasta', 'Carbs', `<path d="M10 14l28 20M10 34l28-20" stroke="${GOLD}" stroke-width="9" stroke-linecap="round"/><path d="M10 14l28 20M10 34l28-20" ${o} fill="none" opacity=".25"/><circle cx="24" cy="24" r="5" fill="${GOLD}" ${o}/>`],
  ['bread', 'Bread', 'Carbs', `<path d="M8 20a8 8 0 0 1 6-10h20a8 8 0 0 1 6 10v18H8Z" fill="${TAN}" ${o}/><path d="M13 20v14h22V20" fill="${CREAM}" ${o}/>`],
  ['potato', 'Potato', 'Veg', `<path d="M9 26c-2-9 6-16 16-15s16 7 14 15-10 12-17 11S10 32 9 26Z" fill="${TAN}" ${o}/><circle cx="18" cy="22" r="1.5" fill="${BROWN}"/><circle cx="28" cy="28" r="1.5" fill="${BROWN}"/><circle cx="30" cy="19" r="1.5" fill="${BROWN}"/>`],
  ['tomato', 'Tomato', 'Veg', `<circle cx="24" cy="27" r="15" fill="${RED}" ${o}/><path d="M24 13l-6-3 3 6-6 1 7 2 2 5 2-5 7-2-6-1 3-6Z" fill="${GREEN}" ${o}/>${shine('M14 26q1-5 5-7')}`],
  ['onion', 'Onion', 'Veg', `<path d="M24 8c-3 6-15 10-15 21a15 13 0 0 0 30 0C39 18 27 14 24 8Z" fill="${PURP}" ${o}/><path d="M24 14c-4 8-6 14-6 22m6-22c4 8 6 14 6 22" ${o} fill="none" opacity=".4"/>`],
  ['garlic', 'Garlic', 'Veg', `<path d="M24 8c-2 5-14 9-14 20a14 13 0 0 0 28 0C38 17 26 13 24 8Z" fill="${CREAM}" ${o}/><path d="M24 18v22m-7-18c-2 6-2 12 0 17m14-17c2 6 2 12 0 17" ${o} fill="none" opacity=".4"/>`],
  ['ginger', 'Ginger', 'Veg', `<path d="M8 28c0-6 6-6 8-10s8-8 12-4 2 8 6 8 8 4 6 9-8 4-12 5-20 4-20-8Z" fill="${TAN}" ${o}/><path d="M18 26l3 3m7-8 2 4" ${o} fill="none" opacity=".4"/>`],
  ['chili', 'Chili', 'Veg', `<path d="M14 14c-6 10 0 26 22 26-10-6-14-14-14-24Z" fill="${RED}" ${o}/><path d="M14 14c2-4 6-5 8-2l-1 4M18 10l-2-4" stroke="${DGREEN}" stroke-width="3" fill="none" stroke-linecap="round"/>`],
  ['basil', 'Basil', 'Veg', `<path d="M24 42V22" ${o}/><path d="M24 26c-10 0-14-8-12-14 8 0 12 6 12 14Z" fill="${GREEN}" ${o}/><path d="M24 22c0-8 6-14 14-12 1 8-6 12-14 12Z" fill="${GREEN}" ${o}/><path d="M24 34c6 0 10-4 10-8-6-1-10 3-10 8Z" fill="${GREEN}" ${o}/>`],
  ['lime', 'Lime', 'Veg', `<circle cx="24" cy="24" r="16" fill="${GREEN}" ${o}/><circle cx="24" cy="24" r="11" fill="#D6EBA8" ${o}/><path d="M24 13v22M13 24h22M16 16l16 16M32 16 16 32" stroke="${GREEN}" stroke-width="2"/>`],
  ['cucumber', 'Cucumber', 'Veg', `<rect x="6" y="16" width="36" height="16" rx="8" fill="${DGREEN}" ${o}/><path d="M14 22h4m6 4h4m6-4h3" stroke="${SAGE}" stroke-width="2.5" stroke-linecap="round"/>`],
  ['cabbage', 'Cabbage', 'Veg', `<circle cx="24" cy="25" r="16" fill="${SAGE}" ${o}/><path d="M24 9c-6 8-6 24 0 32m0-32c6 8 6 24 0 32M10 20c8 2 20 2 28 0" ${o} fill="none" opacity=".45"/>`],
  ['bokchoy', 'Bok choy', 'Veg', `<path d="M18 42c-2-10-2-16 0-22h12c2 6 2 12 0 22Z" fill="${CREAM}" ${o}/><path d="M18 22c-8-4-8-16 2-16 4 0 4 6 4 6s0-6 4-6c10 0 10 12 2 16Z" fill="${GREEN}" ${o}/>`],
  ['broccoli', 'Broccoli', 'Veg', `<path d="M20 42l2-14h4l2 14Z" fill="${SAGE}" ${o}/><circle cx="16" cy="20" r="8" fill="${DGREEN}" ${o}/><circle cx="32" cy="20" r="8" fill="${DGREEN}" ${o}/><circle cx="24" cy="13" r="8" fill="${DGREEN}" ${o}/>`],
  ['carrot', 'Carrot', 'Veg', `<path d="M14 18 36 40 30 14Z" fill="${ORANGE}" ${o}/><path d="M30 14l-2-8m2 8 6-6m-6 6 8 0" stroke="${DGREEN}" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M22 22l3-1m1 7 3-1" ${o} fill="none" opacity=".4"/>`],
  ['mushroom', 'Mushroom', 'Veg', `<path d="M6 24a18 14 0 0 1 36 0Z" fill="${TAN}" ${o}/><path d="M18 24v12a6 6 0 0 0 12 0V24" fill="${CREAM}" ${o}/>`],
  ['spinach', 'Spinach', 'Veg', `<path d="M24 42c-14-4-18-20-8-32 4 6 8 8 8 32Z" fill="${DGREEN}" ${o}/><path d="M24 42c14-4 18-20 8-32-4 6-8 8-8 32Z" fill="${GREEN}" ${o}/>`],
  ['pepper', 'Bell pepper', 'Veg', `<path d="M10 22c0-8 6-10 10-8 2-2 6-2 8 0 4-2 10 0 10 8 0 12-6 18-14 18S10 34 10 22Z" fill="${GOLD}" ${o}/><path d="M24 14V7" stroke="${DGREEN}" stroke-width="3.5" stroke-linecap="round"/>`],
  ['springonion', 'Spring onion', 'Veg', `<path d="M16 40l8-14 8 14" fill="${CREAM}" ${o}/><path d="M24 26 14 6m10 20 2-20m-2 20 12-18" stroke="${GREEN}" stroke-width="4" stroke-linecap="round"/>`],
  ['avocado', 'Avocado', 'Veg', `<path d="M24 6c-8 0-14 14-14 22a14 13 0 0 0 28 0C38 20 32 6 24 6Z" fill="${DGREEN}" ${o}/><path d="M24 12c-6 0-10 10-10 16a10 9 0 0 0 20 0c0-6-4-16-10-16Z" fill="#D6EBA8"/><circle cx="24" cy="29" r="5" fill="${BROWN}" ${o}/>`],
  ['cheese', 'Cheese', 'Dairy', `<path d="M6 32 40 14v20H6Z" fill="${GOLD}" ${o}/><path d="M6 32h34" ${o}/><circle cx="18" cy="28" r="2" fill="${TAN}"/><circle cx="30" cy="25" r="2.5" fill="${TAN}"/>`],
  ['milk', 'Milk', 'Dairy', `<path d="M16 14h16l4 6v20H12V20Z" fill="${WHITE}" ${o}/><path d="M17 8h14v6H17Z" fill="${BLUE}" ${o}/><path d="M12 26h24" ${o} opacity=".4"/>`],
  ['coconut', 'Coconut milk', 'Pantry', `<rect x="12" y="10" width="24" height="30" rx="4" fill="${CREAM}" ${o}/><path d="M12 16h24M12 34h24" ${o}/><circle cx="24" cy="25" r="5" fill="${BROWN}" ${o}/>`],
  ['curry', 'Curry paste', 'Pantry', `<path d="M12 16h24v20a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4Z" fill="${RED}" ${o}/><path d="M10 10h28v6H10Z" fill="${GOLD}" ${o}/>`],
];
const GROCERY = Object.fromEntries(G.map(([id, name, group, svg]) => [id, { id, name, group, svg }]));
const GROUPS = ['Protein', 'Veg', 'Carbs', 'Dairy', 'Pantry'];
const art = (id, cls = '') => `<svg class="ml-art ${cls}" viewBox="0 0 48 48" aria-hidden="true">${GROCERY[id]?.svg || ''}</svg>`;

// ── recipes: n = needed, x = nice to have. Pantry basics (oil, salt, sugar, soy and fish sauce) are assumed.
const R = [
  { id: 'kaijiao', name: 'Thai omelette on rice', from: 'Thai', min: 10, n: ['egg', 'rice'], x: ['springonion', 'chili'], s: ['Beat 3 eggs with a splash of fish sauce.', 'Pour into very hot oil so it puffs up.', 'Flip once, serve on rice with chili sauce.'] },
  { id: 'khaopad', name: 'Fried rice', from: 'Thai', min: 15, n: ['rice', 'egg', 'onion', 'garlic'], x: ['chicken', 'shrimp', 'pork', 'tomato', 'cucumber', 'lime'], s: ['Fry garlic and onion, add the meat if any.', 'Push aside, scramble the eggs.', 'Add day-old rice, soy and fish sauce, toss hot.', 'Serve with cucumber and lime.'] },
  { id: 'krapao', name: 'Pad kra pao', from: 'Thai', min: 15, n: ['basil', 'chili', 'garlic', 'rice'], any: ['chicken', 'pork', 'beef'], x: ['egg', 'onion'], s: ['Pound garlic and chili, fry until fragrant.', 'Add minced meat, oyster, soy and fish sauce, a pinch of sugar.', 'Toss in the basil off the heat.', 'Serve on rice with a crispy fried egg.'] },
  { id: 'tomyum', name: 'Tom yum goong', from: 'Thai', min: 20, n: ['shrimp', 'mushroom', 'lime', 'chili'], x: ['tomato', 'onion', 'milk'], s: ['Boil water with lemongrass and lime leaves if you have them.', 'Add mushrooms and shrimp, cook 3 minutes.', 'Off the heat: fish sauce, lime juice, crushed chili.'] },
  { id: 'greencurry', name: 'Green curry', from: 'Thai', min: 25, n: ['coconut', 'curry'], any: ['chicken', 'beef', 'tofu', 'fish'], x: ['basil', 'chili', 'rice', 'pepper'], s: ['Fry the paste in a little thick coconut milk.', 'Add the meat, then the rest of the coconut milk.', 'Simmer 10 minutes, season with fish sauce and sugar.', 'Basil at the end, serve with rice.'] },
  { id: 'massaman', name: 'Massaman curry', from: 'Thai', min: 45, n: ['coconut', 'curry', 'potato', 'onion'], any: ['chicken', 'beef'], x: ['rice'], s: ['Fry the paste in coconut milk.', 'Add the meat, potato and onion, then the rest of the milk.', 'Simmer until the potato is soft, about 30 minutes.'] },
  { id: 'padseeew', name: 'Pad see ew', from: 'Thai', min: 20, n: ['noodles', 'egg', 'garlic', 'broccoli'], any: ['chicken', 'pork', 'beef'], x: [], s: ['Fry garlic and the meat.', 'Add broccoli, then the noodles with dark and light soy.', 'Push aside, scramble the egg, toss together until charred.'] },
  { id: 'larb', name: 'Larb', from: 'Thai', min: 15, n: ['lime', 'chili', 'onion'], any: ['chicken', 'pork'], x: ['springonion', 'cabbage', 'cucumber', 'rice'], s: ['Cook minced meat in a splash of water.', 'Off the heat: fish sauce, lime, chili flakes, sliced onion.', 'Add herbs and toasted rice powder if you have it.', 'Eat with cabbage and sticky rice.'] },
  { id: 'cucsalad', name: 'Cucumber salad, som tam style', from: 'Thai', min: 10, n: ['cucumber', 'chili', 'lime', 'garlic'], x: ['tomato', 'shrimp'], s: ['Pound garlic and chili with a little sugar.', 'Add fish sauce and lime.', 'Bruise in the cucumber and tomato, taste and adjust.'] },
  { id: 'cabbage', name: 'Cabbage fried with fish sauce', from: 'Thai', min: 10, n: ['cabbage', 'garlic'], x: ['rice', 'pork'], s: ['Tear the cabbage into pieces.', 'Fry crushed garlic until golden.', 'Add cabbage on high heat, fish sauce and a pinch of sugar.'] },
  { id: 'tomjued', name: 'Clear soup with tofu and cabbage', from: 'Thai', min: 20, n: ['cabbage', 'tofu'], any: ['pork', 'chicken'], x: ['garlic', 'springonion', 'rice'], s: ['Boil stock or water with garlic.', 'Drop in small meatballs, then tofu and cabbage.', 'Season with soy sauce and pepper, top with spring onion.'] },
  { id: 'garlicshrimp', name: 'Garlic pepper shrimp', from: 'Thai', min: 15, n: ['shrimp', 'garlic'], x: ['chili', 'rice', 'cucumber'], s: ['Fry lots of chopped garlic until golden.', 'Add shrimp, black pepper, soy and oyster sauce.', 'Cook 2 to 3 minutes, serve on rice.'] },
  { id: 'steamfish', name: 'Steamed fish, ginger and spring onion', from: 'Cantonese', min: 20, n: ['fish', 'ginger', 'springonion'], x: ['rice', 'chili'], s: ['Steam the fish on ginger slices, 8 to 10 minutes.', 'Pour off the water, top with shredded ginger and spring onion.', 'Pour over sizzling oil, then light soy sauce.'] },
  { id: 'tomatoegg', name: 'Tomato and egg', from: 'Cantonese', min: 15, n: ['tomato', 'egg'], x: ['springonion', 'rice'], s: ['Scramble the eggs softly, set aside.', 'Cook the tomatoes down with a pinch of sugar and salt.', 'Fold the eggs back in, top with spring onion.'] },
  { id: 'bokchoy', name: 'Garlic bok choy', from: 'Cantonese', min: 8, n: ['bokchoy', 'garlic'], x: ['rice', 'mushroom'], s: ['Halve the bok choy.', 'Fry garlic, add bok choy and a splash of water.', 'Cover 1 minute, finish with oyster sauce.'] },
  { id: 'gingerchicken', name: 'Ginger and spring onion chicken', from: 'Cantonese', min: 30, n: ['chicken', 'ginger', 'springonion'], x: ['rice'], s: ['Poach the chicken gently until just cooked.', 'Chop ginger and spring onion finely, add salt.', 'Pour hot oil over them for the sauce, serve with rice.'] },
  { id: 'steamegg', name: 'Steamed egg', from: 'Cantonese', min: 15, n: ['egg'], x: ['springonion', 'shrimp', 'rice'], s: ['Beat 2 eggs with 1.5 times their volume of warm water and salt.', 'Strain into a bowl, cover.', 'Steam on low for 10 minutes, top with soy and spring onion.'] },
  { id: 'congee', name: 'Congee', from: 'Cantonese', min: 50, n: ['rice', 'ginger'], x: ['pork', 'chicken', 'egg', 'springonion', 'fish'], s: ['Simmer 1 part rice in 8 parts water with ginger.', 'Stir now and then until thick and silky, about 45 minutes.', 'Add sliced meat for the last 5 minutes, top with spring onion.'] },
  { id: 'beefbroc', name: 'Beef and broccoli', from: 'Cantonese', min: 20, n: ['beef', 'broccoli', 'garlic'], x: ['ginger', 'rice'], s: ['Slice the beef thin, coat in soy and a little cornstarch.', 'Sear the beef fast, set aside.', 'Fry garlic and broccoli, add oyster sauce, toss the beef back in.'] },
  { id: 'mapo', name: 'Mapo tofu', from: 'Sichuan', min: 20, n: ['tofu', 'garlic', 'chili'], x: ['pork', 'springonion', 'rice', 'ginger'], s: ['Fry minced pork with garlic, ginger and chili bean paste.', 'Add water and cubed tofu, simmer 5 minutes.', 'Thicken with cornstarch water, top with spring onion.'] },
  { id: 'chickensoup', name: 'Chicken noodle soup', from: 'Everyday', min: 30, n: ['chicken', 'noodles', 'carrot', 'onion'], x: ['springonion', 'garlic', 'ginger'], s: ['Simmer chicken with onion and carrot for 20 minutes.', 'Shred the chicken, season the broth.', 'Cook the noodles in it, top with spring onion.'] },
  { id: 'tofustir', name: 'Tofu vegetable stir-fry', from: 'Everyday', min: 20, n: ['tofu', 'garlic'], any: ['broccoli', 'carrot', 'pepper', 'mushroom', 'bokchoy'], x: ['rice'], s: ['Fry the tofu cubes until golden, set aside.', 'Fry garlic and the vegetables.', 'Add soy and oyster sauce, toss the tofu back in.'] },
  { id: 'beefnoodle', name: 'Beef noodle stir-fry', from: 'Everyday', min: 20, n: ['beef', 'noodles', 'onion'], x: ['pepper', 'garlic', 'broccoli'], s: ['Sear thin beef slices, set aside.', 'Fry onion and pepper, add the noodles and soy sauce.', 'Toss the beef back in.'] },
  { id: 'scallionbeef', name: 'Spring onion beef roll rice bowl', from: 'Korean', min: 25, n: ['beef', 'springonion', 'rice', 'garlic'], x: ['lime'], s: ['Mix two handfuls of finely chopped spring onion with 1 tbsp sesame oil, ½ tbsp minced garlic, 2 pinches of salt and 1 tsp white balsamic or lemon juice.', 'Simmer 50 ml water, 2 tbsp soy sauce, 2 tbsp mirin and 1 tsp sugar on medium-low for about 5 minutes until glossy.', 'Lay thin sirloin slices flat, add a spoon of the spring onion mix, roll up tight.', 'Sear the rolls seam side down until browned all over.', 'Set on hot rice and pour the soy sauce over.'] },
  { id: 'pomodoro', name: 'Tomato pasta', from: 'Italian', min: 20, n: ['pasta', 'tomato', 'garlic'], x: ['basil', 'cheese', 'onion'], s: ['Cook garlic gently in olive oil.', 'Add tomatoes, cook down 10 minutes, salt.', 'Toss with the pasta and some pasta water, basil and cheese on top.'] },
  { id: 'carbonara', name: 'Carbonara', from: 'Italian', min: 20, n: ['pasta', 'egg', 'cheese'], x: ['pork'], s: ['Crisp the pork (bacon or similar).', 'Mix egg yolks with grated cheese and black pepper.', 'Off the heat, toss hot pasta with the egg and a splash of pasta water.'] },
  { id: 'mushpasta', name: 'Creamy mushroom pasta', from: 'Italian', min: 20, n: ['pasta', 'mushroom', 'milk'], x: ['garlic', 'cheese', 'spinach', 'onion'], s: ['Brown the mushrooms well.', 'Add garlic, then milk and cheese, simmer to thicken.', 'Toss with pasta and spinach.'] },
  { id: 'hash', name: 'Potato and egg hash', from: 'Everyday', min: 25, n: ['potato', 'egg', 'onion'], x: ['pepper', 'cheese'], s: ['Dice potatoes small and fry until crisp.', 'Add onion and pepper.', 'Make wells, crack in eggs, cover until set.'] },
  { id: 'omelette', name: 'Spinach and mushroom omelette', from: 'Everyday', min: 10, n: ['egg', 'mushroom'], x: ['spinach', 'cheese', 'bread'], s: ['Fry mushrooms and wilt the spinach.', 'Pour in beaten eggs, cook gently.', 'Add cheese, fold and serve with toast.'] },
  { id: 'avotoast', name: 'Avocado toast with egg', from: 'Everyday', min: 10, n: ['bread', 'avocado'], x: ['egg', 'lime', 'chili', 'tomato'], s: ['Toast the bread.', 'Mash avocado with lime and salt.', 'Top with a fried or soft egg and chili.'] },
  { id: 'grilledcheese', name: 'Grilled cheese and tomato soup', from: 'Everyday', min: 25, n: ['bread', 'cheese', 'tomato'], x: ['onion', 'garlic', 'milk', 'basil'], s: ['Simmer tomatoes with onion and garlic 15 minutes, blend.', 'Fill bread with cheese, fry slowly until golden.', 'Dip and eat.'] },
];
const RECIPE = Object.fromEntries(R.map((r) => [r.id, r]));

// Score: every needed item counts; for `any`, one of the list counts as one need.
function score(r, have) {
  const needs = r.n.length + (r.any ? 1 : 0);
  const got = r.n.filter((k) => have.has(k)).length + (r.any && r.any.some((k) => have.has(k)) ? 1 : 0);
  const missing = r.n.filter((k) => !have.has(k));
  if (r.any && !r.any.some((k) => have.has(k))) missing.push(r.any[0]);
  const extra = r.x.filter((k) => have.has(k)).length;
  return { r, got, needs, missing, extra, pct: got / needs };
}
const ranked = (have) => R.map((r) => score(r, have)).filter((s) => s.got > 0).sort((a, b) => b.pct - a.pct || b.extra - a.extra || a.r.min - b.r.min);

// ── saved state (flat fields only) ──
const st = (ctx) => ctx.state('meals');
const basketOf = (ctx) => (Array.isArray(st(ctx).basket) ? st(ctx).basket : []).filter((k) => GROCERY[k]);
const shopOf = (ctx) => (Array.isArray(st(ctx).shop) ? st(ctx).shop : []).filter((k) => GROCERY[k]);
const isoDay = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
function weekDays(ctx) {
  const t = ctx.today(), mon = ctx.addDays(t, -((t.getDay() + 6) % 7) + (ctx.ui.mlWeek || 0) * 7);
  return Array.from({ length: 7 }, (_, i) => ctx.addDays(mon, i));
}

// ── view ──
function fridgeCard(ctx, basket) {
  const inB = new Set(basket);
  return `<section class="card ml-fridge">
    <h3>What's in the <em>kitchen</em></h3>
    <p class="small muted">Tap what you have. It drops into the basket.</p>
    ${GROUPS.map((g) => `<p class="ml-group">${g}</p><div class="ml-shelf">${G.filter((x) => x[2] === g).map(([id, name]) =>
      `<button class="ml-item ${inB.has(id) ? 'in' : ''}" data-act="ml-add" data-v="${id}" aria-pressed="${inB.has(id)}">${art(id)}<span>${name}</span></button>`).join('')}</div>`).join('')}
  </section>`;
}

function basketCard(ctx, basket) {
  return `<section class="card butter ml-basket-card">
    <div class="ml-head"><h3>Our <em>basket</em></h3>${basket.length ? `<button class="link small" data-act="ml-empty">Empty it</button>` : ''}</div>
    <div class="ml-basket" data-static data-k="ml-basket"></div>
    <p class="small muted ml-hint">${basket.length ? `${basket.length} thing${basket.length > 1 ? 's' : ''}. Tap one to take it out, or fling it around.` : 'Empty. Tap groceries to fill it.'}</p>
  </section>`;
}

function ideasCard(ctx, basket) {
  const have = new Set(basket), list = ranked(have).slice(0, 8);
  const open = ctx.ui.mlRecipe;
  return `<section class="card ml-ideas">
    <h3>You could <em>make</em></h3>
    ${!basket.length ? '<p class="small muted">Fill the basket to see ideas.</p>' : !list.length ? '<p class="small muted">Nothing matches yet. Add a few more things.</p>' : `<ul class="ml-recipes">${list.map((s) => recipeRow(ctx, s, open === s.r.id)).join('')}</ul>`}
  </section>`;
}

function recipeRow(ctx, s, open) {
  const { esc } = ctx, r = s.r, full = !s.missing.length;
  return `<li class="ml-recipe ${full ? 'full' : ''} ${open ? 'open' : ''}">
    <button class="ml-r-head" data-act="ml-recipe" data-v="${r.id}" aria-expanded="${open}">
      <span class="ml-r-arts">${[...r.n, ...(r.any ? [r.any.find((k) => s.missing.indexOf(k) < 0 && k) || r.any[0]] : [])].slice(0, 4).map((k) => art(k, s.missing.includes(k) ? 'miss' : '')).join('')}</span>
      <span class="ml-r-text"><b>${esc(r.name)}</b><small>${esc(r.from)} · ${r.min} min · ${full ? 'You have it all' : `Need ${s.missing.map((k) => GROCERY[k].name.toLowerCase()).join(', ')}`}</small></span>
    </button>
    ${open ? `<div class="ml-r-body">
      <ol>${r.s.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>
      ${r.any ? `<p class="small muted">Use any of: ${r.any.map((k) => GROCERY[k].name.toLowerCase()).join(', ')}.</p>` : ''}
      ${r.x.length ? `<p class="small muted">Nice with: ${r.x.map((k) => GROCERY[k].name.toLowerCase()).join(', ')}.</p>` : ''}
      <div class="ml-r-btns">
        ${dayPicker(ctx, r.id)}
        ${s.missing.length ? `<button class="btn ghost" data-act="ml-shop-add" data-v="${s.missing.join(',')}">Add ${s.missing.length} to buy</button>` : ''}
      </div>
    </div>` : ''}
  </li>`;
}

function dayPicker(ctx, rid) {
  const days = weekDays({ ...ctx, ui: { ...ctx.ui, mlWeek: 0 } });
  const t = isoDay(ctx.today());
  return `<label class="ml-plan-pick">Plan for <select data-ml-plan="${rid}">
    <option value="">Pick a day</option>
    ${[...days, ...days.map((d) => ctx.addDays(d, 7))].filter((d) => isoDay(d) >= t).map((d) => `<option value="${isoDay(d)}">${d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</option>`).join('')}
  </select></label>`;
}

function weekCard(ctx) {
  const { esc } = ctx, s = st(ctx), days = weekDays(ctx), t = isoDay(ctx.today());
  return `<section class="card blue ml-week">
    <div class="ml-head"><h3>Dinners this <em>week</em></h3>
      <span class="ml-week-nav"><button class="icon-btn" data-act="ml-week" data-v="-1" aria-label="Previous week">‹</button><button class="icon-btn" data-act="ml-week" data-v="1" aria-label="Next week">›</button></span></div>
    <ul class="ml-days">${days.map((d) => { const k = isoDay(d), r = RECIPE[s[`d${k}`]];
      return `<li class="${k === t ? 'today' : ''}"><span class="ml-dow">${d.toLocaleDateString(undefined, { weekday: 'short' })}<small>${d.getDate()}</small></span>
        ${r ? `<button class="ml-day-r" data-act="ml-recipe" data-v="${r.id}">${art(r.n[0])}<b>${esc(r.name)}</b></button><button class="x" data-act="ml-unplan" data-v="${k}" aria-label="Remove">✕</button>`
          : `<span class="muted small ml-day-empty">Nothing yet</span>`}</li>`; }).join('')}</ul>
  </section>`;
}

function shopCard(ctx) {
  const shop = shopOf(ctx);
  return `<section class="card ml-shop">
    <div class="ml-head"><h3>To <em>buy</em></h3>${shop.length ? `<span class="small muted">${shop.length}</span>` : ''}</div>
    ${shop.length ? `<ul class="ml-shop-list">${shop.map((k) => `<li><button class="check" data-act="ml-bought" data-v="${k}" aria-label="Bought"></button>${art(k)}<span>${GROCERY[k].name}</span><button class="x" data-act="ml-shop-del" data-v="${k}" aria-label="Remove">✕</button></li>`).join('')}</ul>
      <p class="small muted">Tick it when bought: it goes into the basket.</p>` : '<p class="small muted">Open a meal idea and tap "Add to buy".</p>'}
  </section>`;
}

export function view(ctx) {
  const basket = basketOf(ctx);
  return `<div class="ml">
    <div class="ml-cols">
      <div class="ml-main">${basketCard(ctx, basket)}${ideasCard(ctx, basket)}${fridgeCard(ctx, basket)}</div>
      <div class="ml-side">${weekCard(ctx)}${shopCard(ctx)}</div>
    </div>
  </div>`;
}

// ── basket physics: circles, gravity, walls and a little bounce. Bodies are DOM nodes. ──
const R0 = 26, GRAV = 1800, BOUNCE = 0.35, FRICTION = 0.985;
let world = null;
function makeWorld(host, ctx) {
  const w = { host, bodies: new Map(), raf: 0, last: 0, drag: null, ctx };
  host.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('.ml-body'); if (!el) return;
    const b = w.bodies.get(el.dataset.id); if (!b) return;
    e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch { /* synthetic events */ }
    const r = host.getBoundingClientRect();
    w.drag = { b, sx: e.clientX, sy: e.clientY, moved: false, px: e.clientX - r.left, py: e.clientY - r.top, t: performance.now() };
    b.held = true; wake(w);
  });
  host.addEventListener('pointermove', (e) => {
    const d = w.drag; if (!d) return;
    const r = host.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, now = performance.now();
    if (Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > 6) d.moved = true;
    const dt = Math.max(0.008, (now - d.t) / 1000);
    d.b.vx = (x - d.px) / dt; d.b.vy = (y - d.py) / dt;
    d.b.x = x; d.b.y = y; d.px = x; d.py = y; d.t = now;
  });
  const up = () => {
    const d = w.drag; if (!d) return;
    w.drag = null; d.b.held = false;
    if (!d.moved) { remove(w.ctx, d.b.id); return; }
    d.b.vx = Math.max(-2500, Math.min(2500, d.b.vx)); d.b.vy = Math.max(-2500, Math.min(2500, d.b.vy));
    wake(w);
  };
  host.addEventListener('pointerup', up);
  host.addEventListener('pointercancel', up);
  return w;
}
function remove(ctx, id) {
  ctx.setState('meals', { basket: basketOf(ctx).filter((k) => k !== id) });
}
function wake(w) {
  if (w.raf) return;
  w.last = performance.now();
  const tick = (now) => {
    const dt = Math.min(0.033, (now - w.last) / 1000); w.last = now;
    const moving = step(w, dt);
    draw(w);
    w.raf = moving || w.drag ? requestAnimationFrame(tick) : 0;
  };
  w.raf = requestAnimationFrame(tick);
}
function step(w, dt) {
  const W = w.host.clientWidth, H = w.host.clientHeight, bs = [...w.bodies.values()];
  let moving = false;
  for (let sub = 0; sub < 3; sub++) {
    const h = dt / 3;
    for (const b of bs) {
      if (b.held) continue;
      b.vy += GRAV * h; b.x += b.vx * h; b.y += b.vy * h; b.a += (b.vx * h) / R0;
      if (b.y > H - R0) { b.y = H - R0; b.vy *= -BOUNCE; b.vx *= 0.9; }
      if (b.x < R0) { b.x = R0; b.vx *= -BOUNCE; }
      if (b.x > W - R0) { b.x = W - R0; b.vx *= -BOUNCE; }
      if (b.y < R0 && b.vy < 0 && !b.entering) { b.y = R0; b.vy *= -BOUNCE; }
      if (b.y > R0) b.entering = false;
    }
    for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) {
      const a = bs[i], b = bs[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01, min = R0 * 2;
      if (d >= min) continue;
      const nx = dx / d, ny = dy / d, push = (min - d) / 2;
      if (!a.held) { a.x -= nx * push; a.y -= ny * push; }
      if (!b.held) { b.x += nx * push; b.y += ny * push; }
      const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
      if (rel < 0) {
        const imp = -(1 + BOUNCE) * rel / 2;
        if (!a.held) { a.vx -= imp * nx; a.vy -= imp * ny; }
        if (!b.held) { b.vx += imp * nx; b.vy += imp * ny; }
      }
    }
  }
  for (const b of bs) {
    b.vx *= FRICTION;
    if (Math.abs(b.vx) > 8 || Math.abs(b.vy) > 30) moving = true;
  }
  return moving;
}
function draw(w) {
  for (const b of w.bodies.values()) b.el.style.transform = `translate(${b.x - R0}px, ${b.y - R0}px) rotate(${b.a}rad)`;
}
function settle(w) { for (let i = 0; i < 240; i++) step(w, 1 / 60); draw(w); }

export function mount(ctx) {
  lastCtx = ctx;
  const host = document.querySelector('.ml-basket');
  if (!host) { if (world) { cancelAnimationFrame(world.raf); world = null; } return; }
  if (!world || world.host !== host) { if (world) cancelAnimationFrame(world.raf); world = makeWorld(host, ctx); }
  world.ctx = ctx;
  const want = basketOf(ctx), W = host.clientWidth || 300;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  for (const [id, b] of world.bodies) if (!want.includes(id)) { b.el.remove(); world.bodies.delete(id); }
  const fresh = [];
  want.forEach((id, i) => {
    if (world.bodies.has(id)) return;
    const el = document.createElement('span');
    el.className = 'ml-body'; el.dataset.id = id; el.title = GROCERY[id].name;
    el.innerHTML = art(id);
    host.appendChild(el);
    const b = { id, el, x: R0 + ((i * 67 + 40) % Math.max(1, W - 2 * R0)), y: -R0 - fresh.length * 40, vx: (Math.random() - 0.5) * 120, vy: 0, a: (Math.random() - 0.5) * 0.6, held: false, entering: true };
    world.bodies.set(id, b); fresh.push(b);
  });
  if (!fresh.length) { draw(world); return; }
  // First load (or reduced motion): place everything at rest. Later taps fall in.
  if (calm || world.bodies.size === fresh.length && !world.started) settle(world);
  else wake(world);
  world.started = true;
}

export function act(name, el, ctx) {
  const v = el.dataset.v, s = st(ctx);
  switch (name) {
    case 'ml-add': {
      const b = basketOf(ctx);
      ctx.setState('meals', { basket: b.includes(v) ? b.filter((k) => k !== v) : [...b, v] });
      return true;
    }
    case 'ml-empty': ctx.setState('meals', { basket: [] }); return true;
    case 'ml-recipe': ctx.setUI({ mlRecipe: ctx.ui.mlRecipe === v ? null : v }); return true;
    case 'ml-week': ctx.setUI({ mlWeek: (ctx.ui.mlWeek || 0) + Number(v) }); return true;
    case 'ml-unplan': ctx.setState('meals', { [`d${v}`]: '' }); return true;
    case 'ml-shop-add': {
      const add = v.split(',').filter((k) => GROCERY[k]), cur = shopOf(ctx);
      ctx.setState('meals', { shop: [...cur, ...add.filter((k) => !cur.includes(k))] });
      ctx.toast(`Added ${add.length} to buy`);
      return true;
    }
    case 'ml-shop-del': ctx.setState('meals', { shop: shopOf(ctx).filter((k) => k !== v) }); return true;
    case 'ml-bought': {
      const b = basketOf(ctx);
      ctx.setState('meals', { shop: shopOf(ctx).filter((k) => k !== v), basket: b.includes(v) ? b : [...b, v] });
      return true;
    }
  }
  return false;
}

// The day picker is a <select>, so it saves on change.
let lastCtx = null;
document.addEventListener('change', (e) => {
  const sel = e.target;
  if (!sel.matches?.('[data-ml-plan]') || !sel.value || !lastCtx) return;
  lastCtx.setState('meals', { [`d${sel.value}`]: sel.dataset.mlPlan });
  lastCtx.toast(`Planned for ${new Date(sel.value + 'T12:00').toLocaleDateString(undefined, { weekday: 'long' })}`);
});
