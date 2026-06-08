/**
 * PitStop — Cloudflare Edge Proxy Worker
 * =======================================
 * Deploy this worker once to your free Cloudflare account.
 * It acts as your personal F1 live-timing gateway, handling:
 *
 *   1. Session discovery  — fetches SessionInfo.json to get the dynamic path
 *   2. Parallel fetch     — concurrently pulls TimingData, TimingAppData, TrackStatus
 *   3. BOM stripping      — removes hidden UTF-8 BOM characters (F1 CDN quirk)
 *   4. Tyre merge         — deep-merges the last stint compound/age into TimingData.Lines
 *   5. CORS              — returns Access-Control-Allow-Origin: * for the mobile app
 *
 * ─── Quick Deploy ────────────────────────────────────────────────────────────
 *   npx wrangler deploy
 *
 * ─── Local Dev ───────────────────────────────────────────────────────────────
 *   npx wrangler dev --host 0.0.0.0
 *
 * @see https://developers.cloudflare.com/workers/
 */

const F1_CDN_BASE    = 'https://livetiming.formula1.com/static';
const SESSION_INFO   = `${F1_CDN_BASE}/SessionInfo.json`;

/** Desktop User-Agent — required to bypass Akamai bot-detection on the F1 CDN */
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin':  '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Content-Type':                 'application/json',
};

// ── Helpers ───────────────────────────────────────────────────────────────────

/** Strip the hidden UTF-8 BOM that the F1 CDN silently prepends to JSON files */
const stripBOM = (text) => text.replace(/^\uFEFF/, '');

/**
 * Fetch a URL with the desktop User-Agent.
 * Returns { ok, status, text } — never throws.
 */
const cdnFetch = async (url) => {
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': UA, 'Accept': '*/*' },
    });
    const text = await res.text();
    return { ok: res.ok, status: res.status, text };
  } catch (e) {
    return { ok: false, status: 0, text: '' };
  }
};

/**
 * Safely parse JSON after stripping BOM.
 * Returns `fallback` on any error.
 */
const safeParse = (text, fallback = null) => {
  try {
    return JSON.parse(stripBOM(text));
  } catch {
    return fallback;
  }
};

// ── Session Discovery ─────────────────────────────────────────────────────────

/**
 * Fetch SessionInfo.json and extract the dynamic `Path` string.
 * The path looks like: "2024/2024-05-26_Monaco_Grand_Prix/2024-05-26_Race/"
 * Falls back to "" (root of the static folder) if anything fails.
 */
const discoverSessionPath = async () => {
  const { ok, text } = await cdnFetch(SESSION_INFO);
  if (!ok) return '';
  const info = safeParse(text, {});
  // The CDN path has a trailing slash; we preserve it
  return typeof info?.Path === 'string' ? info.Path : '';
};

// ── Tyre Merge ────────────────────────────────────────────────────────────────

/**
 * Extracts the most-recent tyre stint for every driver from TimingAppData
 * and merges Compound + TireAge into the matching TimingData.Lines entry.
 *
 * TimingAppData.Lines structure (per driver):
 *   { "1": { "Stints": { "0": { "Compound": "SOFT", "TotalLaps": 5, ... }, ... } } }
 *
 * We take the entry with the highest numeric key = current stint.
 */
const mergeTyreData = (timingLines, appLines) => {
  if (!appLines || typeof appLines !== 'object') return timingLines;

  for (const [driverNum, appEntry] of Object.entries(appLines)) {
    const stints = appEntry?.Stints;
    if (!stints || typeof stints !== 'object') continue;

    // Find the last stint (highest numeric key)
    const stintKeys = Object.keys(stints).map(Number).sort((a, b) => a - b);
    if (stintKeys.length === 0) continue;
    const lastStint = stints[stintKeys[stintKeys.length - 1]];
    if (!lastStint) continue;

    // Ensure the driver exists in timing lines
    if (!timingLines[driverNum]) timingLines[driverNum] = {};

    if (lastStint.Compound)   timingLines[driverNum].Compound = lastStint.Compound;
    if (lastStint.TotalLaps !== undefined) timingLines[driverNum].TireAge = lastStint.TotalLaps;
    // Some F1 feeds use "New" to indicate a fresh tyre set
    if (lastStint.New !== undefined) timingLines[driverNum].TyreNew = lastStint.New;
  }

  return timingLines;
};

// ── Main Handler ──────────────────────────────────────────────────────────────

export default {
  async fetch(request) {
    // ── CORS Pre-flight ──────────────────────────────────────────────────────
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    // ── Health Check Endpoint ────────────────────────────────────────────────
    const url = new URL(request.url);
    if (url.pathname === '/ping' || url.searchParams.has('ping')) {
      return new Response(
        JSON.stringify({ ok: true, message: 'PitStop Proxy is alive!' }),
        { status: 200, headers: CORS_HEADERS }
      );
    }

    // ── 1. Discover session path ─────────────────────────────────────────────
    const sessionPath = await discoverSessionPath();
    const pathBase    = `${F1_CDN_BASE}/${sessionPath}`;

    // ── 2. Parallel fetch of the three timing endpoints ──────────────────────
    const [timingRes, appRes, statusRes] = await Promise.all([
      cdnFetch(`${pathBase}TimingData.json`),
      cdnFetch(`${pathBase}TimingAppData.json`),
      cdnFetch(`${pathBase}TrackStatus.json`),
    ]);

    // ── 3. Handle 404 on TimingData — session not live ───────────────────────
    if (!timingRes.ok || timingRes.status === 404) {
      return new Response(
        JSON.stringify({ isLive: false, Lines: {} }),
        { status: 200, headers: CORS_HEADERS }
      );
    }

    // ── 4. Parse all three payloads ──────────────────────────────────────────
    const timingData = safeParse(timingRes.text,  { Lines: {} });
    const appData    = safeParse(appRes.text,     { Lines: {} });
    const statusData = safeParse(statusRes.text,  { Status: '0', Message: '' });

    // TimingData.Lines can be nested under a "Lines" key or be the root
    let timingLines = timingData?.Lines ?? timingData ?? {};

    // ── 5. Merge tyre data into timing lines ─────────────────────────────────
    const appLines = appData?.Lines ?? appData ?? {};
    timingLines = mergeTyreData(timingLines, appLines);

    // ── 6. Extract track status ──────────────────────────────────────────────
    // TrackStatus.json: { "Status": "1", "Message": "AllClear" }
    // Status codes: 1=AllClear, 2=Yellow, 4=SafetyCar, 5=Red, 6=VSC, 7=VSCEnd
    const trackStatus = String(statusData?.Status ?? statusData?.status ?? '0');

    // ── 7. Build and return final payload ────────────────────────────────────
    const payload = {
      isLive:       true,
      trackStatus,
      trackMessage: String(statusData?.Message ?? statusData?.message ?? ''),
      Lines:        timingLines,
    };

    return new Response(JSON.stringify(payload), {
      status: 200,
      headers: CORS_HEADERS,
    });
  },
};
