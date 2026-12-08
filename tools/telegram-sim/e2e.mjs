// Prueba de punta a punta del bot de grupo contra la app corriendo y fake-telegram.mjs.
// Uso: node e2e.mjs <url-app> <url-fake-telegram> <ADMIN_PASSWORD>
import assert from 'node:assert/strict'

const [APP, FAKE, PASSWORD] = process.argv.slice(2)
const GROUP = -100777
const APPROVER = 111
const MEMBER = 222
const SECRET = 'prueba-secreta'
let updateId = 1
let messageId = 1

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const calls = async () => (await fetch(`${FAKE}/calls`)).json()

async function waitFor(predicate, label, timeoutMs = 60000) {
  const start = Date.now()
  while (Date.now() - start < timeoutMs) {
    const found = (await calls()).filter(predicate)
    if (found.length) return found
    await sleep(500)
  }
  throw new Error(`Tiempo agotado esperando: ${label}`)
}

async function webhook(update, secret = SECRET) {
  const res = await fetch(`${APP}/api/telegram/webhook`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-telegram-bot-api-secret-token': secret },
    body: JSON.stringify({ update_id: updateId++, ...update }),
  })
  return res.status
}

function photoMessage({ from, caption, mediaGroupId, chatId = GROUP }) {
  const id = messageId++
  return {
    message: {
      message_id: id,
      chat: { id: chatId, type: 'supergroup', title: 'Obras' },
      from: { id: from, first_name: from === APPROVER ? 'Ana' : 'Beto' },
      document: { file_id: `file-${id}`, file_name: `obra-${id}.jpg`, mime_type: 'image/jpeg' },
      ...(caption ? { caption } : {}),
      ...(mediaGroupId ? { media_group_id: mediaGroupId } : {}),
    },
  }
}

function press(from, data, cardMessageId) {
  return {
    callback_query: {
      id: `cb-${updateId}`,
      from: { id: from, first_name: from === APPROVER ? 'Ana' : 'Beto' },
      message: { message_id: cardMessageId, chat: { id: GROUP, type: 'supergroup' } },
      data,
    },
  }
}

const buttons = (card) => JSON.parse(card.params.reply_markup).inline_keyboard.flat().map((b) => b.callback_data)
const reviewIdOf = (card) => buttons(card)[0].split(':')[2]
const step = (text) => console.log(`✔ ${text}`)

// --- preparacion: login admin, configurar bot y crear un proyecto
const login = await fetch(`${APP}/api/admin/login`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ username: 'admin', password: PASSWORD }),
})
assert.equal(login.status, 200, 'login admin')
const cookie = login.headers.get('set-cookie').split(';')[0]
const admin = (path, method, body) =>
  fetch(`${APP}${path}`, { method, headers: { cookie, 'content-type': 'application/json' }, body: JSON.stringify(body) })

assert.equal((await admin('/api/telegram/config', 'PUT', {
  enabled: true, botToken: 'TEST', webhookSecret: SECRET,
  allowedChatIds: String(GROUP), allowedUserIds: '', approverUserIds: String(APPROVER),
})).status, 200)
const project = await (await admin('/api/projects', 'POST', { title: 'Edificio Prueba', category: 'construccion', published: true })).json()
assert.ok(project.id, 'proyecto creado')
step('configuracion y proyecto de prueba')

// 1) secreto invalido
assert.equal(await webhook({}, 'otro'), 401)
step('webhook rechaza secreto invalido')

// 2) /id
assert.equal(await webhook({ message: { message_id: messageId++, chat: { id: GROUP, type: 'supergroup' }, from: { id: MEMBER }, text: '/id' } }), 200)
await waitFor((c) => c.method === 'sendMessage' && /Chat ID: -100777/.test(c.params.text), '/id')
step('/id responde los IDs')

// 3) foto con nombre de proyecto -> tarjeta con antes/despues y destino = galeria
const upload = photoMessage({ from: MEMBER, caption: 'Edificio Prueba' })
const t0 = Date.now()
assert.equal(await webhook(upload), 200)
const respondedMs = Date.now() - t0
const [card] = await waitFor((c) => c.method === 'sendPhoto', 'tarjeta')
assert.match(card.params.caption, /Galería de «Edificio Prueba»/)
assert.match(card.params.caption, /Mejoras:/)
assert.ok(card.params._uploadBytes > 10000, 'preview adjunta')
const reviewId = reviewIdOf(card)
const cardId = 1000 + (await calls()).filter((c) => ['sendMessage', 'sendPhoto'].includes(c.method)).indexOf(card)
step(`tarjeta enviada (webhook respondio en ${respondedMs} ms; destino por texto)`)

// 4) reenvio del mismo update (reintento de Telegram) -> sin duplicado
await webhook(upload)
await sleep(4000)
assert.equal((await calls()).filter((c) => c.method === 'sendPhoto').length, 1)
step('reintento duplicado ignorado')

// 5) miembro sin permiso intenta publicar
await webhook(press(MEMBER, `gp:pub:${reviewId}`, cardId))
await waitFor((c) => c.method === 'answerCallbackQuery' && /Solo los aprobadores/.test(c.params.text || ''), 'rechazo de permiso')
step('miembro no aprobador no puede publicar')

// 6) corregir color -> se reemplaza la imagen de la tarjeta
await webhook(press(MEMBER, `gp:col:${reviewId}`, cardId))
const [edited] = await waitFor((c) => c.method === 'editMessageMedia', 'cambio de version')
assert.match(JSON.parse(edited.params.media).caption, /color corregido/)
step('boton Corregir color reprocesa y reemplaza la vista previa')

// 7) aprobador publica -> galeria del proyecto actualizada y tarjeta cerrada
await webhook(press(APPROVER, `gp:pub:${reviewId}`, cardId))
await waitFor((c) => c.method === 'editMessageCaption' && /Publicado por Ana/.test(c.params.caption || ''), 'publicacion')
const updated = await (await fetch(`${APP}/api/projects/${project.id}`)).json()
const gallery = JSON.parse(updated.gallery)
assert.equal(gallery.length, 1)
assert.match(gallery[0], /^\/api\/media\/tg-.*-color-project-desktop\.webp$/)
const media = await fetch(`${APP}${gallery[0]}`)
assert.equal(media.status, 200)
assert.equal(media.headers.get('content-type'), 'image/webp')
step(`publicado en la galeria: ${gallery[0]}`)

// archivos intermedios borrados: vista previa y version no elegida
for (const leftover of [`tg-${reviewId}-color-project-preview.jpg`, `tg-${reviewId}-mejorada-project-desktop.webp`]) {
  assert.equal((await fetch(`${APP}/api/media/${leftover}`)).status, 404, leftover)
}
assert.equal((await fetch(`${APP}/api/media/tg-${reviewId}-color-project-mobile.webp`)).status, 200)
step('limpieza: se borran vista previa y version descartada; se conserva lo publicado')

// 8) pulsar otra vez -> ya procesada
await webhook(press(APPROVER, `gp:pub:${reviewId}`, cardId))
await waitFor((c) => c.method === 'answerCallbackQuery' && /ya fue procesada/.test(c.params.text || ''), 'doble pulsacion')
step('doble pulsacion no publica dos veces')

// 9) album: la segunda foto (sin texto) hereda "#portada"
await webhook(photoMessage({ from: MEMBER, caption: '#portada', mediaGroupId: 'album-1' }))
await webhook(photoMessage({ from: MEMBER, mediaGroupId: 'album-1' }))
const albumCards = await waitFor((c) => c.method === 'sendPhoto' && /Portada de la web/.test(c.params.caption), 'album', 90000)
  .then(async () => {
    await sleep(8000)
    return (await calls()).filter((c) => c.method === 'sendPhoto' && /Portada de la web/.test(c.params.caption))
  })
assert.equal(albumCards.length, 2)
step('album: ambas fotos con destino Portada (la segunda lo hereda)')

// 10) foto sin texto -> pide elegir destino; elegir proyecto y descartar
await webhook(photoMessage({ from: MEMBER }))
const [noDest] = await waitFor((c) => c.method === 'sendPhoto' && /Destino: sin elegir/.test(c.params.caption), 'sin destino')
assert.ok(buttons(noDest).some((b) => b.startsWith('gp:dst:')))
const noDestReview = reviewIdOf(noDest)
step('foto sin texto ofrece "Elegir destino"')

// 11) chat no autorizado -> sin respuesta
const before = (await calls()).length
await webhook(photoMessage({ from: MEMBER, caption: 'Edificio Prueba', chatId: -100999 }))
await sleep(3000)
assert.equal((await calls()).length, before)
step('grupo no autorizado ignorado')

// 12) descarte desde el panel web actualiza la tarjeta del grupo
const reject = await admin(`/api/automation/reviews/${noDestReview}`, 'PUT', { action: 'reject', reason: 'prueba' })
assert.ok(reject.status < 300, `rechazo desde panel (${reject.status})`)
await waitFor((c) => c.method === 'editMessageCaption' && /Descartado por/.test(c.params.caption || ''), 'sincronizacion con panel')
step('decision tomada en el panel se refleja en el grupo')
assert.equal((await fetch(`${APP}/api/media/tg-${noDestReview}-mejorada-project-preview.jpg`)).status, 404)
step('al descartar se borran sus archivos procesados')

console.log('\nTODAS LAS PRUEBAS PASARON')
