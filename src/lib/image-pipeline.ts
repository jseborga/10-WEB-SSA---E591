import { execFile } from 'child_process'
import { access } from 'fs/promises'
import path from 'path'
import { ensureMediaRoot } from '@/lib/media-storage'

// Puente con tools/image-pipeline/enhance.py (Python + OpenCV).
// La mejora es determinística: endereza, ajusta luz/contraste y recorta por destino.

export type PipelineTarget = 'hero' | 'project' | 'publication' | 'social'

export type PipelineReport = {
  target: PipelineTarget
  mode: 'mejorada' | 'sin correccion'
  warnings: string[]
  checks: { size: [number, number]; sharpness: number; brightness: number }
  straighten?: { tilt_deg: number; keystone_deg: number; applied: string[]; note?: string }
  white_balance?: { cast_a?: number; cast_b?: number; note?: string }
  outputs: Record<'desktop' | 'mobile', { file: string; size: [number, number] }>
  preview?: string
}

export type PipelineResult = {
  report: PipelineReport
  desktopUrl: string
  mobileUrl: string
  previewPath: string | null
}

const DEFAULT_TIMEOUT_MS = 120_000

function getScriptPath() {
  return process.env.IMAGE_PIPELINE_SCRIPT?.trim() || path.join(process.cwd(), 'tools', 'image-pipeline', 'enhance.py')
}

function getPythonBin() {
  return process.env.IMAGE_PIPELINE_PYTHON?.trim() || 'python3'
}

export async function isImagePipelineAvailable() {
  try {
    await access(getScriptPath())
    return true
  } catch {
    return false
  }
}

// Limita los procesos de Python simultaneos (un album de 10 fotos no debe saturar el servidor).
const MAX_CONCURRENT = Math.max(1, Number(process.env.IMAGE_PIPELINE_CONCURRENCY) || 2)
let running = 0
const waiting: Array<() => void> = []

async function withSlot<T>(task: () => Promise<T>) {
  if (running >= MAX_CONCURRENT) {
    // El turno se recibe ya reservado de quien termina (ver finally).
    await new Promise<void>((resolve) => waiting.push(resolve))
  } else {
    running += 1
  }
  try {
    return await task()
  } finally {
    const next = waiting.shift()
    if (next) {
      next()
    } else {
      running -= 1
    }
  }
}

function runPython(args: string[], timeoutMs: number) {
  return withSlot(() => spawnPython(args, timeoutMs))
}

function spawnPython(args: string[], timeoutMs: number) {
  return new Promise<string>((resolve, reject) => {
    execFile(
      getPythonBin(),
      ['-B', getScriptPath(), ...args],
      { timeout: timeoutMs, maxBuffer: 4 * 1024 * 1024 },
      (error, stdout, stderr) => {
        if (error) {
          const detail = stderr?.toString().trim().split('\n').slice(-3).join(' | ')
          reject(new Error(`El procesamiento de imagen fallo: ${detail || error.message}`))
          return
        }
        resolve(stdout.toString())
      },
    )
  })
}

export async function runImagePipeline(options: {
  sourcePath: string
  target: PipelineTarget
  name: string
  fixColor?: boolean
  enhance?: boolean
  preview?: boolean
  timeoutMs?: number
}): Promise<PipelineResult> {
  const mediaRoot = await ensureMediaRoot()
  const safeName = options.name.toLowerCase().replace(/[^a-z0-9-]+/g, '-').slice(0, 80)
  const args = [options.sourcePath, '--target', options.target, '--out', mediaRoot, '--name', safeName]

  if (options.fixColor) args.push('--fix-color')
  if (options.enhance === false) args.push('--no-enhance')
  if (options.preview) args.push('--preview')

  const stdout = await runPython(args, options.timeoutMs ?? DEFAULT_TIMEOUT_MS)
  const report = JSON.parse(stdout.trim().split('\n').pop() || '{}') as PipelineReport

  if (!report.outputs?.desktop?.file || !report.outputs?.mobile?.file) {
    throw new Error('El procesamiento de imagen no devolvio archivos de salida')
  }

  return {
    report,
    desktopUrl: `/api/media/${report.outputs.desktop.file}`,
    mobileUrl: `/api/media/${report.outputs.mobile.file}`,
    previewPath: report.preview ? path.join(mediaRoot, report.preview) : null,
  }
}

export function describePipelineReport(report: PipelineReport) {
  const lines: string[] = []
  const straighten = report.straighten

  if (report.mode === 'sin correccion') {
    lines.push('Sin correcciones (solo recorte y formato web).')
  } else {
    const fixes: string[] = []
    if (straighten?.applied.includes('rotacion')) fixes.push(`enderezada ${Math.abs(straighten.tilt_deg).toFixed(1)}°`)
    if (straighten?.applied.includes('verticales')) fixes.push(`verticales corregidas ${Math.abs(straighten.keystone_deg).toFixed(1)}°`)
    fixes.push('luz y contraste ajustados')
    if (report.white_balance && report.white_balance.note === undefined) fixes.push('color corregido')
    lines.push(`Mejoras: ${fixes.join(', ')}.`)
  }

  for (const warning of report.warnings || []) {
    lines.push(`⚠️ ${warning}`)
  }

  return lines.join('\n')
}
