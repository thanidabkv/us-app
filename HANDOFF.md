# Us: handoff notes

"Us" is our couple app: a PWA with Mochi the pet monkey, lists, a shared book, This or That, and more.

- **Live site:** https://thanidabkv.github.io/us-app
- **Code:** GitHub repo `thanidabkv/us-app`. GitHub Pages publishes the `main` branch, so whatever is on `main` is live a minute or two after a push.
- **Sync:** Firebase project `us-app-e4b5d` (Firestore). `config.js` is meant to be public. The data is protected by the Firestore rules, which only let our two accounts in.

## 1. Get set up

1. Accept the GitHub collaborator invite (check your email or github.com/notifications).
2. Install **GitHub Desktop**, then choose **File → Clone repository → thanidabkv/us-app**.
3. Optional: open the folder in **Claude Code** (the desktop app's Code tab) and ask it for changes in plain words. That's how all of this was built.

## 2. Try changes on your computer before they go live

The app is plain HTML/CSS/JS with no build step. From the project folder:

```bash
python3 -m http.server 8792
```

Then open http://localhost:8792.

**Careful:** with the normal `config.js`, the local copy talks to our **real** synced data. To experiment safely, temporarily change `export const firebaseConfig = {...}` to `export const firebaseConfig = null;`. That saves only in your browser. **Don't commit that change.**

## 3. Publish

In GitHub Desktop: write a summary, click **Commit to main**, then click **Push origin**. The site updates within a couple of minutes. If the phone still shows the old version, close and reopen the app (it caches).

## Where things are

| File | What it does |
| --- | --- |
| `index.html` | App shell |
| `app.js` | All screens, actions, and Mochi's care logic (feed menu `FOODS`, reactions `reactionFor`, idle face `faceFor`) |
| `art.js` | Mochi's drawing: picture plus doodle faces (`doodleFace`), outfits (`OUTFIT_ART`), props like the heart/confetti/banana hat (`propSVG`), the hug card (`kissSVG`), food icons |
| `store.js` | Saving and Firebase sync |
| `gacha.js` | Date gacha: Syracuse + NYC neighbourhoods, travel times, the picker. It is switched off (Home shows Roll a date instead; `gachaOn` in app.js). To try it early on one phone, run `localStorage.setItem('us:gacha-preview', 1)` in the console |
| `styles.css` | Look and theme (yellow theme for Lumi = `[data-theme="p1"]`). Motion (tab pill, tick pop, sheet close, press feedback) is at the end, adapted from open-ui examples 1975833472, 1548189896 and 1316930259 (MIT, github.com/21ar/open-ui) |
| `stickers.js`, `map.js` | Stickers and map |
| `planner/` | Pages moved from the 2027 planner hub (2027 plan, Skills, Languages). Each module renders from Firestore meta docs `h27-*`; the content is imported once from Settings → Import from hub and is never in this repo. Social moved to its own Claude artifact; Odyssey was removed; Side hustle became a one-page Claude artifact and a Plan project. `workout.js` is the exception: a generic shared 3-day plan kept in the file itself, with gym, dumbbell and bodyweight versions and weekly sets per muscle |
| What to post | Settings → Import posting plan reads `posting-plan.json` from Idea Dump (`type: "us-posting-plan"`). Saved in meta doc `posting` as one JSON text field with `owner`; the card on Today and the posts on the week view show only on the owner's phone. The plan lives in Firestore, never in this repo |
| Meals | `planner/meals.js` + `meals.css`, a page in the 2027 group. Tap groceries into a basket with home-made gravity (no library), get dinner ideas from about 30 built-in recipes, plan dinners for the week, keep a to-buy list. Saved as flat fields in meta `h27-meals-st` (`basket`, `shop`, `d<YYYY-MM-DD>`). Idea from an Instagram reel by jenhavn (instagram.com/p/DgqeM64Nf0H); drawings and code are our own |
| `lang/` | Language course lessons (generic learning material) |
| `sw.js`, `manifest.json`, `icons/` | Installable-app bits |
| `assets/` | Mochi sprites (`mochi-px`, `mochi2-px`, `hug2-px`) and food sprites (`food-*.webp`) |
| `tools/art/` | Scripts that make those sprites (see below) |

### Mochi's art

- **Stages:** baby is the small Mochi in an eggshell, kid is the small Mochi, grown-up is the big Mochi.
- **Faces:** drawn on top of the picture in `art.js`. Moods: `happy, okay, sad, cry, sleep, joy, look, love, squee, content, wink, yum, drool, chill, smart`.
- **Sprites:** to change ears, tail, colors or pixel size, edit the scripts in `tools/art/`, then run:

```bash
pip3 install pillow numpy
```

```bash
sh tools/art/build.sh
```

It rebuilds everything in `assets/` from the smooth originals in `tools/art/src/`. Check images land in `tools/art/preview/`.

## Ideas / not done yet

- Food is pixel sprites drawn in code. A Gemini-made realistic food set was considered but not used.
- Don't add other people's photos (e.g. Pinterest) to the repo. It's public.
- `firestore.rules` is deliberately **not** in the repo. Ask Lumi if you need to change who can sign in.
