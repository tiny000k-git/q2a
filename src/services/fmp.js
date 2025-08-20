// src/services/fmp.js
// All requests go to your local proxy at /api/fmp.
// The proxy injects the API key and caches responses to disk.

const BASE = '/api/fmp'

function buildUrl (path, params = {}) {
  const p = path.startsWith('/') ? path : `/${path}`
  const url = new URL(BASE + p, window.location.origin)
  Object.entries(params).forEach(([k, v]) => {
    if (v === undefined || v === null || v === '') return
    url.searchParams.set(k, String(v))
  })
  return url
}

/**
 * Generic JSON GET against the proxy.
 * NOTE: Do NOT append apikey here — the server injects it.
 * To force-refresh a cached endpoint, pass { force: 1 } in params.
 */
export async function getJson (path, params = {}) {
  const url = buildUrl(path, params)
  const res = await fetch(url, { method: 'GET' })
  const text = await res.text()

  if (!res.ok) {
    let msg = text
    try { msg = JSON.stringify(JSON.parse(text), null, 2) } catch {}
    throw new Error(`FMP ${res.status}: ${msg}`)
  }

  try { return JSON.parse(text) } catch { return text }
}

/** Convenience wrappers used by the chart/store */
export function getDailyOHLC (symbol, timeseries = 252, extra = {}) {
  return getJson(`/v3/historical-price-full/${encodeURIComponent(symbol)}`, {
    timeseries,
    ...extra
  })
}

export function getIntradayHistory (symbol, interval = '5min', extra = {}) {
  // Valid intervals include: 1min, 5min, 15min, 30min, 1hour, 4hour
  return getJson(`/v3/historical-chart/${interval}/${encodeURIComponent(symbol)}`, {
    ...extra
  })
}

/** Optional convenience map (your ACTIONS can keep calling getJson directly) */
export const api = {
  quote: (s) => getJson(`/v3/quote/${encodeURIComponent(s)}`),
  profile: (s) => getJson(`/v3/profile/${encodeURIComponent(s)}`),
  ratiosTTM: (s) => getJson(`/v3/ratios-ttm/${encodeURIComponent(s)}`),
  keyMetricsTTM: (s) => getJson(`/v3/key-metrics-ttm/${encodeURIComponent(s)}`),
  financialGrowth: (s, params = { limit: 1 }) =>
    getJson(`/v3/financial-growth/${encodeURIComponent(s)}`, params),
  incomeStatement: (s, params = { limit: 4 }) =>
    getJson(`/v3/income-statement/${encodeURIComponent(s)}`, params),
  balanceSheet: (s, params = { limit: 4 }) =>
    getJson(`/v3/balance-sheet-statement/${encodeURIComponent(s)}`, params),
  cashFlow: (s, params = { limit: 4 }) =>
    getJson(`/v3/cash-flow-statement/${encodeURIComponent(s)}`, params),
  enterpriseValues: (s, params = { limit: 4 }) =>
    getJson(`/v3/enterprise-values/${encodeURIComponent(s)}`, params),
  analystEstimates: (s, params = { limit: 10 }) =>
    getJson(`/v3/analyst-estimates/${encodeURIComponent(s)}`, params),
  rating: (s) => getJson(`/v3/rating/${encodeURIComponent(s)}`),
  news: (s, params = { tickers: s, limit: 15 }) =>
    getJson(`/v3/stock_news`, params),
  pressReleases: (s, params = { page: 0, size: 15 }) =>
    getJson(`/v3/press-releases/${encodeURIComponent(s)}`, params),
  historical1h: (s, params = { limit: 48 }) =>
    getJson(`/v3/historical-chart/1hour/${encodeURIComponent(s)}`, params)
}

export default {
  getJson,
  getDailyOHLC,
  getIntradayHistory,
  api
}
