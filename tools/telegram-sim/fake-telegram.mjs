// Servidor que imita la API de Telegram para probar el bot sin un bot real.
// Uso: node fake-telegram.mjs <puerto> <imagen-que-entrega-getFile>
import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'

const port = Number(process.argv[2] || 8081)
const image = readFileSync(process.argv[3])
const calls = []
let nextMessageId = 1000

function field(body, name) {
  // extrae un campo de texto de un multipart/form-data (suficiente para pruebas)
  const match = body.match(new RegExp(`name="${name}"\\r\\n\\r\\n([\\s\\S]*?)\\r\\n--`))
  return match ? match[1] : undefined
}

createServer((req, res) => {
  const chunks = []
  req.on('data', (c) => chunks.push(c))
  req.on('end', () => {
    const raw = Buffer.concat(chunks)
    const url = new URL(req.url, 'http://x')

    if (url.pathname === '/calls') {
      res.setHeader('content-type', 'application/json')
      return res.end(JSON.stringify(calls))
    }
    if (url.pathname.startsWith('/file/')) {
      res.setHeader('content-type', 'image/jpeg')
      return res.end(image)
    }

    const method = url.pathname.split('/').pop()
    const type = req.headers['content-type'] || ''
    let params = {}
    if (type.includes('application/json')) {
      params = JSON.parse(raw.toString() || '{}')
    } else if (type.includes('multipart/form-data')) {
      const text = raw.toString('latin1')
      for (const name of ['chat_id', 'message_id', 'caption', 'reply_markup', 'media']) {
        const value = field(text, name)
        if (value !== undefined) params[name] = Buffer.from(value, 'latin1').toString('utf8')
      }
      params._uploadBytes = raw.length
    }
    calls.push({ method, params })

    let result = true
    if (method === 'getFile') result = { file_path: `photos/${params.file_id}.jpg`, file_size: image.length }
    if (['sendMessage', 'sendPhoto'].includes(method)) result = { message_id: nextMessageId++ }
    res.setHeader('content-type', 'application/json')
    res.end(JSON.stringify({ ok: true, result }))
  })
}).listen(port, '127.0.0.1', () => console.log(`fake telegram on ${port}`))
