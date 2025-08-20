<!-- src/components/MainChart.vue -->
<template>
  <div class="column q-gutter-sm">
    <div class="row items-center q-gutter-sm">
      <q-btn dense flat :color="rangeBtn('1D')" label="1D"  @click="store.setChartRange('1D')" />
      <q-btn dense flat :color="rangeBtn('1M')" label="1M"  @click="store.setChartRange('1M')" />
      <q-btn dense flat :color="rangeBtn('3M')" label="3M"  @click="store.setChartRange('3M')" />
      <q-btn dense flat :color="rangeBtn('6M')" label="6M"  @click="store.setChartRange('6M')" />
      <q-btn dense flat :color="rangeBtn('1Y')" label="1Y"  @click="store.setChartRange('1Y')" />
      <q-space />
      <q-chip clickable :color="show.ma20 ? 'primary' : 'grey-5'" text-color="white" @click="toggle('ma20')">MA20</q-chip>
      <q-chip clickable :color="show.ma50 ? 'primary' : 'grey-5'" text-color="white" @click="toggle('ma50')">MA50</q-chip>
      <q-chip clickable :color="show.ema50 ? 'deep-orange' : 'grey-5'" text-color="white" @click="toggle('ema50')">EMA50</q-chip>
      <q-chip clickable :color="show.ema200 ? 'deep-orange' : 'grey-5'" text-color="white" @click="toggle('ema200')">EMA200</q-chip>
    </div>

    <!-- Main price pane -->
    <div ref="mainEl" style="height: 420px;" class="rounded-borders bg-white"></div>

    <!-- MACD pane -->
    <div class="row items-center q-gutter-sm">
      <div class="text-caption">MACD(12,26,9)</div>
      <q-space />
      <q-toggle size="sm" v-model="show.macdPane" label="Show MACD" />
    </div>
    <div v-show="show.macdPane" ref="macdEl" style="height: 160px;" class="rounded-borders bg-white"></div>

    <!-- RSI pane -->
    <div class="row items-center q-gutter-sm">
      <div class="text-caption">RSI(14)</div>
      <q-space />
      <q-toggle size="sm" v-model="show.rsiPane" label="Show RSI" />
    </div>
    <div v-show="show.rsiPane" ref="rsiEl" style="height: 140px;" class="rounded-borders bg-white"></div>
  </div>
</template>

<script setup>
import { onMounted, onBeforeUnmount, ref, watch, reactive, nextTick } from 'vue'
import { useTickerStore } from '../stores/ticker'
import { createChart } from 'lightweight-charts'

const store = useTickerStore()

// ---- UI state
const show = reactive({
  ma20: true,
  ma50: true,
  ema50: false,
  ema200: false,
  macdPane: true,
  rsiPane: true,
})

// ---- chart refs
const mainEl = ref(null)
const macdEl = ref(null)
const rsiEl = ref(null)

let mainChart, macdChart, rsiChart
let candleSeries, volumeSeries
let ma20Series, ma50Series, ema50Series, ema200Series
let macdSeries, macdSignalSeries, macdHistSeries
let rsiSeries, rsi70Line, rsi30Line

const commonOpts = {
  layout: { background: { color: '#ffffff' }, textColor: '#333' },
  grid: { vertLines: { color: '#f0f3fa' }, horzLines: { color: '#f0f3fa' } },
  crosshair: { mode: 1 },
  rightPriceScale: { borderVisible: false },
  timeScale: { borderVisible: false },
}

function makeCharts () {
  destroyCharts()

  // main
  mainChart = createChart(mainEl.value, { ...commonOpts, height: 420 })
  candleSeries = mainChart.addCandlestickSeries({
    upColor: '#0ecb81', downColor: '#f6465d', borderVisible: false, wickUpColor: '#0ecb81', wickDownColor: '#f6465d'
  })
  volumeSeries = mainChart.addHistogramSeries({
    priceFormat: { type: 'volume' }, priceScaleId: 'left', base: 0, linewidth: 1
  })

  // overlays (created lazily when toggled ON)
  if (show.ma20)  ma20Series  = mainChart.addLineSeries({ color: '#1976d2', lineWidth: 1 })
  if (show.ma50)  ma50Series  = mainChart.addLineSeries({ color: '#26a69a', lineWidth: 1 })
  if (show.ema50) ema50Series = mainChart.addLineSeries({ color: '#fb8c00', lineWidth: 1 })
  if (show.ema200)ema200Series= mainChart.addLineSeries({ color: '#e65100', lineWidth: 1 })

  // MACD pane
  if (show.macdPane) {
    macdChart = createChart(macdEl.value, { ...commonOpts, height: 160 })
    macdHistSeries   = macdChart.addHistogramSeries({ base: 0 })
    macdSeries       = macdChart.addLineSeries({ color: '#1976d2', lineWidth: 1 })
    macdSignalSeries = macdChart.addLineSeries({ color: '#fb8c00', lineWidth: 1 })
  }

  // RSI pane
  if (show.rsiPane) {
    rsiChart = createChart(rsiEl.value, { ...commonOpts, height: 140 })
    rsiSeries = rsiChart.addLineSeries({ color: '#7e57c2', lineWidth: 1 })
    // Guides 70/30
    rsi70Line = rsiSeries.createPriceLine({ price: 70, color: '#999', lineStyle: 2, lineWidth: 1 })
    rsi30Line = rsiSeries.createPriceLine({ price: 30, color: '#999', lineStyle: 2, lineWidth: 1 })
  }

  // sync timescales
  const sync = (src, dst) => {
    if (!src || !dst) return
    src.timeScale().subscribeVisibleLogicalRangeChange((range) => {
      if (range) dst.timeScale().setVisibleLogicalRange(range)
    })
  }
  if (macdChart) sync(mainChart, macdChart)
  if (rsiChart)  sync(mainChart, rsiChart)

  // seed data once charts exist
  applyAllData()
}

function destroyCharts () {
  for (const s of [ma20Series, ma50Series, ema50Series, ema200Series, macdSeries, macdSignalSeries, macdHistSeries, rsiSeries]) {
    // series are destroyed when chart is removed; just unset refs
  }
  if (mainChart) { mainChart.remove(); mainChart = null }
  if (macdChart) { macdChart.remove(); macdChart = null }
  if (rsiChart)  { rsiChart.remove();  rsiChart = null }

  candleSeries = volumeSeries = null
  ma20Series = ma50Series = ema50Series = ema200Series = null
  macdSeries = macdSignalSeries = macdHistSeries = null
  rsiSeries = rsi70Line = rsi30Line = null
}

function applyAllData () {
  const c = store.candles
  const v = store.volumes
  if (!c.length || !mainChart) return

  candleSeries?.setData(c)
  volumeSeries?.setData(v)

  if (show.ma20)  { ma20Series  ??= mainChart.addLineSeries({ color: '#1976d2', lineWidth: 1 }); ma20Series.setData(store.ma20) }
  if (show.ma50)  { ma50Series  ??= mainChart.addLineSeries({ color: '#26a69a', lineWidth: 1 }); ma50Series.setData(store.ma50) }
  if (show.ema50) { ema50Series ??= mainChart.addLineSeries({ color: '#fb8c00', lineWidth: 1 }); ema50Series.setData(store.ema50) }
  if (show.ema200){ ema200Series??= mainChart.addLineSeries({ color: '#e65100', lineWidth: 1 }); ema200Series.setData(store.ema200) }

  if (macdChart) {
    macdHistSeries?.setData(store.macdAll.histogram)
    macdSeries?.setData(store.macdAll.macd)
    macdSignalSeries?.setData(store.macdAll.signal)
  }

  if (rsiChart) {
    rsiSeries?.setData(store.rsi14)
  }
}

function toggle (key) {
  show[key] = !show[key]
  // Rebuild overlays/panes if structure changes
  if (['macdPane','rsiPane'].includes(key)) {
    nextTick(makeCharts)
  } else {
    // toggle overlays without rebuilding chart
    if (!mainChart) return
    if (key === 'ma20') {
      if (show.ma20) { ma20Series ??= mainChart.addLineSeries({ color: '#1976d2', lineWidth: 1 }); ma20Series.setData(store.ma20) }
      else { if (ma20Series) { mainChart.removeSeries(ma20Series); ma20Series = null } }
    }
    if (key === 'ma50') {
      if (show.ma50) { ma50Series ??= mainChart.addLineSeries({ color: '#26a69a', lineWidth: 1 }); ma50Series.setData(store.ma50) }
      else { if (ma50Series) { mainChart.removeSeries(ma50Series); ma50Series = null } }
    }
    if (key === 'ema50') {
      if (show.ema50) { ema50Series ??= mainChart.addLineSeries({ color: '#fb8c00', lineWidth: 1 }); ema50Series.setData(store.ema50) }
      else { if (ema50Series) { mainChart.removeSeries(ema50Series); ema50Series = null } }
    }
    if (key === 'ema200') {
      if (show.ema200) { ema200Series ??= mainChart.addLineSeries({ color: '#e65100', lineWidth: 1 }); ema200Series.setData(store.ema200) }
      else { if (ema200Series) { mainChart.removeSeries(ema200Series); ema200Series = null } }
    }
  }
}

const rangeBtn = (r) => (store.chartRange === r ? 'primary' : 'grey-7')

// Build on mount; re-apply data when candles update
onMounted(() => makeCharts())
onBeforeUnmount(() => destroyCharts())

watch(() => store.candles, () => applyAllData(), { deep: true })
watch(() => [show.macdPane, show.rsiPane], () => nextTick(applyAllData()))
</script>
