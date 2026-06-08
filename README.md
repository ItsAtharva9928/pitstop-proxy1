<div align="center">

# 🏎 PitStop

**Real-time F1 live timing on your Android phone — powered by your own private edge proxy.**

[![Deploy to Cloudflare Workers](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/ItsAtharva9928/PitStop)
&nbsp;
![License](https://img.shields.io/badge/license-MIT-blue)
![Platform](https://img.shields.io/badge/platform-Android-green)
![Built with Expo](https://img.shields.io/badge/built%20with-Expo-000020?logo=expo)

</div>

---

## What is PitStop?

PitStop is an open-source React Native companion app that delivers **live F1 telemetry** — positions, gaps, tyre compounds, safety car alerts, and driver events — directly to your phone during race weekends.

It uses a **"Bring Your Own Proxy" (BYOP) architecture**: you deploy one free Cloudflare Worker (takes ~30 seconds), and the app connects to it. Your data travels directly from the F1 timing CDN to your device — **PitStop's servers are never in the loop**.

---

## How It Works

```
┌──────────────┐          HTTPS            ┌──────────────────────────────┐
│  PitStop App │ ─────────────────────────▶ │  Your Cloudflare Worker      │
│  (Android)   │                            │  (Free, runs on 300+ PoPs)   │
└──────────────┘                            └──────────────┬───────────────┘
                                                           │  Promise.all()
                                          ┌────────────────┼────────────────┐
                                          ▼                ▼                ▼
                                  SessionInfo.json  TimingData.json  TimingAppData.json
                                  TrackStatus.json
                                          │
                                  livetiming.formula1.com (Akamai CDN)
```

### What the Worker Does

The Cloudflare Worker solves two critical problems with the F1 timing CDN:

| Problem | Solution |
|---|---|
| **UTF-8 BOM encoding bug** | Every JSON file from the F1 CDN is silently prepended with a hidden `\uFEFF` byte-order mark character that breaks standard `JSON.parse()`. The Worker strips it with `.replace(/^\uFEFF/, '')` before parsing. |
| **Akamai bot-detection firewall** | Direct fetch requests from mobile clients are blocked by Akamai's CDN rules. The Worker always sends a desktop `User-Agent` header, which bypasses this check. |

Then it:
1. Discovers the active session path from `SessionInfo.json`
2. Fetches `TimingData`, `TimingAppData`, and `TrackStatus` **in parallel** via `Promise.all()`
3. Deep-merges the current tyre compound and age (last element of each driver's `Stints` array) into `TimingData.Lines`
4. Returns a single clean `{ isLive, trackStatus, Lines }` payload with CORS headers

---

## Deploy the Worker

You have **three ways** to deploy your personal gateway:

### ① One-Click (Recommended — ~30 seconds, no terminal)

[![Deploy to Cloudflare Workers](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/ItsAtharva9928/PitStop)

1. Click the button above
2. Authorize Cloudflare to access your GitHub account
3. Click **Deploy**
4. Copy the generated `*.workers.dev` URL

### ② CLI Deploy (Advanced)

Requires [Node.js](https://nodejs.org) and a [Cloudflare account](https://dash.cloudflare.com/sign-up).

```bash
# 1. Clone the repo
git clone https://github.com/ItsAtharva9928/PitStop
cd PitStop

# 2. Install Wrangler (Cloudflare's CLI)
npm install -g wrangler

# 3. Authenticate
npx wrangler login

# 4. Deploy
npx wrangler deploy
```

Your Worker URL will be printed after deployment:
```
Published pitstop-proxy (X.XX sec)
  https://pitstop-proxy.YOUR_SUBDOMAIN.workers.dev
```

### ③ In-App Setup (First Launch)

On first launch, PitStop displays the **Setup Gateway** screen. Paste your Worker URL into the field, tap **Connect**, and the app will test and save the endpoint automatically.

You can also change or update your Worker URL anytime via **Settings → Gateway → Change**.

---

## Getting Started (App Development)

```bash
# Clone the repo
git clone https://github.com/ItsAtharva9928/PitStop

# Install app dependencies
cd PitStop/frontend
npm install

# Start the development server
npm start

# Run on Android (physical device or emulator)
npm run android
```

> **Local Worker dev**: Run `npx wrangler dev --host 0.0.0.0` from the repo root, then paste `http://YOUR_LAN_IP:8787` in the app's Setup screen.

---

## Tech Stack

| Layer | Technology |
|---|---|
| **App Framework** | React Native + Expo SDK 56 |
| **State Management** | Zustand 5 + AsyncStorage persistence |
| **Styling** | NativeWind (Tailwind CSS) |
| **Notifications** | expo-notifications (local, no push server) |
| **Data Gateway** | Cloudflare Workers (edge runtime) |
| **Historical Data** | Jolpica / Ergast F1 API |

---

## Features

- 🏁 **Live Race Leaderboard** — positions, gaps, tyre compounds, age, and pit status
- 🚩 **Flag Alerts** — instant local notifications for Red Flag, Safety Car, Virtual Safety Car, and VSC Ending
- ⛔ **Driver Alerts** — notifications when a driver retires or DNFs
- 🎨 **Accent Color Themes** — pick from team palettes (Ferrari, McLaren, Mercedes, etc.) or enter a custom hex
- ⭐ **Favourite Driver** — highlighted leaderboard row with pit lane alerts
- 🔔 **Pit Lane Alerts** — notified when your favourite driver enters or exits the pits
- 🔒 **BYOP Privacy** — your Worker URL is saved locally only; PitStop has no backend

---

## Project Structure

```
PitStop/
├── worker.js                    ← Cloudflare Worker (deploy this)
├── wrangler.toml                ← Worker config
└── frontend/
    ├── App.tsx                  ← Root component + onboarding gate
    └── src/
        ├── config/api.ts        ← Constants (poll interval, Jolpica base)
        ├── features/
        │   ├── setup/           ← ProxySetupView (onboarding + edit)
        │   ├── leaderboard/     ← Live timing tower
        │   ├── settings/        ← Settings + accent picker
        │   ├── standings/       ← Driver & constructor standings
        │   ├── schedule/        ← Race calendar
        │   └── circuits/        ← Track maps + weather
        ├── store/
        │   ├── settingsStore.ts ← Persistent settings (incl. proxyUrl)
        │   ├── raceStore.ts     ← Live session state
        │   └── providers/
        │       └── PollingProvider.ts  ← 3s poll loop
        └── hooks/
            └── usePushNotifications.ts ← Local alert engine
```

---

## Contributing

Pull requests are welcome! Please open an issue first for any significant changes.

1. Fork the repo
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m 'feat: add my feature'`
4. Push to the branch: `git push origin feature/my-feature`
5. Open a Pull Request

---

## Legal Disclaimer

> **PitStop is an independent, unofficial fan project and is not affiliated with, endorsed by, or in any way connected to Formula 1, Formula One Management Ltd. (FOM), the Fédération Internationale de l'Automobile (FIA), or any Formula 1 team.**
>
> "Formula 1", "F1", the F1 logo, "Formula One", and related trademarks are registered trademarks of Formula One Licensing B.V. All team names, driver names, and logos are the property of their respective owners.
>
> PitStop accesses publicly available data from the F1 live timing CDN (livetiming.formula1.com) solely for non-commercial, personal fan use. No data is re-distributed or stored by PitStop's developers. Users are solely responsible for the use of their own deployed Cloudflare Worker and must comply with Formula One Management's Terms of Service.

---

## License

[MIT](./frontend/LICENSE) © 2026 PitStop Contributors
