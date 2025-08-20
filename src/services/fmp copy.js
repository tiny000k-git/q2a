// src/services/fmp.js
const BASE = 'https://financialmodelingprep.com/api';
const API_KEY = "VKJ4KCOtqNtAXwH1FXKQHKluhJFwjSmM"
//const API_KEY = import.meta.env.VITE_FMP_API_KEY; // put your key in .env as VITE_FMP_API_KEY=...

function buildUrl(path, params = {}) {
  const url = new URL(BASE + path);
  Object.entries({ ...params, apikey: API_KEY }).forEach(([k, v]) => {
    if (v !== undefined && v !== null) url.searchParams.set(k, v);
  });
  return url.toString();
}

async function getJson(path, params = {}) {
  const r = await fetch(buildUrl(path, params));
  if (!r.ok) {
    const text = await r.text().catch(() => '');
    throw new Error(`HTTP ${r.status} ${r.statusText}${text ? `: ${text}` : ''}`);
  }
  return r.json();
}

// --- Public API ---
// Quote (price, change, etc.)
export async function getQuote(symbol) {
  const js = await getJson(`/v3/quote/${encodeURIComponent(symbol)}`);
  return Array.isArray(js) ? js[0] ?? null : js;
}

// Ratios TTM (contains P/E and a lot more)
export async function getRatiosTTM(symbol) {
  const js = await getJson(`/v3/ratios-ttm/${encodeURIComponent(symbol)}`);
  return Array.isArray(js) ? js[0] ?? null : js;
}

// Company profile (name, sector, website, etc.)
export async function getProfile(symbol) {
  const js = await getJson(`/v3/profile/${encodeURIComponent(symbol)}`);
  return Array.isArray(js) ? js[0] ?? null : js;
}

// Optional: news
export async function getNews(symbol, limit = 5) {
  return getJson(`/v3/stock_news`, { tickers: symbol, limit });
}
