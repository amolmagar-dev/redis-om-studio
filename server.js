import fs from 'node:fs'
import path from 'node:path'
import express from 'express'
import { fileURLToPath } from 'node:url'
import { createServer as createViteServer } from 'vite'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

async function createServer() {
  const app = express()

  const vite = await createViteServer({
    root: __dirname,
    server: { middlewareMode: 'ssr' }
  })

  // Let Vite handle HMR and transformIndexHtml
  app.use(vite.middlewares)

  app.use(/(.*)/, async (req, res, next) => {
    try {
      const url = req.originalUrl
      const { render } = await vite.ssrLoadModule('/src/entry-server.jsx')
      const { html } = await render(url)
      res.status(200).set({ 'Content-Type': 'text/html' }).end(html)
    } catch (e) {
      vite.ssrFixStacktrace(e)
      next(e)
    }
  })


  app.listen(5173, () => {
    console.log('http://localhost:5173')
  })
}

createServer()
