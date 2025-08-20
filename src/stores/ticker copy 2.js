// src/stores/ticker.js
import { defineStore } from 'pinia'
import { ref, reactive, computed, watch, nextTick } from 'vue'
import { useQuasar } from 'quasar'
import { ACTIONS, actionsList } from '../features/ticker/actions'
import { getDailyOHLC as getDailyHistory } from '../services/fmp';

export const useTickerStore = defineStore('ticker', () => {
  const $q = useQuasar()

  // ===== UI / NAV STATE =====
  const leftDrawerOpen = ref(true)
  const activeTop = ref('ticker')
  const symbolFilter = ref('')
  const symbols = ref([
    'TSLA','MSFT','AAPL','NVDA','AMZN','GOOGL','META','NFLX'
  ])
  const selectedSymbol = ref(null)
  const selectedAction = ref(null)

  // ===== ACTION RESULTS =====
  const results = reactive({})
  const errors = reactive({})
  const loading = reactive({})
  const renderOrder = ref([])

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
  function selectSymbol (sym) { selectedSymbol.value = sym; selectedAction.value = null }
  function sectionId (key) { return `section-${key}` }
  function isObject (v) { return v && typeof v === 'object' && !Array.isArray(v) }
  function pretty (v) {
    if (v == null) return ''
    if (typeof v === 'number') return Number.isFinite(v) ? v.toLocaleString() : String(v)
    if (isObject(v) || Array.isArray(v)) return JSON.stringify(v)
    return String(v)
  }

  // ===== RUN ACTION =====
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
  const chartRange = ref('6M')
  const chartLoading = ref(false)
  const candles = ref([])        // [{ time (unix s), o,h,l,c }]
  const volumes = ref([])        // [{ time, value, color }]

  // --- overlays legend (toggleable series) ---
  // Add as many as you want; default to hidden except price.
  const overlays = ref([
    { key: 'ma9',   label: 'MA 9',   kind: 'sma', period: 9,   color: '#9e9e9e', visible: false },
    { key: 'ma20',  label: 'MA 20',  kind: 'sma', period: 20,  color: '#42a5f5', visible: false },
    { key: 'ma50',  label: 'MA 50',  kind: 'sma', period: 50,  color: '#66bb6a', visible: false },
    { key: 'ma200', label: 'MA 200', kind: 'sma', period: 200, color: '#ef5350', visible: false },
    { key: 'ema12', label: 'EMA 12', kind: 'ema', period: 12,  color: '#ab47bc', visible: false },
    { key: 'ema26', label: 'EMA 26', kind: 'ema', period: 26,  color: '#ffa726', visible: false },
    // add more here; legend will auto-render
  ])
  function toggleOverlay(key) {
    const o = overlays.value.find(x => x.key === key)
    if (o) o.visible = !o.visible
  }
  function setOverlayVisibility(key, v) {
    const o = overlays.value.find(x => x.key === key)
    if (o) o.visible = !!v
  }

  const rangeToCount = (r) => {
    switch (r) {
      case '1D': return 78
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
        // (optional) intraday route if you enable it again
        // ...
      } else {
        const count = rangeToCount(chartRange.value)
        const hist = await getDailyHistory(sym, count + 10)
        const arr = Array.isArray(hist?.historical) ? hist.historical.slice(0, count).reverse() : []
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

  watch([selectedSymbol, chartRange], () => { loadChart() })

  return {
    // nav/ui
    leftDrawerOpen, activeTop, toggleDrawer, setActiveTop,
    symbolFilter, symbols, filteredSymbols, selectedSymbol, selectSymbol,

    // actions
    actionsForSymbol, selectedAction, runAction,
    results, errors, loading, renderOrder, sectionId, isObject, pretty,

    // charts
    chartRange, chartLoading, candles, volumes, loadChart, setChartRange,

    // overlays legend
    overlays, toggleOverlay, setOverlayVisibility,
  }
})
