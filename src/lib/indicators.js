// src/lib/indicators.js
const isNum = (v) => Number.isFinite(v);

/** Simple Moving Average */
export function sma(values, period) {
  const out = Array(values.length).fill(undefined);
  let sum = 0;
  for (let i = 0; i < values.length; i++) {
    const v = +values[i];
    if (!isNum(v)) continue;
    sum += v;
    if (i >= period) sum -= +values[i - period];
    if (i >= period - 1) out[i] = sum / period;
  }
  return out;
}

/** Exponential Moving Average (seeded with SMA) */
export function ema(values, period) {
  const out = Array(values.length).fill(undefined);
  const k = 2 / (period + 1);

  // find first window we can seed with SMA
  let start = period - 1;
  if (values.length < period) return out;

  let sma0 = 0;
  for (let i = 0; i < period; i++) sma0 += +values[i] || 0;
  let prev = sma0 / period;
  out[start] = prev;

  for (let i = start + 1; i < values.length; i++) {
    const v = +values[i];
    if (!isNum(v)) continue;
    prev = v * k + prev * (1 - k);
    out[i] = prev;
  }
  return out;
}

/** MACD (12,26,9 by default) */
export function macd(closes, fast = 12, slow = 26, signalPeriod = 9) {
  const fastE = ema(closes, fast);
  const slowE = ema(closes, slow);

  const macdLine = closes.map((_, i) =>
    isNum(fastE[i]) && isNum(slowE[i]) ? fastE[i] - slowE[i] : undefined
  );

  // EMA on macdLine (ignore leading undefined by seeding on first defined point)
  const signal = (() => {
    const out = Array(macdLine.length).fill(undefined);
    const k = 2 / (signalPeriod + 1);

    // find first index with enough defined points to seed SMA
    let idxs = [];
    for (let i = 0; i < macdLine.length; i++) {
      if (isNum(macdLine[i])) idxs.push(i);
      if (idxs.length === signalPeriod) {
        const start = idxs[idxs.length - 1];
        let seed = 0;
        for (let j = 0; j < signalPeriod; j++) seed += macdLine[idxs[j]];
        let prev = seed / signalPeriod;
        out[start] = prev;
        for (let k2 = start + 1; k2 < macdLine.length; k2++) {
          if (!isNum(macdLine[k2])) continue;
          prev = macdLine[k2] * k + prev * (1 - k);
          out[k2] = prev;
        }
        break;
      }
    }
    return out;
  })();

  const histogram = macdLine.map((v, i) =>
    isNum(v) && isNum(signal[i]) ? v - signal[i] : undefined
  );

  return { macd: macdLine, signal, histogram };
}

/** RSI (Wilder, default period 14) */
export function rsi(closes, period = 14) {
  const out = Array(closes.length).fill(undefined);
  if (closes.length < period + 1) return out;

  let gain = 0, loss = 0;
  for (let i = 1; i <= period; i++) {
    const diff = closes[i] - closes[i - 1];
    if (diff >= 0) gain += diff; else loss -= diff;
  }
  let avgGain = gain / period;
  let avgLoss = loss / period;
  out[period] = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);

  for (let i = period + 1; i < closes.length; i++) {
    const diff = closes[i] - closes[i - 1];
    const g = Math.max(diff, 0);
    const l = Math.max(-diff, 0);
    avgGain = (avgGain * (period - 1) + g) / period;
    avgLoss = (avgLoss * (period - 1) + l) / period;
    out[i] = avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss);
  }
  return out;
}
