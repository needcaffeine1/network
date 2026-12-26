import { createServer } from 'node:http'
import { readFile, realpath } from 'node:fs/promises'
import { resolve, extname, sep } from 'node:path'

const root = await realpath(process.argv[2] || 'src')
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.wav':'audio/wav','.jpg':'image/jpeg','.json':'application/json'}
const port = Number(process.env.PORT || 3000)
createServer(async (req,res) => {
  try {
    const url = new URL(req.url,'http://localhost')
    const path = url.pathname==='/' ? '/index.html' : decodeURIComponent(url.pathname)
    const file = await realpath(resolve(root,'.'+path))
    if (!file.startsWith(root+sep)) throw Error()
    const data = await readFile(file)
    res.writeHead(200,{'Content-Type':types[extname(file)] || 'application/octet-stream','Cache-Control':'no-store'})
    res.end(data)
  } catch {
    res.writeHead(404).end('Not found')
  }
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+'/'))
