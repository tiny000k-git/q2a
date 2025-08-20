// src/stores/ticker.js
import { defineStore } from 'pinia'
import { ref, reactive, computed, watch, nextTick } from 'vue'
import { useQuasar } from 'quasar'
import { ACTIONS, actionsList } from '../features/ticker/actions'
import { getDailyOHLC as getDailyHistory, getIntradayHistory } from '../services/fmp'
import { sma, ema, macd, rsi } from '../lib/indicators'

export const useTickerStore = defineStore('ticker', () => {
  const $q = useQuasar()

  // ===== UI / NAV STATE =====
  const leftDrawerOpen = ref(true)
  const activeTop = ref('ticker') // 'market' | 'ticker'
  const symbolFilter = ref('')
  const symbols = ref([
    'TSLA', 'MSFT', 'AAPL', 'NVDA', 'AMZN', 'GOOGL', 'META', 'NFLX'
  ])
  const selectedSymbol = ref(null)
  const selectedAction = ref(null)

  // ===== ACTION RESULTS =====
  const results = reactive({})   // { [actionKey]: any }
  const errors = reactive({})    // { [actionKey]: string|null }
  const loading = reactive({})   // { [actionKey]: boolean }
  const renderOrder = ref([])    // action keys in the order they were rendered

  // ===== COMPUTEDS =====
  const filteredSymbols = computed(() => {
    const f = symbolFilter.value.trim().toUpperCase()
    if (!f) return symbols.value
    return symbols.value.filter(s => s.toUpperCase().includes(f))
  })

  const actionsForSymbol = computed(() => actionsList)

  // ===== HELPERS =====
  function toggleDrawer () { leftDrawerOpen.value = !leftDrawerOpen.value }
  function setActiveTop (tab) { activeTop.value = tab }

  function selectSymbol (sym) {
    selectedSymbol.value = sym
    selectedAction.value = null
  }

  function sectionId (key) { return `section-${key}` }
  function isObject (v) { return v && typeof v === 'object' && !Array.isArray(v) }
  function pretty (v) {
    if (v == null) return ''
    if (typeof v === 'number') return Number.isFinite(v) ? v.toLocaleString() : String(v)
    if (isObject(v) || Array.isArray(v)) return JSON.stringify(v)
    return String(v)
  }

  // ===== RUN ACTION (calls FMP endpoints via ACTIONS[key].fetch) =====
  async function runAction (key) {
    if (!selectedSymbol.value) {
      $q.notify({ type: 'warning', message: 'Pick a symbol first.' })
      return
    }
    if (!ACTIONS[key] || typeof ACTIONS[key].fetch !== 'function') {
      $q.notify({ type: 'negative', message: `Unknown action "${key}"` })
      return
    }

    selectedAction.value = key
    errors[key] = null
    loading[key] = true

    try {
      const data = await ACTIONS[key].fetch(selectedSymbol.value)
      results[key] = data
      if (!renderOrder.value.includes(key)) renderOrder.value.push(key)

      await nextTick()
      const el = document.getElementById(sectionId(key))
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    } catch (err) {
      console.error(err)
      errors[key] = err?.message || String(err)
      $q.notify({ type: 'negative', message: `Failed: ${ACTIONS[key]?.label || key}` })
    } finally {
      loading[key] = false
    }
  }

  // ===== CHART STATE =====
  const chartRange = ref('6M')   // '1D' | '1M' | '3M' | '6M' | '1Y'
  const chartLoading = ref(false)
  const candles = ref([])        // [{ time, open, high, low, close }]
  const volumes = ref([])        // [{ time, value, color }]

  const rangeToCount = (r) => {
    switch (r) {
      case '1D': return 78      // ~6.5h * 12 (5m bars)
      case '1M': return 22
      case '3M': return 66
      case '6M': return 132
      case '1Y': return 252
      default: return 132
    }
  }

  async function loadChart () {
    const sym = selectedSymbol.value
    candles.value = []
    volumes.value = []

    if (!sym) return
    chartLoading.value = true

    try {
      if (chartRange.value === '1D') {
        // intraday 5m, API returns newest -> oldest
        const raw = await getIntradayHistory(sym, '5min')
        const arr = (Array.isArray(raw) ? raw : []).slice(0, rangeToCount('1D')).reverse()
        candles.value = arr.map(r => ({
          time: Math.floor(new Date(r.date).getTime() / 1000),
          open: Number(r.open), high: Number(r.high),
          low: Number(r.low), close: Number(r.close)
        }))
        volumes.value = arr.map(r => ({
          time: Math.floor(new Date(r.date).getTime() / 1000),
          value: Number(r.volume) || 0,
          color: Number(r.close) >= Number(r.open) ? '#26a69a' : '#ef5350'
        }))
      } else {
        // daily candles
        const count = rangeToCount(chartRange.value)
        const hist = await getDailyHistory(sym, count + 10) // buffer
        // endpoint is usually { symbol, historical: [...] }
        const raw = Array.isArray(hist?.historical) ? hist.historical : (Array.isArray(hist) ? hist : [])
        const arr = raw.slice(0, count).reverse()  // oldest -> newest for chart
        candles.value = arr.map(r => ({
          time: Math.floor(new Date(r.date).getTime() / 1000),
          open: Number(r.open), high: Number(r.high),
          low: Number(r.low), close: Number(r.close)
        }))
        volumes.value = arr.map(r => ({
          time: Math.floor(new Date(r.date).getTime() / 1000),
          value: Number(r.volume) || 0,
          color: Number(r.close) >= Number(r.open) ? '#26a69a' : '#ef5350'
        }))
      }
    } catch (e) {
      console.error(e)
      $q.notify({ type: 'negative', message: `Chart load failed: ${e.message || e}` })
    } finally {
      chartLoading.value = false
    }
  }

  function setChartRange (r) { chartRange.value = r }

  // ===== INDICATOR COMPUTEDS =====
  const closes = computed(() => candles.value.map(c => c.close))

  const toLine = (arr) =>
    arr.map((v, i) => (v == null ? null : ({ time: candles.value[i]?.time, value: +v })))
       .filter(Boolean)

  // MAs / EMAs
  const ma20   = computed(() => toLine(sma(closes.value, 20)))
  const ma50   = computed(() => toLine(sma(closes.value, 50)))
  const ema20  = computed(() => toLine(ema(closes.value, 20)))
  const ema50  = computed(() => toLine(ema(closes.value, 50)))
  const ema200 = computed(() => toLine(ema(closes.value, 200)))

  // MACD (12,26,9)
  const macdAll = computed(() => {
    const m = macd(closes.value, 12, 26, 9)
    return {
      macd: toLine(m.macd),
      signal: toLine(m.signal),
      histogram: m.histogram
        .map((v, i) => v == null ? null : ({
          time: candles.value[i]?.time,
          value: +v,
          color: v >= 0 ? '#26a69a' : '#ef5350'
        }))
        .filter(Boolean)
    }
  })

  // RSI(14)
  const rsi14 = computed(() => toLine(rsi(closes.value, 14)))

  // auto-load when symbol or range changes
  watch([selectedSymbol, chartRange], () => { loadChart() })

  // ===== PUBLIC API =====
  return {
    // nav/ui
    leftDrawerOpen, activeTop, toggleDrawer, setActiveTop,

    // symbols
    symbolFilter, symbols, filteredSymbols, selectedSymbol, selectSymbol,

    // actions/results
    actionsForSymbol, selectedAction, runAction,
    results, errors, loading, renderOrder, sectionId, isObject, pretty,

    // charts
    chartRange, chartLoading, candles, volumes, loadChart, setChartRange,

    // indicators
    ma20, ma50, ema20, ema50, ema200, macdAll, rsi14
  }
})
