# iPhone calendar relay

Browsers can't read an iCloud calendar link directly, so this small Cloudflare Worker fetches it and hands it only to the Us app. The calendar link and the password are kept as Worker secrets, so neither goes into this public repo.

## Setup (once, about 10 minutes)

1. On the iPhone: Calendar → Calendars → (i) next to the calendar → turn on **Public Calendar** → Share Link → Copy Link.
2. Create a free Cloudflare account at https://dash.cloudflare.com/sign-up.
3. In Terminal, in this folder:
   ```bash
   cd ~/Documents/us-app/relay
   npx wrangler login
   npx wrangler deploy
   ```
   `deploy` prints the Worker address, e.g. `https://us-calendar.<name>.workers.dev`.
4. Add the two secrets (each command asks for the value):
   ```bash
   npx wrangler secret put ICS_URL
   npx wrangler secret put US_KEY
   ```
   ICS_URL is the link from step 1. US_KEY is any password you choose.
5. In Us: Settings → iPhone calendar → paste the Worker address and the password. Events then show in the week view and the Today card, on both phones.

Anyone with the Public Calendar link itself can read that calendar, so don't share the link. The app only ever sees the Worker address and password.
