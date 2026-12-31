import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { createServer } from 'node:http'
import { extname, join, normalize } from 'node:path'

const port = Number(process.env.PORT ?? 3000)
const basePath = process.env.BASE_PATH ?? ''
const root = join(import.meta.dirname, '..', 'out')
const CONTENT_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
}

async function findFile(pathname) {
  if (!pathname.startsWith(`${basePath}/`)) return null
  const relative = normalize(decodeURIComponent(pathname.slice(basePath.length)))
  const file = join(root, relative.endsWith('/') ? `${relative}index.html` : relative)
  const info = await stat(file).catch(() => null)
  return info?.isFile() ? file : null
}

createServer(async (request, response) => {
  const file = await findFile(new URL(request.url, 'http://localhost').pathname)
  const served = file ?? join(root, '404.html')
  response.writeHead(file ? 200 : 404, {
    'content-type': CONTENT_TYPES[extname(served)] ?? 'application/octet-stream',
  })
  createReadStream(served).pipe(response)
}).listen(port, () => console.log(`http://localhost:${port}${basePath}/`))
