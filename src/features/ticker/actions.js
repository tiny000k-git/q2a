// src/features/ticker/actions.js
import { getJson } from '../../services/fmp'

export const ACTIONS = {
  quote: {
    label: 'Quote',
    fetch: (s) =>
      getJson(`/quote/${encodeURIComponent(s)}`)
        .then(a => (Array.isArray(a) ? a[0] : a) ?? {})
  },
  profile: {
    label: 'Company Profile',
    fetch: (s) =>
      getJson(`/profile/${encodeURIComponent(s)}`)
        .then(a => (Array.isArray(a) ? a[0] : a) ?? {})
  },
  ratios_ttm: {
    label: 'Ratios (TTM)',
    fetch: (s) =>
      getJson(`/ratios-ttm/${encodeURIComponent(s)}`)
        .then(a => (Array.isArray(a) ? a[0] : a) ?? {})
  },
  key_metrics_ttm: {
    label: 'Key Metrics (TTM)',
    fetch: (s) =>
      getJson(`/key-metrics-ttm/${encodeURIComponent(s)}`)
        .then(a => (Array.isArray(a) ? a[0] : a) ?? {})
  },
  financial_growth: {
    label: 'Financial Growth',
    fetch: (s) =>
      getJson(`/financial-growth/${encodeURIComponent(s)}`, { limit: 1 })
        .then(a => (Array.isArray(a) ? a : []))
  },
  income_statement: {
    label: 'Income Statement',
    fetch: (s) =>
      getJson(`/income-statement/${encodeURIComponent(s)}`, { limit: 4 })
        .then(a => (Array.isArray(a) ? a : []))
  },
  balance_sheet: {
    label: 'Balance Sheet',
    fetch: (s) =>
      getJson(`/balance-sheet-statement/${encodeURIComponent(s)}`, { limit: 4 })
        .then(a => (Array.isArray(a) ? a : []))
  },
  cash_flow: {
    label: 'Cash Flow',
    fetch: (s) =>
      getJson(`/cash-flow-statement/${encodeURIComponent(s)}`, { limit: 4 })
        .then(a => (Array.isArray(a) ? a : []))
  },
  enterprise_values: {
    label: 'Enterprise Values',
    fetch: (s) =>
      getJson(`/enterprise-values/${encodeURIComponent(s)}`, { limit: 4 })
        .then(a => (Array.isArray(a) ? a : []))
  },
  analyst_estimates: {
    label: 'Analyst Estimates',
    fetch: (s) =>
      getJson(`/analyst-estimates/${encodeURIComponent(s)}`, { limit: 10 })
        .then(a => (Array.isArray(a) ? a : [])),
    rowLabel: (row, idx) => `${row?.period || 'Period'} #${idx + 1}`
  },
  rating: {
    label: 'Rating',
    fetch: (s) =>
      getJson(`/rating/${encodeURIComponent(s)}`)
        .then(a => (Array.isArray(a) ? a[0] : a) ?? {})
  },
  news: {
    label: 'News',
    fetch: (s) =>
      getJson(`/stock_news`, { tickers: s, limit: 15 })
        .then(a => (Array.isArray(a) ? a : [])),
    rowLabel: (row) => row?.title || 'News'
  },
  press_releases: {
    label: 'Press Releases',
    fetch: (s) =>
      getJson(`/press-releases/${encodeURIComponent(s)}`, { page: 0, size: 15 })
        .then(a => (Array.isArray(a) ? a : [])),
    rowLabel: (row) => row?.title || 'Press'
  },
  historical_1h: {
    label: 'Historical (1h)',
    fetch: (s) =>
      getJson(`/historical-chart/1hour/${encodeURIComponent(s)}`, { limit: 48 })
        .then(a => (Array.isArray(a) ? a : []))
  }
}

export const actionsList = Object.entries(ACTIONS).map(([key, val]) => ({
  key,
  label: val.label
}))
