// src/server/fmp-proxy.js
import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import morgan from 'morgan'

// --- config ---
const FMP_KEY =
  process.env.FMP_API_KEY ||
  process.env.VITE_FMP_API_KEY

if (!FMP_KEY) {
  console.error('Missing FMP_API_KEY (or VITE_FMP_API_KEY) in env')
  process.exit(1)
}

const ORIGIN = 'https://financialmodelingprep.com'
const PORT = Number(process.env.PORT || 3001)

const app = express()
app.use(cors())
app.use(morgan('dev'))
app.use(express.json({ limit: '1mb' }))

// Mount cleanly at /api/fmp and forward everything under it.
// No wildcards -> no path-to-regexp surprises.
app.use('/api/fmp', async (req, res) => {
  try {
    // Remove the mount prefix and keep the rest of the path + query
    const subpath = req.originalUrl.replace(/^\/api\/fmp/, '')
    const upstream = new URL(ORIGIN + subpath)

    // Ensure API key is present (overwrites if caller sent one)
    upstream.searchParams.set('apikey', FMP_KEY)

    // Prepare fetch options
    const isBodyAllowed = !['GET', 'HEAD'].includes(req.method)
    const headers = { 'content-type': req.headers['content-type'] || 'application/json' }
    const r = await fetch(upstream, {
      method: req.method,
      headers,
      body: isBodyAllowed ? JSON.stringify(req.body ?? {}) : undefined,
    })

    // Mirror status & content-type, stream body back
    res.status(r.status)
    const ct = r.headers.get('content-type') || 'application/json'
    res.setHeader('content-type', ct)
    const buf = Buffer.from(await r.arrayBuffer())
    res.send(buf)
  } catch (err) {
    console.error('[fmp-proxy] error:', err)
    res.status(500).json({ error: 'proxy_failed', message: String(err?.message || err) })
  }
})

app.listen(PORT, () => {
  console.log(`FMP proxy listening on http://127.0.0.1:${PORT}/api/fmp/v3/quote/MSFT`)
})
