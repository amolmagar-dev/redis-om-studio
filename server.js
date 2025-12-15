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

  app.use(express.json());

  app.post('/api/test-connection', async (req, res) => {
    const { host, port, username, password } = req.body;
    
    // Dynamic import to avoid issues if redis package isn't perfectly set up in all envs
    // But since we installed it, we can try to use it.
    // For this environment, we'll simulate a connection attempt or use the actual redis client if available.
    
    try {
      const { createClient } = await import('redis');
      
      const url = `redis://${username ? username + ':' + password + '@' : ''}${host}:${port}`;
      
      const client = createClient({
        url: url,
        socket: {
          connectTimeout: 3000 // 3s timeout
        }
      });

      await client.connect();
      await client.quit();
      
      res.json({ success: true, message: 'Connection successful' });
    } catch (error) {
      console.error('Redis connection error:', error);
      res.status(500).json({ success: false, message: `Connection failed: ${error.message}` });
    }
  });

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
