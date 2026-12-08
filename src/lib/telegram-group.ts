import { readdir, readFile, unlink } from 'fs/promises'
import path from 'path'
import { createAutomationLog, parseStoredJson } from '@/lib/automation-log'
import { db } from '@/lib/db'
import {
  describePipelineReport,
  isImagePipelineAvailable,
  runImagePipeline,
  type PipelineReport,
  type PipelineTarget,
} from '@/lib/image-pipeline'
import { getMediaRoot } from '@/lib/media-storage'
import { getSiteUrl } from '@/lib/seo'
import { ensureSiteSettings } from '@/lib/site-settings'
import {
  approveTelegramReview,
  buildMediaJobs,
  createMediaAssetFromTelegram,
  ensureTelegramConfig,
  findProjectByReference,
  isAllowedValue,
  mergeMediaList,
  parseIdList,
  rejectTelegramReview,
  TELEGRAM_API_BASE,
  telegramApi,
  type TelegramCallbackQuery,
  type TelegramMessage,
} from '@/lib/telegram'

// Flujo de grupo de Telegram: el equipo sube fotos al grupo, el bot las mejora
// (tools/image-pipeline) y responde con una tarjeta "antes | despues" y botones
// para elegir destino, ajustar y publicar o descartar.

type TelegramConfigRecord = Awaited<ReturnType<typeof ensureTelegramConfig>>

export const GROUP_WORKFLOW = 'group-photo'

type Mode = 'mejorada' | 'color' | 'original'

type Destination =
  | { type: 'hero' }
  | { type: 'project'; projectId: string; projectTitle: string; role: 'gallery' | 'primary' }
  | { type: 'new-project'; title: string; description: string }

type GroupPhotoPayload = {
  workflowType: typeof GROUP_WORKFLOW
  chatId: string
  messageId: string
  mediaGroupId: string | null
  uploaderId: string
  uploaderName: string
  caption: string
  sourceAssetId: string
  sourcePath: string
  destination: Destination | null
  mode: Mode
  cardMessageId: string | null
  desktopUrl: string | null
  mobileUrl: string | null
  reportText: string
  processingError: string | null
}

const CAPTION_LIMIT = 1000
const ALBUM_WAIT_MS = 3000
const RECENT_PROJECTS_IN_MENU = 8

// ---------------------------------------------------------------- utilidades

function displayName(user?: { username?: string; first_name?: string; last_name?: string }) {
  if (!user) return 'alguien'
  if (user.username) return `@${user.username}`
  return [user.first_name, user.last_name].filter(Boolean).join(' ') || 'alguien'
}

export function isGroupChat(message: TelegramMessage | undefined | null) {
  const type = message?.chat?.type
  return type === 'group' || type === 'supergroup'
}

function isCommand(text: string | undefined, command: string) {
  const first = (text || '').trim().split(/\s+/)[0]?.toLowerCase() || ''
  return first === `/${command}` || first.startsWith(`/${command}@`)
}

function truncate(text: string, limit = CAPTION_LIMIT) {
  return text.length <= limit ? text : `${text.slice(0, limit - 1)}…`
}

function targetForDestination(destination: Destination | null): PipelineTarget {
  return destination?.type === 'hero' ? 'hero' : 'project'
}

function describeDestination(destination: Destination | null) {
  if (!destination) return 'sin elegir'
  if (destination.type === 'hero') return 'Portada de la web'
  if (destination.type === 'new-project') return `Proyecto nuevo: «${destination.title}» (se crea como borrador)`
  return destination.role === 'primary'
    ? `Imagen principal de «${destination.projectTitle}»`
    : `Galería de «${destination.projectTitle}»`
}

function describeMode(mode: Mode) {
  if (mode === 'color') return 'mejorada + color corregido'
  if (mode === 'original') return 'sin corrección'
  return 'mejorada'
}

async function getApprovers(config: TelegramConfigRecord) {
  return parseIdList((config as { approverUserIds?: string | null }).approverUserIds)
}

async function canApprove(config: TelegramConfigRecord, userId: string) {
  const approvers = await getApprovers(config)
  // Sin lista de aprobadores, cualquier usuario autorizado del grupo puede aprobar.
  return approvers.length === 0 || approvers.includes(userId)
}

function isAuthorized(config: TelegramConfigRecord, userId: string, chatId: string) {
  return (
    isAllowedValue(userId, parseIdList(config.allowedUserIds)) &&
    isAllowedValue(chatId, parseIdList(config.allowedChatIds))
  )
}

// ---------------------------------------------------------- llamadas a Telegram

async function telegramMultipart<T>(botToken: string, method: string, form: FormData) {
  const response = await fetch(`${TELEGRAM_API_BASE}/bot${botToken}/${method}`, { method: 'POST', body: form })
  const data = await response.json().catch(() => ({}))

  if (!response.ok || !data.ok) {
    throw new Error((typeof data?.description === 'string' && data.description) || `Telegram API error on ${method}`)
  }

  return data.result as T
}

async function fileBlob(filePath: string) {
  return new Blob([new Uint8Array(await readFile(filePath))], { type: 'image/jpeg' })
}

async function sendCard(
  botToken: string,
  chatId: string,
  previewPath: string,
  caption: string,
  keyboard: InlineKeyboard,
  replyTo?: string,
) {
  const form = new FormData()
  form.append('chat_id', chatId)
  form.append('caption', truncate(caption))
  form.append('reply_markup', JSON.stringify(keyboard))
  if (replyTo) {
    form.append('reply_parameters', JSON.stringify({ message_id: Number(replyTo), allow_sending_without_reply: true }))
  }
  form.append('photo', await fileBlob(previewPath), path.basename(previewPath))
  return telegramMultipart<{ message_id: number }>(botToken, 'sendPhoto', form)
}

async function replaceCardMedia(
  botToken: string,
  chatId: string,
  messageId: string,
  previewPath: string,
  caption: string,
  keyboard: InlineKeyboard,
) {
  const form = new FormData()
  form.append('chat_id', chatId)
  form.append('message_id', messageId)
  form.append('media', JSON.stringify({ type: 'photo', media: 'attach://preview', caption: truncate(caption) }))
  form.append('reply_markup', JSON.stringify(keyboard))
  form.append('preview', await fileBlob(previewPath), path.basename(previewPath))
  return telegramMultipart(botToken, 'editMessageMedia', form)
}

async function editCard(botToken: string, chatId: string, messageId: string, caption: string, keyboard?: InlineKeyboard) {
  return telegramApi(botToken, 'editMessageCaption', {
    chat_id: chatId,
    message_id: Number(messageId),
    caption: truncate(caption),
    reply_markup: keyboard || { inline_keyboard: [] },
  }).catch((error: Error) => {
    // Telegram rechaza la edicion si el contenido no cambio: no es un error real.
    if (!/message is not modified/i.test(error.message)) throw error
  })
}

async function sendText(botToken: string, chatId: string, text: string, replyTo?: string) {
  return telegramApi(botToken, 'sendMessage', {
    chat_id: chatId,
    text,
    ...(replyTo ? { reply_parameters: { message_id: Number(replyTo), allow_sending_without_reply: true } } : {}),
  })
}

async function answerCallback(botToken: string, callbackId: string, text?: string, alert = false) {
  return telegramApi(botToken, 'answerCallbackQuery', {
    callback_query_id: callbackId,
    ...(text ? { text: truncate(text, 190), show_alert: alert } : {}),
  }).catch(() => undefined)
}

// ------------------------------------------------------------------- teclados

type InlineKeyboard = { inline_keyboard: Array<Array<{ text: string; callback_data: string }>> }

function button(text: string, data: string) {
  return { text, callback_data: data.slice(0, 64) }
}

function mainKeyboard(reviewId: string, payload: GroupPhotoPayload): InlineKeyboard {
  const rows: InlineKeyboard['inline_keyboard'] = []

  rows.push(
    payload.destination
      ? [button('✅ Publicar', `gp:pub:${reviewId}`), button('❌ Descartar', `gp:del:${reviewId}`)]
      : [button('📍 Elegir destino', `gp:dst:${reviewId}`), button('❌ Descartar', `gp:del:${reviewId}`)],
  )

  if (payload.mode === 'mejorada') {
    rows.push([button('🎨 Corregir color', `gp:col:${reviewId}`), button('↩️ Sin corrección', `gp:raw:${reviewId}`)])
  } else if (payload.mode === 'color') {
    rows.push([button('✨ Quitar color', `gp:enh:${reviewId}`), button('↩️ Sin corrección', `gp:raw:${reviewId}`)])
  } else {
    rows.push([button('✨ Mejorar', `gp:enh:${reviewId}`)])
  }

  if (payload.destination) {
    const extra = [button('📍 Cambiar destino', `gp:dst:${reviewId}`)]
    if (payload.destination.type === 'project') {
      extra.push(
        payload.destination.role === 'gallery'
          ? button('⭐ Usar como principal', `gp:main:${reviewId}`)
          : button('🖼️ Usar en galería', `gp:gal:${reviewId}`),
      )
    }
    rows.push(extra)
  }

  return { inline_keyboard: rows }
}

async function destinationKeyboard(reviewId: string): Promise<InlineKeyboard> {
  const projects = await db.project.findMany({
    select: { id: true, title: true, published: true },
    orderBy: { updatedAt: 'desc' },
    take: RECENT_PROJECTS_IN_MENU,
  })

  const rows: InlineKeyboard['inline_keyboard'] = [
    [button('🏠 Portada', `gp:hero:${reviewId}`), button('🆕 Proyecto nuevo', `gp:new:${reviewId}`)],
  ]

  for (const project of projects) {
    const data = `gp:prj:${reviewId}:${project.id}`
    if (data.length > 64) continue
    rows.push([button(`📁 ${project.title.slice(0, 40)}${project.published ? '' : ' (oculto)'}`, data)])
  }

  rows.push([button('⬅️ Volver', `gp:back:${reviewId}`)])
  return { inline_keyboard: rows }
}

function cardCaption(payload: GroupPhotoPayload, status = 'Pendiente de aprobación') {
  const lines = [
    `📷 Foto de ${payload.uploaderName}`,
    `📍 Destino: ${describeDestination(payload.destination)}`,
    `🛠️ Versión: ${describeMode(payload.mode)}`,
  ]

  if (payload.reportText) lines.push(payload.reportText)
  if (payload.processingError) lines.push(`⚠️ ${payload.processingError}`)
  lines.push(`🕒 ${status}`)
  lines.push('Izquierda: original · Derecha: cómo se verá en la web')
  return lines.join('\n')
}

// --------------------------------------------------------- destino por texto

async function destinationFromCaption(caption: string): Promise<Destination | null> {
  const lines = caption.split('\n').map((line) => line.trim()).filter(Boolean)
  const first = lines[0] || ''
  const lower = first.toLowerCase()
  const wantsPrimary = /#principal\b/i.test(caption)

  if (!first) return null

  if (/^#?portada\b/.test(lower)) {
    return { type: 'hero' }
  }

  if (/^#nuevo\b/.test(lower)) {
    const title = first.replace(/^#nuevo\s*/i, '').trim() || 'Proyecto desde Telegram'
    return { type: 'new-project', title, description: lines.slice(1).join('\n') }
  }

  const reference = first.replace(/^#proyecto\s*/i, '').replace(/#principal\b/gi, '').trim()
  const found = await findProjectByReference(reference)

  if (found.status === 'single') {
    return {
      type: 'project',
      projectId: found.projects[0].id,
      projectTitle: found.projects[0].title,
      role: wantsPrimary ? 'primary' : 'gallery',
    }
  }

  return null
}

async function destinationFromAlbum(chatId: string, mediaGroupId: string) {
  const sibling = await db.approvalItem.findFirst({
    where: {
      source: 'telegram-group',
      payload: { contains: `"mediaGroupId":"${mediaGroupId}"` },
    },
    orderBy: { createdAt: 'asc' },
  })
  const payload = sibling ? parseStoredJson<Partial<GroupPhotoPayload>>(sibling.payload, {}) : null
  return payload?.chatId === chatId && payload.caption ? payload : null
}

// ---------------------------------------------------------------- persistencia

async function loadReview(reviewId: string) {
  const review = await db.approvalItem.findUnique({ where: { id: reviewId } })
  if (!review || review.source !== 'telegram-group') return null
  return { review, payload: parseStoredJson<GroupPhotoPayload>(review.payload, {} as GroupPhotoPayload) }
}

async function savePayload(reviewId: string, payload: GroupPhotoPayload) {
  await db.approvalItem.update({
    where: { id: reviewId },
    data: { payload: JSON.stringify(payload), summary: describeDestination(payload.destination) },
  })
}

async function processPayload(reviewId: string, payload: GroupPhotoPayload) {
  const result = await runImagePipeline({
    sourcePath: payload.sourcePath,
    target: targetForDestination(payload.destination),
    name: `tg-${reviewId}-${payload.mode}-${targetForDestination(payload.destination)}`,
    fixColor: payload.mode === 'color',
    enhance: payload.mode !== 'original',
    preview: true,
  })

  payload.desktopUrl = result.desktopUrl
  payload.mobileUrl = result.mobileUrl
  payload.reportText = describePipelineReport(result.report as PipelineReport)
  payload.processingError = null
  return result
}

// ------------------------------------------------------------ mensajes subidos

export async function handleGroupMessage(config: TelegramConfigRecord, message: TelegramMessage) {
  const botToken = config.botToken || ''
  const chatId = String(message.chat?.id)
  const messageId = String(message.message_id)

  if (isCommand(message.text, 'ayuda') || isCommand(message.text, 'start')) {
    await sendText(
      botToken,
      chatId,
      [
        'Envía fotos de obra a este grupo (mejor como "Archivo" para no perder calidad).',
        'El texto de la foto indica el destino:',
        '• #portada → imagen de portada',
        '• Nombre del proyecto → galería de ese proyecto (añade #principal para la imagen principal)',
        '• #nuevo Título del proyecto → proyecto nuevo (borrador)',
        'Si no escribes nada, podrás elegir el destino con los botones.',
      ].join('\n'),
    )
    return { status: 'handled' as const }
  }

  const jobs = buildMediaJobs(message)
  const imageJobs = jobs.filter((job) => job.kind === 'image')

  if (imageJobs.length === 0) {
    if (jobs.length > 0) {
      await sendText(botToken, chatId, 'Por ahora el grupo solo procesa fotos. Los videos súbelos desde el panel.', messageId)
    }
    return { status: 'ignored' as const, reason: 'no-image' }
  }

  // Telegram reintenta el webhook si no recibe respuesta: evitar duplicados.
  const already = await db.mediaAsset.findFirst({
    where: { source: 'telegram', telegramChatId: chatId, telegramMessageId: messageId },
  })
  if (already) {
    return { status: 'ignored' as const, reason: 'duplicate' }
  }

  if (!(await isImagePipelineAvailable())) {
    await sendText(botToken, chatId, 'El procesador de imágenes no está instalado en el servidor.', messageId)
    return { status: 'error' as const, reason: 'pipeline-missing' }
  }

  const results: Array<{ reviewId: string }> = []
  for (const job of imageJobs) {
    results.push(await handleIncomingImage(config, message, job))
  }
  return { status: 'processed' as const, results }
}

async function handleIncomingImage(
  config: TelegramConfigRecord,
  message: TelegramMessage,
  job: ReturnType<typeof buildMediaJobs>[number],
) {
  const botToken = config.botToken || ''
  const chatId = String(message.chat?.id)
  const messageId = String(message.message_id)
  let caption = (message.caption || '').trim()
  let destination: Destination | null = null

  let asset
  try {
    asset = await createMediaAssetFromTelegram(botToken, message, job)
  } catch (error) {
    const detail = error instanceof Error ? error.message : ''
    const tooBig = /too big/i.test(detail)
    await sendText(
      botToken,
      chatId,
      tooBig
        ? 'El archivo supera el límite de descarga de los bots de Telegram (20 MB). Redúcelo o súbelo desde el panel.'
        : 'No pude descargar la foto desde Telegram. Inténtalo de nuevo.',
      messageId,
    )
    throw error
  }

  if (caption) {
    destination = await destinationFromCaption(caption)
  } else if (message.media_group_id) {
    // En un album solo la primera foto trae texto: se espera a que llegue y se hereda.
    await new Promise((resolve) => setTimeout(resolve, ALBUM_WAIT_MS))
    const sibling = await destinationFromAlbum(chatId, message.media_group_id)
    if (sibling) {
      caption = sibling.caption || ''
      destination = sibling.destination || null
    }
  }

  const payload: GroupPhotoPayload = {
    workflowType: GROUP_WORKFLOW,
    chatId,
    messageId,
    mediaGroupId: message.media_group_id || null,
    uploaderId: String(message.from?.id || ''),
    uploaderName: displayName(message.from),
    caption,
    sourceAssetId: asset.id,
    sourcePath: asset.storagePath || '',
    destination,
    mode: 'mejorada',
    cardMessageId: null,
    desktopUrl: null,
    mobileUrl: null,
    reportText: '',
    processingError: null,
  }

  const review = await db.approvalItem.create({
    data: {
      source: 'telegram-group',
      entityType: GROUP_WORKFLOW,
      status: 'pending',
      title: caption.split('\n')[0]?.slice(0, 120) || `Foto de ${payload.uploaderName}`,
      summary: describeDestination(destination),
      details: caption || null,
      requestedByType: 'telegram-user',
      requestedById: payload.uploaderId || null,
      payload: JSON.stringify(payload),
    },
  })

  try {
    const result = await processPayload(review.id, payload)
    const card = await sendCard(
      botToken,
      chatId,
      result.previewPath!,
      cardCaption(payload),
      mainKeyboard(review.id, payload),
      messageId,
    )
    payload.cardMessageId = String(card.message_id)
    await savePayload(review.id, payload)
  } catch (error) {
    payload.processingError = error instanceof Error ? error.message : 'Error procesando la foto'
    await savePayload(review.id, payload)
    await sendText(botToken, chatId, `No pude procesar la foto: ${payload.processingError}`, messageId)
    throw error
  }

  await createAutomationLog({
    source: 'telegram',
    eventType: 'group.photo.received',
    status: 'pending',
    actorType: 'telegram-user',
    actorId: payload.uploaderId,
    entityType: 'approval',
    entityId: review.id,
    summary: `Foto recibida en el grupo (${describeDestination(destination)})`,
  })

  return { reviewId: review.id }
}

// ------------------------------------------------------------------- botones

export async function handleGroupCallback(config: TelegramConfigRecord, query: TelegramCallbackQuery) {
  const botToken = config.botToken || ''
  const [prefix, action, reviewId, extra] = (query.data || '').split(':')

  if (prefix !== 'gp' || !reviewId) {
    await answerCallback(botToken, query.id)
    return { status: 'ignored' as const }
  }

  const userId = String(query.from.id)
  const chatId = String(query.message?.chat?.id || '')

  if (!isAuthorized(config, userId, chatId)) {
    await answerCallback(botToken, query.id, 'No estás autorizado para usar este bot.', true)
    return { status: 'rejected' as const }
  }

  const loaded = await loadReview(reviewId)
  if (!loaded || loaded.payload.chatId !== chatId || !loaded.payload.cardMessageId) {
    await answerCallback(botToken, query.id, 'Esta solicitud ya no existe.', true)
    return { status: 'ignored' as const }
  }

  const { review, payload } = loaded
  const cardId = payload.cardMessageId!

  if (review.status !== 'pending') {
    await answerCallback(botToken, query.id, 'Esta foto ya fue procesada.')
    return { status: 'ignored' as const }
  }

  const actor = displayName(query.from)

  try {
    switch (action) {
      case 'pub':
      case 'del': {
        if (!(await canApprove(config, userId))) {
          await answerCallback(botToken, query.id, 'Solo los aprobadores pueden publicar o descartar.', true)
          return { status: 'rejected' as const }
        }

        if (action === 'pub') {
          if (!payload.destination) {
            await answerCallback(botToken, query.id, 'Primero elige el destino.', true)
            return { status: 'ignored' as const }
          }
          await answerCallback(botToken, query.id, 'Publicando…')
          await approveTelegramReview(review.id, `telegram:${actor}`)
        } else {
          await answerCallback(botToken, query.id, 'Descartada')
          await rejectTelegramReview(review.id, `telegram:${actor}`, 'Descartada desde el grupo de Telegram')
        }
        return { status: 'handled' as const }
      }

      case 'dst':
        await answerCallback(botToken, query.id)
        await editCard(botToken, chatId, cardId, cardCaption(payload, 'Elige el destino'), await destinationKeyboard(review.id))
        return { status: 'handled' as const }

      case 'back':
        await answerCallback(botToken, query.id)
        await editCard(botToken, chatId, cardId, cardCaption(payload), mainKeyboard(review.id, payload))
        return { status: 'handled' as const }

      case 'hero':
      case 'new':
      case 'prj':
      case 'main':
      case 'gal': {
        const previousTarget = targetForDestination(payload.destination)
        const destination = await resolveDestinationAction(action, extra, payload)
        if (!destination) {
          await answerCallback(botToken, query.id, 'No encontré ese proyecto.', true)
          return { status: 'ignored' as const }
        }
        payload.destination = destination
        await answerCallback(botToken, query.id, describeDestination(destination))
        await refreshCard(botToken, review.id, payload, previousTarget !== targetForDestination(destination))
        return { status: 'handled' as const }
      }

      case 'col':
      case 'raw':
      case 'enh': {
        payload.mode = action === 'col' ? 'color' : action === 'raw' ? 'original' : 'mejorada'
        await answerCallback(botToken, query.id, 'Procesando…')
        await refreshCard(botToken, review.id, payload, true)
        return { status: 'handled' as const }
      }

      default:
        await answerCallback(botToken, query.id)
        return { status: 'ignored' as const }
    }
  } catch (error) {
    const detail = error instanceof Error ? error.message : 'Error inesperado'
    await answerCallback(botToken, query.id, `No se pudo completar: ${detail}`, true)
    await createAutomationLog({
      source: 'telegram',
      eventType: 'group.callback.error',
      status: 'error',
      actorType: 'telegram-user',
      actorId: userId,
      entityType: 'approval',
      entityId: review.id,
      summary: `Fallo la accion ${action} desde el grupo`,
      payload: { error: detail },
    })
    return { status: 'error' as const }
  }
}

async function resolveDestinationAction(
  action: string,
  extra: string | undefined,
  payload: GroupPhotoPayload,
): Promise<Destination | null> {
  if (action === 'hero') return { type: 'hero' }

  if (action === 'new') {
    const lines = payload.caption.split('\n').map((line) => line.trim()).filter(Boolean)
    const title = (lines[0] || '').replace(/^#(nuevo|proyecto)\s*/i, '').trim() || 'Proyecto desde Telegram'
    return { type: 'new-project', title, description: lines.slice(1).join('\n') }
  }

  if ((action === 'main' || action === 'gal') && payload.destination?.type === 'project') {
    return { ...payload.destination, role: action === 'main' ? 'primary' : 'gallery' }
  }

  if (action === 'prj' && extra) {
    const project = await db.project.findUnique({ where: { id: extra }, select: { id: true, title: true } })
    return project ? { type: 'project', projectId: project.id, projectTitle: project.title, role: 'gallery' } : null
  }

  return null
}

async function refreshCard(botToken: string, reviewId: string, payload: GroupPhotoPayload, reprocess: boolean) {
  const chatId = payload.chatId
  const cardId = payload.cardMessageId!

  if (reprocess) {
    const result = await processPayload(reviewId, payload)
    await savePayload(reviewId, payload)
    await replaceCardMedia(botToken, chatId, cardId, result.previewPath!, cardCaption(payload), mainKeyboard(reviewId, payload))
    return
  }

  await savePayload(reviewId, payload)
  await editCard(botToken, chatId, cardId, cardCaption(payload), mainKeyboard(reviewId, payload))
}

// ------------------------------------------------- aplicar al aprobar (grupo o panel)

async function registerVariantAssets(payload: GroupPhotoPayload) {
  const variants = [payload.desktopUrl, payload.mobileUrl].filter((url): url is string => Boolean(url))
  for (const url of variants) {
    const fileName = url.split('/').pop() || ''
    const exists = await db.mediaAsset.findFirst({ where: { fileName } })
    if (!exists) {
      await db.mediaAsset.create({
        data: {
          source: 'telegram',
          kind: 'image',
          fileName,
          originalName: fileName,
          mimeType: 'image/webp',
          url,
          telegramChatId: payload.chatId,
          telegramMessageId: payload.messageId,
          telegramUserId: payload.uploaderId,
          status: 'ready',
          metadata: JSON.stringify({ derivedFrom: payload.sourceAssetId, mode: payload.mode }),
        },
      })
    }
  }
}

export async function applyGroupPhotoApproval(config: TelegramConfigRecord, rawPayload: Record<string, unknown>) {
  const payload = rawPayload as unknown as GroupPhotoPayload
  const destination = payload.destination
  const desktopUrl = payload.desktopUrl
  const mobileUrl = payload.mobileUrl || payload.desktopUrl

  if (!destination) throw new Error('La foto no tiene destino elegido')
  if (!desktopUrl || !mobileUrl) throw new Error('La foto no tiene versiones procesadas')

  await registerVariantAssets(payload)

  if (destination.type === 'hero') {
    const settings = await ensureSiteSettings()
    const updated = await db.siteSettings.update({
      where: { id: settings.id },
      data: {
        heroImages: mergeMediaList(settings.heroImages, [desktopUrl], 'prepend'),
        heroImagesMobile: mergeMediaList(settings.heroImagesMobile || settings.heroImages, [mobileUrl], 'prepend'),
      },
    })
    return { entityType: 'site-settings', entityId: updated.id, summary: 'Portada actualizada' }
  }

  if (destination.type === 'new-project') {
    const project = await db.project.create({
      data: {
        title: destination.title,
        description: destination.description || null,
        fullDescription: destination.description || null,
        category: config.defaultProjectCategory || 'telegram',
        status: config.defaultProjectStatus || 'received',
        mainImage: desktopUrl,
        mainImageMobile: mobileUrl,
        published: false,
        featured: false,
      },
    })
    return { entityType: 'project', entityId: project.id, summary: `Proyecto creado (borrador): ${project.title}` }
  }

  const project = await db.project.findUnique({ where: { id: destination.projectId } })
  if (!project) throw new Error('El proyecto destino ya no existe')

  const data: Record<string, string> =
    destination.role === 'primary'
      ? { mainImage: desktopUrl, mainImageMobile: mobileUrl }
      : { gallery: mergeMediaList(project.gallery, [desktopUrl], 'append') }

  // La galeria movil es una lista aparte; solo se amplia si ya se esta usando.
  if (destination.role === 'gallery' && (project.galleryMobile || '').trim() && project.galleryMobile !== '[]') {
    data.galleryMobile = mergeMediaList(project.galleryMobile, [mobileUrl], 'append')
  }

  const updated = await db.project.update({ where: { id: project.id }, data })
  return {
    entityType: 'project',
    entityId: updated.id,
    summary: `${destination.role === 'primary' ? 'Imagen principal' : 'Galería'} actualizada: ${updated.title}${updated.published ? '' : ' (proyecto oculto en la web)'}`,
  }
}

// Borra vistas previas y versiones descartadas (tg-<id>-*). Conserva lo publicado.
async function cleanupGroupFiles(reviewId: string, keepUrls: Array<string | null>) {
  const keep = new Set(keepUrls.filter(Boolean).map((url) => String(url).split('/').pop()))
  const prefix = `tg-${reviewId}-`
  const root = getMediaRoot()
  const files = await readdir(root).catch(() => [] as string[])

  await Promise.all(
    files
      .filter((file) => file.startsWith(prefix) && !keep.has(file))
      .map((file) => unlink(path.join(root, file)).catch(() => undefined)),
  )
}

// Actualiza la tarjeta del grupo cuando la decision se toma (grupo o panel web).
export async function syncGroupCardAfterDecision(reviewId: string) {
  const loaded = await loadReview(reviewId)
  if (!loaded) return

  const { review, payload } = loaded
  await cleanupGroupFiles(
    review.id,
    review.status === 'approved' ? [payload.desktopUrl, payload.mobileUrl] : [],
  )
  if (!payload.cardMessageId) return
  const cardMessageId = payload.cardMessageId
  const config = await ensureTelegramConfig()
  if (!config.botToken || !cardMessageId) return

  let status: string
  if (review.status === 'approved') {
    const settings = await ensureSiteSettings()
    const siteUrl = getSiteUrl(settings)
    const link =
      review.entityType === 'project' && review.entityId ? `${siteUrl}/proyectos/${review.entityId}` : siteUrl
    status = `✅ Publicado por ${review.approvedBy?.replace(/^telegram:/, '') || 'admin'}\n${link}`
  } else if (review.status === 'rejected') {
    status = `❌ Descartado por ${review.approvedBy?.replace(/^telegram:/, '') || 'admin'}`
  } else {
    return
  }

  await editCard(config.botToken, payload.chatId, cardMessageId, cardCaption(payload, status))
}
