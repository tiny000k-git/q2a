// src/services/fmp.js
const BASE = 'https://financialmodelingprep.com/api/v3';

// Read from Vite/Quasar env; fall back to "demo" so dev doesn’t hard-fail
const RAW_KEY =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_FMP_KEY) ||
  (typeof process !== 'undefined' && process.env?.VITE_FMP_KEY) ||
  '';
export const FMP_KEY = (RAW_KEY && String(RAW_KEY).trim()) || 'demo';
if (FMP_KEY === 'demo') {
  // eslint-disable-next-line no-console
  console.warn('[FMP] Using DEMO key. Add VITE_FMP_KEY in .env for your own quota.');
}

function buildUrl(endpoint, params = {}) {
  const ep = String(endpoint).replace(/^\//, '');
  const url = new URL(`${BASE}/${ep}`);
  const q = new URLSearchParams({ ...params, apikey: FMP_KEY });
  url.search = `?${q.toString()}`;
  return url.toString();
}

export async function getJson(endpoint, params = {}) {
  const url = buildUrl(endpoint, params);
  const res = await fetch(url);
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    console.error('[FMP]', res.status, url, text);
    throw new Error(`FMP ${res.status}: ${text || res.statusText}`);
  }
  return res.json();
}

export function getDailyOHLC(symbol, timeseries = 252) {
  return getJson(`/historical-price-full/${encodeURIComponent(symbol)}`, { timeseries });
}

export function getIntradayHistory(symbol, interval = '5min', limit = 78) {
  return getJson(`/historical-chart/${interval}/${encodeURIComponent(symbol)}`, { limit });
}
