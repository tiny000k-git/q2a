// src/features/ticker/actions.js
import { getJson } from '../../services/fmp';

// small helpers to normalize FMP responses
const firstOrEmpty = (x) => (Array.isArray(x) ? (x[0] ?? {}) : (x || {}));
const asArray = (x) => (Array.isArray(x) ? x : (x ? [x] : []));

// Centralized map of actions so components stay dumb
export const ACTIONS = {
  quote: {
    label: 'Quote',
    fetch: (s) => getJson(`/quote/${encodeURIComponent(s)}`).then(firstOrEmpty),
  },

  profile: {
    label: 'Company Profile',
    fetch: (s) => getJson(`/profile/${encodeURIComponent(s)}`).then(firstOrEmpty),
  },

  ratios_ttm: {
    label: 'Ratios (TTM)',
    fetch: (s) => getJson(`/ratios-ttm/${encodeURIComponent(s)}`).then(firstOrEmpty),
  },

  key_metrics_ttm: {
    label: 'Key Metrics (TTM)',
    fetch: (s) => getJson(`/key-metrics-ttm/${encodeURIComponent(s)}`).then(firstOrEmpty),
  },

  financial_growth: {
    label: 'Financial Growth',
    fetch: (s) =>
      getJson(`/financial-growth/${encodeURIComponent(s)}`, { limit: 1 }).then(asArray),
  },

  income_statement: {
    label: 'Income Statement',
    fetch: (s) =>
      getJson(`/income-statement/${encodeURIComponent(s)}`, { limit: 4 }).then(asArray),
  },

  balance_sheet: {
    label: 'Balance Sheet',
    fetch: (s) =>
      getJson(`/balance-sheet-statement/${encodeURIComponent(s)}`, { limit: 4 }).then(asArray),
  },

  cash_flow: {
    label: 'Cash Flow',
    fetch: (s) =>
      getJson(`/cash-flow-statement/${encodeURIComponent(s)}`, { limit: 4 }).then(asArray),
  },

  enterprise_values: {
    label: 'Enterprise Values',
    fetch: (s) =>
      getJson(`/enterprise-values/${encodeURIComponent(s)}`, { limit: 4 }).then(asArray),
  },

  analyst_estimates: {
    label: 'Analyst Estimates',
    fetch: (s) =>
      getJson(`/analyst-estimates/${encodeURIComponent(s)}`, { limit: 10 }).then(asArray),
    rowLabel: (row, idx) => `${row?.period || 'Period'} #${idx + 1}`,
  },

  rating: {
    label: 'Rating',
    fetch: (s) => getJson(`/rating/${encodeURIComponent(s)}`).then(firstOrEmpty),
  },

  news: {
    label: 'News',
    fetch: (s) =>
      getJson(`/stock_news`, { tickers: s, limit: 15 }).then(asArray),
    rowLabel: (row) => row?.title || 'News',
  },

  press_releases: {
    label: 'Press Releases',
    fetch: (s) =>
      getJson(`/press-releases/${encodeURIComponent(s)}`, { page: 0, size: 15 }).then(asArray),
    rowLabel: (row) => row?.title || 'Press',
  },

  historical_1h: {
    label: 'Historical (1h)',
    // FMP historical-chart endpoints usually ignore "limit"; slice client-side if needed.
    fetch: (s) => getJson(`/historical-chart/1hour/${encodeURIComponent(s)}`).then(asArray),
  },
};

export const actionsList = Object.entries(ACTIONS).map(([key, val]) => ({
  key,
  label: val.label,
}));
