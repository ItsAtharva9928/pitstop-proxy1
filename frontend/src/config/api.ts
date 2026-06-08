/**
 * API Configuration — PitStop BYOP (Bring Your Own Proxy)
 *
 * The Worker URL is no longer a compile-time constant.
 * Users supply their own deployed Cloudflare Worker URL via the in-app
 * onboarding screen. It is persisted in Zustand → AsyncStorage.
 *
 * To develop locally:
 *   1. Run: npx wrangler dev --host 0.0.0.0
 *   2. Open the app → Setup screen → paste http://YOUR_LAN_IP:8787
 */

/** How often to poll the worker (ms) */
export const POLL_INTERVAL_MS = 3_000;

/** Jolpica (Ergast mirror) base URL — automatically uses current season */
export const JOLPICA_BASE = 'https://api.jolpi.ca/ergast/f1';

/** Returns the current F1 season year */
export const getCurrentSeason = (): number => new Date().getFullYear();
