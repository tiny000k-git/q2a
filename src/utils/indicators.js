// src/utils/indicators.js

// candles: [{ time, open, high, low, close, ... }]
// returns [{ time, value }]
export function sma(candles, period) {
  if (!Array.isArray(candles) || candles.length === 0 || period <= 1) return [];
  const out = [];
  let sum = 0;
  for (let i = 0; i < candles.length; i++) {
    sum += Number(candles[i].close);
    if (i >= period) sum -= Number(candles[i - period].close);
    if (i >= period - 1) {
      out.push({ time: candles[i].time, value: +(sum / period).toFixed(4) });
    }
  }
  return out;
}

export function ema(candles, period) {
  if (!Array.isArray(candles) || candles.length === 0 || period <= 1) return [];
  const out = [];
  const k = 2 / (period + 1);
  let prev = 0;
  for (let i = 0; i < candles.length; i++) {
    const price = Number(candles[i].close);
    if (i === 0) {
      prev = price;
    } else {
      prev = price * k + prev * (1 - k);
    }
    if (i >= period - 1) {
      out.push({ time: candles[i].time, value: +prev.toFixed(4) });
    }
  }
  return out;
}
