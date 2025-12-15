import React from 'react'
import ReactDOMServer from 'react-dom/server'
import { App } from './App'

export function render() {
  const appHtml = ReactDOMServer.renderToString(<App />)

  return {
    html: `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>Vite SSR</title>
  </head>
  <body>
    <div id="root">${appHtml}</div>
  </body>
</html>`
  }
}
