'use client'

import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Plus, Pencil, Trash2, Building2, FileText, Mail, Bot, Save, Image as ImageIcon, Power, Globe, LockKeyhole, LogIn, LogOut, Upload, Video, Loader2, Users, Send, Check, XCircle, RefreshCw, BarChart3, Link2, Sparkles, CheckCircle2, AlertTriangle, Facebook, Instagram, Youtube, Linkedin, ArrowUp, ArrowDown, CornerDownRight, Share2, DatabaseBackup } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { toast } from 'sonner'
import { useLanguage } from '@/lib/language-context'
import { type MenuItemConfig, parseMenuConfig, serializeMenuConfig, buildPublicationHref } from '@/lib/menu-config'
import { findEditorialSection, parseEditorialItems, parseEditorialMediaUrls, parseEditorialProfiles, parseEditorialSections } from '@/lib/editorial-sections'
import { formatCategoryLabel, formatTagLabel, getProjectCategories, isVideoUrl, parseLineList, parseProjectMediaAnnotations, parseTagList, parseUrlList } from '@/lib/public-site'
import { getSeoDescription, getSeoTitle, getSiteUrl } from '@/lib/seo'

interface Project {
  id: string
  title: string
  description: string | null
  fullDescription?: string | null
  category: string
  location: string | null
  year: number | null
  area: string | null
  images: string | null
  mainImage?: string | null
  mainImageAlt?: string | null
  mainImageCaption?: string | null
  mainImageMobile?: string | null
  gallery?: string | null
  galleryMobile?: string | null
  videoUrl?: string | null
  client?: string | null
  referenceUrl?: string | null
  instagramUrl?: string | null
  facebookUrl?: string | null
  linkedinUrl?: string | null
  youtubeUrl?: string | null
  seoTitle?: string | null
  seoDescription?: string | null
  seoKeywords?: string | null
  projectTags?: string | null
  galleryAnnotations?: string | null
  galleryMobileAnnotations?: string | null
  status?: string | null
  featured?: boolean
  showOnHomepage?: boolean
  published?: boolean
  publishedAt?: string | null
  createdAt: string
}

interface Publication {
  id: string
  title: string
  titleEn?: string | null
  titlePt?: string | null
  slug: string
  excerpt: string | null
  excerptEn?: string | null
  excerptPt?: string | null
  content: string | null
  contentEn?: string | null
  contentPt?: string | null
  image?: string | null
  seoTitle?: string | null
  seoDescription?: string | null
  seoKeywords?: string | null
  published: boolean
  showInMenu?: boolean
  menuOrder?: number
  category: string | null
  createdAt: string
  updatedAt?: string
}

interface Contact {
  id: string
  name: string
  email: string
  phone: string | null
  subject: string | null
  message: string
  isRead: boolean
  status: string
  priority: string
  ownerName: string | null
  nextAction: string | null
  nextFollowUpAt: string | null
  lastContactedAt: string | null
  internalNotes: string | null
  aiSummary: string | null
  createdAt: string
}

interface ChatLead {
  id: string
  sessionId: string
  source: string
  name: string | null
  email: string | null
  phone: string | null
  telegramHandle: string | null
  preferredContactChannel: string | null
  contactConsent: boolean
  contactConsentAt: string | null
  serviceType: string | null
  projectType: string | null
  projectLocation: string | null
  projectIdea: string | null
  summary: string | null
  lastVisitorMessage: string | null
  leadStatus: string
  priority: string
  ownerName: string | null
  nextAction: string | null
  nextFollowUpAt: string | null
  lastContactedAt: string | null
  internalNotes: string | null
  needsHuman: boolean
  qualified: boolean
  telegramNotified: boolean
  createdAt: string
  updatedAt: string
}

interface ChatConversationLog {
  sessionId: string
  name: string
  email: string | null
  startedAt: string
  lastMessageAt: string
  unreadCount: number
  messages: Array<{
    id: string
    name: string
    message: string
    isFromAdmin: boolean
    isFromAI: boolean
    createdAt: string
  }>
}

interface ChatConfigType {
  id: string; enabled: boolean; provider: string; apiKey?: string | null; apiBaseUrl?: string | null; model: string | null
  automationProvider?: string | null; automationApiKey?: string | null; automationApiBaseUrl?: string | null; automationModel?: string | null
  automationFallbackProvider?: string | null; automationFallbackApiKey?: string | null; automationFallbackApiBaseUrl?: string | null; automationFallbackModel?: string | null
  imageProvider?: string | null; imageApiKey?: string | null; imageApiBaseUrl?: string | null; imageModel?: string | null; imagePrompt?: string | null
  systemPrompt: string; systemPromptEn: string | null; systemPromptPt: string | null
  welcomeMessage: string | null; welcomeMessageEn: string | null; welcomeMessagePt: string | null
  fallbackMessage: string | null; fallbackMessageEn: string | null; fallbackMessagePt: string | null
  companyName: string; companyInfo: string | null; companyInfoEn: string | null; companyInfoPt: string | null
  temperature: number; maxTokens: number
}

interface AdminUser {
  id: string
  username: string
  displayName?: string | null
  role: 'admin' | 'editor'
  active: boolean
  telegramChatId?: string | null
  contactPhone?: string | null
  workloadCapacity: number
  receiveLeadAlerts: boolean
  createdAt: string
  updatedAt: string
}

interface SiteAnalyticsData {
  overview: {
    totalSessions: number
    totalPageViews: number
    averageDurationSeconds: number
    averagePageViews: number
    uniqueReferrers: number
    eventsTracked: number
    identifiedSessions: number
  }
  topPages: Array<{ label: string; value: number }>
  topReferrers: Array<{ label: string; value: number }>
  topCountries: Array<{ label: string; value: number }>
  topCities: Array<{ label: string; value: number }>
  topCampaigns: Array<{ label: string; value: number }>
  recentVisitors: Array<{
    id: string
    sessionId: string
    landingPath: string
    currentPath: string
    ipAddress: string
    countryHint: string | null
    cityHint: string | null
    location: string
    referrer: string
    pageViews: number
    durationSeconds: number
    lastSeenAt: string
    campaign: string | null
    entryDevice: string
    leadId: string | null
    leadName: string | null
    leadPhone: string | null
    leadEmail: string | null
    serviceType: string | null
    projectType: string | null
    preferredContactChannel: string | null
    leadStatus: string | null
  }>
  recentEvents: Array<{
    id: string
    eventType: string
    path: string
    referrer: string
    ipAddress: string
    durationMs: number | null
    createdAt: string
  }>
  eventBreakdown: Array<{ label: string; value: number }>
  engagementSummary: {
    engagementEvents: number
    pageViewEvents: number
  }
}

interface SiteSettings {
  companyName: string
  legalName: string
  tagline: string
  siteUrl: string
  seoTitle: string
  seoDescription: string
  seoKeywords: string
  logoUrl: string
  faviconUrl: string
  socialShareImageUrl: string
  heroImages: string
  heroImagesMobile: string
  heroMessages: string
  heroRotationMs: string
  heroImageOpacity: string
  heroImageSaturation: string
  heroImageBrightness: string
  heroImageContrast: string
  heroImageFit: 'cover' | 'contain'
  heroImageTreatment: 'editorial' | 'original' | 'enhanced' | 'monochrome'
  heroShowCompanyName: boolean
  heroTextTone: 'dark' | 'light'
  projectCategories: string
  menuConfig: string
  email: string
  phone: string
  whatsapp: string
  addressLine: string
  city: string
  country: string
  footerText: string
  instagramUrl: string
  facebookUrl: string
  linkedinUrl: string
  youtubeUrl: string
  tiktokUrl: string
}

interface TelegramConfigType {
  id?: string
  enabled: boolean
  botToken: string
  botUsername: string
  webhookUrl: string
  webhookSecret: string
  allowedUserIds: string
  allowedChatIds: string
  approverUserIds: string
  autoCreateReviews: boolean
  autoApproveKnownUsers: boolean
  defaultProjectCategory: string
  defaultProjectStatus: string
}

interface ApprovalItemType {
  id: string
  source: string
  entityType: string
  entityId: string | null
  status: string
  title: string
  summary: string | null
  details: string | null
  requestedByType: string | null
  requestedById: string | null
  approvedBy: string | null
  approvedAt: string | null
  rejectedAt: string | null
  rejectionReason: string | null
  createdAt: string
  payload?: string | null
  previewAssets?: MediaPreviewItem[]
}

interface AutomationLogEntry {
  id: string
  source: string
  eventType: string
  status: string
  actorType: string | null
  actorId: string | null
  entityType: string | null
  entityId: string | null
  summary: string
  payload: string | null
  createdAt: string
}

type TabType = 'analytics' | 'projects' | 'publications' | 'crm' | 'requests' | 'telegram' | 'logs' | 'leads' | 'contacts' | 'site-config' | 'ai-config' | 'automation' | 'users' | 'migration'
type SessionState = {
  checking: boolean
  configured: boolean
  authenticated: boolean
  role: 'admin' | 'editor' | null
  username: string | null
  root: boolean
}

type ProjectFormState = {
  title: string
  description: string
  fullDescription: string
  category: string
  location: string
  year: string
  area: string
  mainImage: string
  mainImageAlt: string
  mainImageCaption: string
  mainImageMobile: string
  gallery: string
  galleryMobile: string
  videoUrl: string
  client: string
  referenceUrl: string
  instagramUrl: string
  facebookUrl: string
  linkedinUrl: string
  youtubeUrl: string
  seoTitle: string
  seoDescription: string
  seoKeywords: string
  projectTags: string
  galleryAnnotations: string
  galleryMobileAnnotations: string
  status: string
  featured: boolean
  showOnHomepage: boolean
  published: boolean
}

type PublicationFormState = {
  title: string
  titleEn: string
  titlePt: string
  slug: string
  excerpt: string
  excerptEn: string
  excerptPt: string
  content: string
  contentEn: string
  contentPt: string
  image: string
  category: string
  seoTitle: string
  seoDescription: string
  seoKeywords: string
  showInMenu: boolean
  menuOrder: string
  published: boolean
}

type PreparedImageResult = {
  target: 'project' | 'publication' | 'hero' | 'social'
  treatment: 'original' | 'enhanced' | 'editorial' | 'monochrome'
  fitMode?: 'cover' | 'contain'
  original: {
    url: string
    width: number | null
    height: number | null
    format: string | null
  }
  desktop: {
    url: string
    width: number
    height: number
  }
  mobile: {
    url: string
    width: number
    height: number
  }
}

type SiteFormState = SiteSettings
type TelegramFormState = TelegramConfigType

type UserFormState = {
  username: string
  displayName: string
  password: string
  role: 'admin' | 'editor'
  active: boolean
  telegramChatId: string
  contactPhone: string
  workloadCapacity: string
  receiveLeadAlerts: boolean
}

type MediaPreviewItem = {
  id?: string
  url: string
  kind?: string | null
  fileName?: string | null
  label?: string
}

const emptyProjectForm: ProjectFormState = {
  title: '',
  description: '',
  fullDescription: '',
  category: 'residencial',
  location: '',
  year: '',
  area: '',
  mainImage: '',
  mainImageAlt: '',
  mainImageCaption: '',
  mainImageMobile: '',
  gallery: '',
  galleryMobile: '',
  videoUrl: '',
  client: '',
  referenceUrl: '',
  instagramUrl: '',
  facebookUrl: '',
  linkedinUrl: '',
  youtubeUrl: '',
  seoTitle: '',
  seoDescription: '',
  seoKeywords: '',
  projectTags: '',
  galleryAnnotations: '',
  galleryMobileAnnotations: '',
  status: 'completed',
  featured: false,
  showOnHomepage: false,
  published: false,
}

const emptyPublicationForm: PublicationFormState = {
  title: '',
  titleEn: '',
  titlePt: '',
  slug: '',
  excerpt: '',
  excerptEn: '',
  excerptPt: '',
  content: '',
  contentEn: '',
  contentPt: '',
  image: '',
  category: 'informacion',
  seoTitle: '',
  seoDescription: '',
  seoKeywords: '',
  showInMenu: false,
  menuOrder: '0',
  published: false,
}

type PublicationBlueprint = {
  slug: string
  title: string
  category: string
  excerpt: string
  content: string
  seoTitle: string
  seoDescription: string
  seoKeywords: string
}

type ProjectMediaAnnotationDraft = {
  url: string
  category: string
  label: string
  tags: string
}

type EditorialItemDraft = {
  title: string
  description: string
  href: string
}

type EditorialProfileDraft = {
  title: string
  subtitle: string
  description: string
  href: string
  image: string
}

type PublicationSectionField = {
  key: string
  title: string
  aliases: string[]
  placeholder: string
  help: string
  rows?: number
}

const projectMediaCategorySuggestions = [
  'construccion',
  'arquitectura',
  'diseno',
  'ingenierias',
  'instalaciones',
  'supervision',
  'fiscalizacion',
  'detalle-tecnico',
  'obra-civil',
  'interiores',
  'equipamiento',
]

const studioPublicationSections: PublicationSectionField[] = [
  {
    key: 'intro',
    title: 'Introduccion',
    aliases: ['introduccion', 'intro', 'presentacion'],
    placeholder: 'Resume que es la empresa, que tipo de proyectos atiende y cual es su enfoque general.',
    help: 'Se usa como apertura de la pagina y ayuda a entender rapido a la empresa.',
    rows: 3,
  },
  {
    key: 'history',
    title: 'Historia',
    aliases: ['historia', 'trayectoria', 'history'],
    placeholder: 'Cuenta como nace la empresa, su trayectoria, experiencia y criterio de trabajo.',
    help: 'Aqui va el relato institucional y la experiencia acumulada.',
    rows: 5,
  },
  {
    key: 'team',
    title: 'Equipo tecnico',
    aliases: ['equipo tecnico', 'equipo', 'profesionales', 'technical team'],
    placeholder: 'Arquitectura y diseno | Concepto, documentacion tecnica y criterio espacial.\nIngenierias | Estructuras, sistemas y especialidades coordinadas.',
    help: 'Usa una linea por especialidad con formato Titulo | descripcion.',
    rows: 5,
  },
  {
    key: 'staff',
    title: 'Staff',
    aliases: ['staff', 'equipo base', 'equipo staff', 'core team'],
    placeholder: 'Nombre Apellido | Cargo | /foto.jpg | Perfil breve y rol dentro de la empresa | https://linkedin.com/...',
    help: 'Usa una linea por persona con formato Nombre | Cargo | foto | descripcion | link.',
    rows: 5,
  },
  {
    key: 'partners',
    title: 'Partners',
    aliases: ['partners', 'partner', 'aliados', 'alianzas'],
    placeholder: 'Partner o aliado | https://partner.com | Especialidad o aporte dentro del proyecto | /logo.jpg',
    help: 'Usa una linea por partner con formato Nombre | link | descripcion | logo.',
    rows: 4,
  },
  {
    key: 'group-photos',
    title: 'Fotos de grupo',
    aliases: ['fotos de grupo', 'fotos equipo', 'team photos', 'group photos'],
    placeholder: '/api/media/equipo-01.jpg\n/api/media/equipo-02.jpg',
    help: 'Una URL por linea para mostrar fotografias institucionales o de equipo.',
    rows: 4,
  },
  {
    key: 'references',
    title: 'Referencias',
    aliases: ['referencias', 'enlaces', 'links', 'references'],
    placeholder: 'Perfil corporativo | https://... | Presentacion institucional o referencia externa',
    help: 'Usa una linea por referencia con formato Titulo | URL | nota corta.',
    rows: 4,
  },
]

const servicesPublicationSections: PublicationSectionField[] = [
  {
    key: 'intro',
    title: 'Introduccion',
    aliases: ['introduccion', 'intro', 'presentacion', 'overview'],
    placeholder: 'Resume en una o dos frases que servicios ofrece la empresa y para que tipo de cliente o proyecto.',
    help: 'Se usa como apertura comercial del bloque de servicios.',
    rows: 3,
  },
  {
    key: 'approach',
    title: 'Enfoque',
    aliases: ['enfoque', 'alcance', 'criterio', 'approach'],
    placeholder: 'Explica como articula la empresa el criterio tecnico, el diseno, la ejecucion y el control de obra.',
    help: 'Aqui se explica el metodo y la forma de trabajar.',
    rows: 4,
  },
  {
    key: 'construction',
    title: 'Construccion',
    aliases: ['construccion', 'ejecucion', 'obra'],
    placeholder: 'Describe el alcance de construccion, ejecucion, coordinacion y control de obra.',
    help: 'Describe la linea de servicio de construccion.',
    rows: 4,
  },
  {
    key: 'consulting',
    title: 'Consultoria',
    aliases: ['consultoria', 'diseno', 'arquitectura'],
    placeholder: 'Describe consultoria de diseno, arquitectura e ingenierias especializadas.',
    help: 'Explica consultoria, diseno y soporte tecnico.',
    rows: 4,
  },
  {
    key: 'engineering',
    title: 'Ingenierias',
    aliases: ['ingenierias', 'especialidades', 'sistemas'],
    placeholder: 'Detalla estructuras, sistemas, instalaciones y soporte tecnico especializado.',
    help: 'Detalla especialidades y soporte de ingenieria.',
    rows: 4,
  },
  {
    key: 'supervision',
    title: 'Supervision y fiscalizacion',
    aliases: ['supervision y fiscalizacion', 'supervision', 'fiscalizacion', 'control'],
    placeholder: 'Explica supervision independiente, control de calidad, cumplimiento y seguimiento.',
    help: 'Explica supervision, control de calidad y fiscalizacion.',
    rows: 4,
  },
  {
    key: 'workflow',
    title: 'Proceso',
    aliases: ['proceso', 'metodologia', 'como trabajamos', 'workflow'],
    placeholder: 'Diagnostico | Relevamiento inicial, alcance y prioridades.\nEstrategia | Definicion de servicio, criterios y equipo necesario.',
    help: 'Usa una linea por paso con formato Paso | descripcion.',
    rows: 5,
  },
  {
    key: 'references',
    title: 'Referencias',
    aliases: ['referencias', 'enlaces', 'links', 'references'],
    placeholder: 'Portafolio | https://... | Link complementario o referencia externa',
    help: 'Usa una linea por referencia con formato Titulo | URL | nota corta.',
    rows: 4,
  },
]

const contactPublicationSections: PublicationSectionField[] = [
  {
    key: 'intro',
    title: 'Introduccion',
    aliases: ['introduccion', 'intro', 'presentacion', 'overview'],
    placeholder: 'Explica brevemente como debe contactarse el cliente y que tipo de consultas o proyectos atiende la empresa.',
    help: 'Es la apertura principal de la pagina de contacto.',
    rows: 3,
  },
  {
    key: 'coverage',
    title: 'Cobertura',
    aliases: ['cobertura', 'ubicacion', 'alcance', 'coverage'],
    placeholder: 'Detalla ciudades, alcance geografico o tipo de cobertura operativa.',
    help: 'Sirve para explicar donde atiende la empresa o en que contexto opera.',
    rows: 3,
  },
  {
    key: 'form-note',
    title: 'Nota del formulario',
    aliases: ['nota del formulario', 'formulario', 'mensaje', 'form note'],
    placeholder: 'Aclara que datos conviene enviar en el formulario y que tipo de respuesta puede esperar la persona.',
    help: 'Se muestra como apoyo al formulario y ayuda a guiar el mensaje del cliente.',
    rows: 4,
  },
  {
    key: 'references',
    title: 'Referencias',
    aliases: ['referencias', 'enlaces', 'links', 'references'],
    placeholder: 'Ubicacion o mapa | https://... | Enlace externo, referencia o canal adicional',
    help: 'Usa una linea por referencia con formato Titulo | URL | nota corta.',
    rows: 4,
  },
]

const quotePublicationSections: PublicationSectionField[] = [
  {
    key: 'intro',
    title: 'Introduccion',
    aliases: ['introduccion', 'intro', 'presentacion', 'overview'],
    placeholder: 'Explica brevemente que tipo de proyecto puede cotizar la empresa y que recibira la persona al enviar el formulario.',
    help: 'Es la apertura principal de la pagina de cotizacion.',
    rows: 3,
  },
  {
    key: 'scope',
    title: 'Alcance',
    aliases: ['alcance', 'proyecto', 'scope'],
    placeholder: 'Enumera que informacion conviene enviar: tipo de proyecto, servicio requerido, ubicacion, escala, plazo y referencias.',
    help: 'Sirve para guiar al cliente y mejorar la calidad del lead.',
    rows: 4,
  },
  {
    key: 'process',
    title: 'Proceso',
    aliases: ['proceso', 'siguiente paso', 'workflow', 'next step'],
    placeholder: 'Describe como revisan la solicitud, validan alcance y devuelven una respuesta tecnica o comercial.',
    help: 'Aclara que ocurrira despues del envio del formulario.',
    rows: 4,
  },
  {
    key: 'references',
    title: 'Referencias',
    aliases: ['referencias', 'enlaces', 'links', 'references'],
    placeholder: 'Proyecto similar | https://... | Referencia externa o material complementario',
    help: 'Usa una linea por referencia con formato Titulo | URL | nota corta.',
    rows: 4,
  },
]

function normalizePublicationSlug(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

function getPublicationKind(value: string) {
  const normalized = normalizePublicationSlug(value)

  if (['estudio', 'nosotros', 'sobre-nosotros', 'about'].includes(normalized)) {
    return 'studio' as const
  }

  if (['servicios', 'services', 'servicos'].includes(normalized)) {
    return 'services' as const
  }

  if (['contacto', 'contact', 'contato'].includes(normalized)) {
    return 'contact' as const
  }

  if (['cotizacion', 'cotizacion-de-proyectos', 'quote', 'quotation'].includes(normalized)) {
    return 'quote' as const
  }

  return 'generic' as const
}

function getPublicationBlueprint(kind: 'studio' | 'services' | 'contact' | 'quote'): PublicationBlueprint {
  if (kind === 'studio') {
    return {
      slug: 'estudio',
      title: 'Nosotros',
      category: 'informacion',
      excerpt: 'Presentacion de la empresa, trayectoria, equipo tecnico, staff y red de partners.',
      content: [
        '## Introduccion',
        'Resumen breve de la empresa, su enfoque y el tipo de clientes o proyectos que atiende.',
        '',
        '## Historia',
        'Cuenta como nace la empresa, su trayectoria, experiencia y criterio de trabajo.',
        '',
        '## Equipo tecnico',
        'Arquitectura y diseno | Concepto, documentacion tecnica y criterio espacial.',
        'Ingenierias | Estructuras, sistemas y especialidades coordinadas.',
        '',
        '## Staff',
        'Nombre Apellido | Cargo | /api/media/staff-01.jpg | Perfil breve y rol dentro de la empresa | https://linkedin.com/in/perfil',
        '',
        '## Partners',
        'Partner o aliado | https://partner.com | Especialidad o aporte dentro del proyecto | /api/media/partner-logo.jpg',
        '',
        '## Fotos de grupo',
        '/api/media/equipo-01.jpg',
        '/api/media/equipo-02.jpg',
        '',
        '## Referencias',
        'Perfil institucional | https://example.com | Referencia o material complementario de la empresa.',
      ].join('\n'),
      seoTitle: 'Nosotros | SSA Ingenieria',
      seoDescription: 'Conoce la trayectoria, el equipo tecnico, el staff y los partners con los que trabaja SSA Ingenieria.',
      seoKeywords: 'ssa ingenieria, nosotros, equipo tecnico, staff, partners, empresa de ingenieria',
    }
  }

  if (kind === 'contact') {
    return {
      slug: 'contacto',
      title: 'Contacto',
      category: 'informacion',
      excerpt: 'Canales directos, formulario y cobertura para iniciar una conversacion comercial o tecnica.',
      content: [
        '## Introduccion',
        'Explica en una o dos frases como debe contactarse el cliente y que tipo de consultas atiende la empresa.',
        '',
        '## Cobertura',
        'Detalla ciudades, cobertura geografica, tipo de proyecto o alcance operativo.',
        '',
        '## Nota del formulario',
        'Indica que datos conviene compartir para recibir una respuesta mas precisa: tipo de proyecto, ubicacion, alcance o plazo.',
        '',
        '## Referencias',
        'Ubicacion o mapa | https://example.com | Link a una ubicacion, agenda o referencia externa.',
      ].join('\n'),
      seoTitle: 'Contacto | SSA Ingenieria',
      seoDescription: 'Contacta a SSA Ingenieria para proyectos de construccion, supervision, arquitectura, ingenierias y consultoria tecnica.',
      seoKeywords: 'contacto ssa ingenieria, cotizacion, construccion, supervision, arquitectura, ingenieria',
    }
  }

  if (kind === 'quote') {
    return {
      slug: 'cotizacion',
      title: 'Cotizacion',
      category: 'servicio',
      excerpt: 'Formulario comercial para solicitar una cotizacion tecnica inicial de proyecto.',
      content: [
        '## Introduccion',
        'Explica en una o dos frases que tipo de proyectos puede cotizar la empresa y que recibira la persona al completar el formulario.',
        '',
        '## Alcance',
        'Indica que datos conviene compartir para responder mejor: servicio requerido, tipo de proyecto, ubicacion, escala, plazo y referencias.',
        '',
        '## Proceso',
        'Describe como revisan la solicitud, validan alcance y responden por el canal mas adecuado.',
        '',
        '## Referencias',
        'Proyecto similar | https://example.com | Caso de referencia o material complementario.',
      ].join('\n'),
      seoTitle: 'Cotizacion de proyectos | SSA Ingenieria',
      seoDescription: 'Solicita una cotizacion inicial para proyectos de construccion, arquitectura, ingenierias, supervision o consultoria tecnica.',
      seoKeywords: 'cotizacion de proyectos, presupuesto de obra, construccion, arquitectura, ingenieria, supervision',
    }
  }

  return {
    slug: 'servicios',
    title: 'Servicios',
    category: 'servicio',
    excerpt: 'Construccion, consultoria de diseno, arquitectura, ingenierias, supervision y fiscalizacion.',
      content: [
        '## Introduccion',
        'Resume en una o dos frases que servicios ofrece la empresa y para que tipo de cliente o proyecto.',
      '',
      '## Enfoque',
      'Explica como articula la empresa el criterio tecnico, el diseo, la ejecucion y el control de obra.',
      '',
      '## Construccion',
      'Describe el alcance de construccion, ejecucion, coordinacion y control de obra.',
      '',
      '## Consultoria',
      'Describe consultoria de diseno, arquitectura e ingenierias especializadas.',
      '',
      '## Ingenierias',
      'Detalla estructuras, sistemas, instalaciones y soporte tecnico especializado.',
      '',
      '## Supervision y fiscalizacion',
      'Explica supervision independiente, control de calidad, cumplimiento y seguimiento.',
      '',
        '## Proceso',
        'Diagnostico | Relevamiento inicial, alcance y prioridades.',
        'Estrategia | Definicion de servicio, criterios y equipo necesario.',
        'Control de ejecucion | Coordinacion, seguimiento y revision tecnica.',
        'Cierre y seguimiento | Entregables, ajustes y siguientes pasos.',
        '',
        '## Referencias',
        'Portafolio | https://example.com | Link complementario o referencia de soporte.',
      ].join('\n'),
    seoTitle: 'Servicios | SSA Ingenieria',
    seoDescription: 'Servicios de construccion, consultoria, arquitectura, ingenierias, supervision y fiscalizacion de obras.',
    seoKeywords: 'servicios de ingenieria, construccion, arquitectura, supervision de obras, fiscalizacion, consultoria tecnica',
  }
}

function getProjectMediaAnnotationDrafts(urlValue: string | null | undefined, annotationValue: string | null | undefined) {
  const annotationMap = new Map(parseProjectMediaAnnotations(annotationValue).map((item) => [item.url, item]))

  return parseUrlList(urlValue).map<ProjectMediaAnnotationDraft>((url) => {
    const annotation = annotationMap.get(url)

    return {
      url,
      category: annotation?.category || '',
      label: annotation?.label || '',
      tags: (annotation?.tags || []).map((tag) => formatTagLabel(tag)).filter(Boolean).join(', '),
    }
  })
}

function serializeProjectMediaAnnotationDrafts(items: ProjectMediaAnnotationDraft[]) {
  return items
    .map((item) => {
      const url = item.url.trim()

      if (!url) {
        return ''
      }

      const tags = parseTagList(item.tags).map((tag) => formatTagLabel(tag)).filter(Boolean).join(', ')
      const parts = [url, item.category.trim(), item.label.trim(), tags]

      while (parts.length > 1 && !parts[parts.length - 1]) {
        parts.pop()
      }

      return parts.join(' | ')
    })
    .filter(Boolean)
    .join('\n')
}

function patchProjectMediaAnnotationDrafts(
  items: ProjectMediaAnnotationDraft[],
  url: string,
  patch: Partial<ProjectMediaAnnotationDraft>,
) {
  return items.map((item) => (item.url === url ? { ...item, ...patch } : item))
}

function mergeTagText(currentValue: string, nextValue: string) {
  const merged = Array.from(new Set([...parseTagList(currentValue), ...parseTagList(nextValue)]))
  return merged.map((tag) => formatTagLabel(tag)).filter(Boolean).join(', ')
}

function getPublicationSectionFields(kind: 'studio' | 'services' | 'contact' | 'quote') {
  if (kind === 'studio') {
    return studioPublicationSections
  }

  if (kind === 'services') {
    return servicesPublicationSections
  }

  if (kind === 'quote') {
    return quotePublicationSections
  }

  return contactPublicationSections
}

function matchesPublicationSectionAlias(title: string, aliases: string[]) {
  const normalizedTitle = normalizePublicationSlug(title)
  const normalizedAliases = aliases.map((alias) => normalizePublicationSlug(alias))

  return normalizedAliases.includes(normalizedTitle) || normalizedAliases.some((alias) => normalizedTitle.includes(alias) || alias.includes(normalizedTitle))
}

function getGuidedPublicationSectionState(content: string | null | undefined, kind: 'studio' | 'services' | 'contact' | 'quote') {
  const fields = getPublicationSectionFields(kind)
  const sections = parseEditorialSections(content)
  const guidedSections = fields.map((field) => ({
    ...field,
    body: findEditorialSection(sections, field.aliases)?.body || '',
  }))

  const additionalSections = sections.filter(
    (section) => !fields.some((field) => matchesPublicationSectionAlias(section.title, field.aliases)),
  )

  return {
    guidedSections,
    additionalContent: additionalSections.map((section) => `## ${section.title}\n${section.body}`.trim()).filter(Boolean).join('\n\n'),
  }
}

function serializeGuidedPublicationSections(
  sections: Array<PublicationSectionField & { body: string }>,
  additionalContent: string,
) {
  const blocks = sections
    .map((section) => {
      const body = section.body.trim()
      return body ? `## ${section.title}\n${body}` : ''
    })
    .filter(Boolean)

  const extras = additionalContent.trim()

  if (extras) {
    blocks.push(extras)
  }

  return blocks.join('\n\n').trim()
}

function updateGuidedPublicationSectionContent(
  content: string | null | undefined,
  kind: 'studio' | 'services' | 'contact' | 'quote',
  key: string,
  body: string,
) {
  const { guidedSections, additionalContent } = getGuidedPublicationSectionState(content, kind)
  const nextSections = guidedSections.map((section) => (section.key === key ? { ...section, body } : section))
  return serializeGuidedPublicationSections(nextSections, additionalContent)
}

function updateGuidedPublicationAdditionalContent(
  content: string | null | undefined,
  kind: 'studio' | 'services' | 'contact' | 'quote',
  additionalContent: string,
) {
  const { guidedSections } = getGuidedPublicationSectionState(content, kind)
  return serializeGuidedPublicationSections(guidedSections, additionalContent)
}

const emptySiteForm: SiteFormState = {
  companyName: '',
  legalName: '',
  tagline: '',
  siteUrl: '',
  seoTitle: '',
  seoDescription: '',
  seoKeywords: '',
  logoUrl: '',
  faviconUrl: '',
  socialShareImageUrl: '',
  heroImages: '',
  heroImagesMobile: '',
  heroMessages: '',
  heroRotationMs: '8600',
  heroImageOpacity: '34',
  heroImageSaturation: '90',
  heroImageBrightness: '100',
  heroImageContrast: '105',
  heroImageFit: 'cover',
  heroImageTreatment: 'original',
  heroShowCompanyName: false,
  heroTextTone: 'dark',
  projectCategories: '',
  menuConfig: '',
  email: '',
  phone: '',
  whatsapp: '',
  addressLine: '',
  city: '',
  country: '',
  footerText: '',
  instagramUrl: '',
  facebookUrl: '',
  linkedinUrl: '',
  youtubeUrl: '',
  tiktokUrl: '',
}

const emptyUserForm: UserFormState = {
  username: '',
  displayName: '',
  password: '',
  role: 'editor',
  active: true,
  telegramChatId: '',
  contactPhone: '',
  workloadCapacity: '10',
  receiveLeadAlerts: true,
}

function createMenuItemDraft(label = 'Nuevo item'): MenuItemConfig {
  return {
    id:
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? `menu-${crypto.randomUUID()}`
        : `menu-${Math.random().toString(36).slice(2, 10)}`,
    label,
    href: '',
    openInNewTab: false,
    children: [],
  }
}

const emptyTelegramForm: TelegramFormState = {
  enabled: false,
  botToken: '',
  botUsername: '',
  webhookUrl: '',
  webhookSecret: '',
  allowedUserIds: '',
  allowedChatIds: '',
  approverUserIds: '',
  autoCreateReviews: true,
  autoApproveKnownUsers: false,
  defaultProjectCategory: 'telegram',
  defaultProjectStatus: 'received',
}

const providers = [
  { id: 'default', name: 'Z-AI (Default)', models: ['default'], defaultModel: 'default', defaultBaseUrl: '' },
  { id: 'openai', name: 'OpenAI', models: ['gpt-4o-mini', 'gpt-4o', 'gpt-4.1-mini'], defaultModel: 'gpt-4o-mini', defaultBaseUrl: 'https://api.openai.com/v1' },
  { id: 'openrouter', name: 'OpenRouter', models: ['openai/gpt-4o-mini', 'anthropic/claude-3.5-sonnet', 'google/gemini-2.5-flash'], defaultModel: 'openai/gpt-4o-mini', defaultBaseUrl: 'https://openrouter.ai/api/v1' },
  { id: 'openai-compatible', name: 'OpenAI Compatible', models: ['custom-model'], defaultModel: '', defaultBaseUrl: '' },
  { id: 'google', name: 'Google AI', models: ['gemini-2.5-flash', 'gemini-2.5-pro', 'gemini-2.5-flash-image'], defaultModel: 'gemini-2.5-flash', defaultBaseUrl: 'https://generativelanguage.googleapis.com/v1beta' },
  { id: 'anthropic', name: 'Anthropic', models: ['claude-3-5-sonnet-latest', 'claude-3-5-haiku-latest'], defaultModel: 'claude-3-5-sonnet-latest', defaultBaseUrl: 'https://api.anthropic.com/v1' },
]

const imageProviders = [
  { id: 'google', name: 'Google AI Studio', models: ['gemini-3.1-flash-image-preview', 'gemini-2.5-flash-image'], defaultModel: 'gemini-3.1-flash-image-preview', defaultBaseUrl: 'https://generativelanguage.googleapis.com/v1beta' },
  { id: 'openrouter', name: 'OpenRouter', models: ['google/gemini-3.1-flash-image-preview', 'google/gemini-2.5-flash-image-preview', 'openai/gpt-4o-mini'], defaultModel: 'google/gemini-3.1-flash-image-preview', defaultBaseUrl: 'https://openrouter.ai/api/v1' },
  { id: 'openai-compatible', name: 'OpenAI Compatible', models: ['custom-image-model'], defaultModel: '', defaultBaseUrl: '' },
] as const

function clampIntegerString(value: string, fallback: number, min: number, max: number) {
  const parsed = Number.parseInt(value, 10)

  if (Number.isNaN(parsed)) {
    return String(fallback)
  }

  return String(Math.min(max, Math.max(min, parsed)))
}

function normalizeChoice<T extends string>(value: string, fallback: T, options: readonly T[]): T {
  return options.includes(value as T) ? (value as T) : fallback
}

function clampPreviewNumber(value: string, fallback: number, min: number, max: number) {
  const parsed = Number(value)

  if (!Number.isFinite(parsed)) {
    return fallback
  }

  return Math.min(max, Math.max(min, parsed))
}

function getHeroPreviewStyles(siteForm: SiteFormState) {
  const treatment = normalizeChoice(siteForm.heroImageTreatment, 'original', ['editorial', 'original', 'enhanced', 'monochrome'] as const)
  const fit = normalizeChoice(siteForm.heroImageFit, 'cover', ['cover', 'contain'] as const)
  const brightness = clampPreviewNumber(siteForm.heroImageBrightness, 100, 70, 150)
  const contrast = clampPreviewNumber(siteForm.heroImageContrast, 105, 80, 160)
  const saturation = clampPreviewNumber(siteForm.heroImageSaturation, 90, 0, 160)
  const opacity = treatment === 'original' ? 1 : clampPreviewNumber(siteForm.heroImageOpacity, 34, 5, 70) / 100
  const overlayOpacity = treatment === 'original' ? 0 : Math.max(0.16, Math.min(0.56, 0.58 - opacity * 0.45))
  const grayscale = treatment === 'monochrome' ? 100 : Math.max(0, Math.round(100 - saturation * 0.38))
  const textTone = siteForm.heroTextTone === 'light' ? 'light' : 'dark'

  const filter =
    treatment === 'original'
      ? `brightness(${brightness / 100}) contrast(${contrast / 100})`
      : treatment === 'enhanced'
        ? `grayscale(8%) saturate(${Math.max(1, saturation / 100 * 1.08)}) brightness(${brightness / 100}) contrast(${contrast / 100})`
        : `grayscale(${grayscale}%) saturate(${Math.max(0, saturation / 100)}) brightness(${brightness / 100}) contrast(${contrast / 100})`

  return {
    fit,
    opacity,
    filter,
    overlayOpacity,
    textTone,
  }
}

function removeUrlFromList(value: string | null | undefined, urlToRemove: string) {
  return parseUrlList(value).filter((item) => item !== urlToRemove).join('\n')
}

function removeAnnotationFromList(value: string | null | undefined, urlToRemove: string) {
  return parseLineList(value)
    .filter((line) => line.split('|')[0]?.trim() !== urlToRemove)
    .join('\n')
}

function moveUrlToFront(value: string | null | undefined, urlToPromote: string) {
  const urls = parseUrlList(value)

  if (!urls.includes(urlToPromote)) {
    return urls.join('\n')
  }

  return [urlToPromote, ...urls.filter((item) => item !== urlToPromote)].join('\n')
}

function mergeUniqueUrls(currentValue: string | null | undefined, nextUrls: string[], position: 'prepend' | 'append' = 'prepend') {
  const current = parseUrlList(currentValue)
  const merged = position === 'prepend' ? [...nextUrls, ...current] : [...current, ...nextUrls]
  return Array.from(new Set(merged.filter(Boolean))).join('\n')
}

function replaceUrlsInValue(
  currentValue: string | null | undefined,
  replacements: Array<{ sourceUrl: string; url: string }>,
) {
  const replacementMap = new Map(
    replacements
      .filter((item) => item.sourceUrl.trim() && item.url.trim())
      .map((item) => [item.sourceUrl.trim(), item.url.trim()]),
  )

  return parseUrlList(currentValue)
    .map((item) => replacementMap.get(item) || item)
    .join('\n')
}

function isRemoteHttpUrl(value: string | null | undefined) {
  return /^https?:\/\//i.test((value || '').trim())
}

function parseStoredJson<T>(value: string | null | undefined, fallback: T): T {
  if (!value?.trim()) {
    return fallback
  }

  try {
    return JSON.parse(value) as T
  } catch {
    return fallback
  }
}

function getWhatsappHref(phone: string | null | undefined) {
  const digits = (phone || '').replace(/[^\d]/g, '')
  return digits ? `https://wa.me/${digits}` : ''
}

function getPhoneHref(phone: string | null | undefined) {
  const normalized = (phone || '').trim()
  return normalized ? `tel:${normalized}` : ''
}

function getMailHref(email: string | null | undefined) {
  const normalized = (email || '').trim()
  return normalized ? `mailto:${normalized}` : ''
}

function getTelegramHref(handle: string | null | undefined) {
  const normalized = (handle || '').trim().replace(/^@/, '')
  return normalized ? `https://t.me/${normalized}` : ''
}

function formatDurationShort(seconds: number | null | undefined) {
  const total = Math.max(0, Math.round(seconds || 0))

  if (total < 60) {
    return `${total}s`
  }

  const minutes = Math.floor(total / 60)
  const remainder = total % 60
  return remainder > 0 ? `${minutes}m ${remainder}s` : `${minutes}m`
}

const COUNTRY_CENTROIDS: Record<string, { lat: number; lon: number }> = {
  bolivia: { lat: -16.29, lon: -63.59 },
  bo: { lat: -16.29, lon: -63.59 },
  argentina: { lat: -38.41, lon: -63.62 },
  ar: { lat: -38.41, lon: -63.62 },
  brasil: { lat: -14.24, lon: -51.93 },
  brazil: { lat: -14.24, lon: -51.93 },
  br: { lat: -14.24, lon: -51.93 },
  chile: { lat: -35.67, lon: -71.54 },
  cl: { lat: -35.67, lon: -71.54 },
  peru: { lat: -9.19, lon: -75.02 },
  pe: { lat: -9.19, lon: -75.02 },
  paraguay: { lat: -23.44, lon: -58.44 },
  py: { lat: -23.44, lon: -58.44 },
  uruguay: { lat: -32.52, lon: -55.77 },
  uy: { lat: -32.52, lon: -55.77 },
  colombia: { lat: 4.57, lon: -74.3 },
  co: { lat: 4.57, lon: -74.3 },
  ecuador: { lat: -1.83, lon: -78.18 },
  ec: { lat: -1.83, lon: -78.18 },
  mexico: { lat: 23.63, lon: -102.55 },
  mx: { lat: 23.63, lon: -102.55 },
  usa: { lat: 39.82, lon: -98.58 },
  'united states': { lat: 39.82, lon: -98.58 },
  us: { lat: 39.82, lon: -98.58 },
  canada: { lat: 56.13, lon: -106.35 },
  ca: { lat: 56.13, lon: -106.35 },
  spain: { lat: 40.46, lon: -3.75 },
  espana: { lat: 40.46, lon: -3.75 },
  españa: { lat: 40.46, lon: -3.75 },
  es: { lat: 40.46, lon: -3.75 },
  portugal: { lat: 39.4, lon: -8.22 },
  pt: { lat: 39.4, lon: -8.22 },
  france: { lat: 46.23, lon: 2.21 },
  fr: { lat: 46.23, lon: 2.21 },
  germany: { lat: 51.17, lon: 10.45 },
  de: { lat: 51.17, lon: 10.45 },
  italy: { lat: 41.87, lon: 12.57 },
  it: { lat: 41.87, lon: 12.57 },
  uk: { lat: 55.37, lon: -3.43 },
  'united kingdom': { lat: 55.37, lon: -3.43 },
  gb: { lat: 55.37, lon: -3.43 },
  australia: { lat: -25.27, lon: 133.77 },
  au: { lat: -25.27, lon: 133.77 },
  india: { lat: 20.59, lon: 78.96 },
  in: { lat: 20.59, lon: 78.96 },
}

function normalizeGeoKey(value: string | null | undefined) {
  return (value || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

function getCountryCentroid(label: string | null | undefined) {
  const normalized = normalizeGeoKey(label)
  return COUNTRY_CENTROIDS[normalized] || null
}

function projectMapPoint(lat: number, lon: number) {
  const x = ((lon + 180) / 360) * 100
  const y = ((90 - lat) / 180) * 100
  return { x, y }
}

function buildTrafficMapPoints(siteAnalytics: SiteAnalyticsData | null) {
  if (!siteAnalytics) return []

  return (siteAnalytics.topCountries || [])
    .map((item) => {
      const centroid = getCountryCentroid(item.label)
      if (!centroid) return null

      return {
        label: item.label,
        count: item.value,
        ...projectMapPoint(centroid.lat, centroid.lon),
      }
    })
    .filter((item): item is { label: string; count: number; x: number; y: number } => Boolean(item))
}

function getPreviewItemTitle(item: MediaPreviewItem) {
  if (item.label?.trim()) {
    return item.label.trim()
  }

  if (item.fileName?.trim()) {
    return item.fileName.trim()
  }

  const parts = item.url.split('/')
  return parts[parts.length - 1] || item.url
}

function isPreviewVideo(item: MediaPreviewItem) {
  return item.kind === 'video' || isVideoUrl(item.url)
}

function MediaPreviewGrid({
  items,
  emptyLabel,
  onRemove,
  badgeLabel,
  renderActions,
}: {
  items: MediaPreviewItem[]
  emptyLabel?: string
  onRemove?: (item: MediaPreviewItem) => void
  badgeLabel?: (item: MediaPreviewItem) => string | null | undefined
  renderActions?: (item: MediaPreviewItem) => ReactNode
}) {
  if (items.length === 0) {
    return emptyLabel ? <p className="text-xs text-zinc-500">{emptyLabel}</p> : null
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((item, index) => (
        <div key={item.id || `${item.url}-${index}`} className="overflow-hidden rounded-xl border border-zinc-200 bg-white">
          <div className="relative aspect-[4/3] bg-zinc-100">
            {isPreviewVideo(item) ? (
              <video src={item.url} className="h-full w-full object-cover" controls muted playsInline preload="metadata" />
            ) : (
              <img src={item.url} alt={getPreviewItemTitle(item)} className="h-full w-full object-cover" loading="lazy" />
            )}
          </div>
          <div className="space-y-2 border-t border-zinc-200 px-3 py-2">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="break-all text-xs font-medium leading-5 text-zinc-800">{getPreviewItemTitle(item)}</p>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <p className="text-[11px] text-zinc-500">{isPreviewVideo(item) ? 'Video' : 'Imagen'}</p>
                  {badgeLabel?.(item) ? (
                    <span className="inline-flex rounded-full bg-zinc-900 px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.18em] text-white">
                      {badgeLabel(item)}
                    </span>
                  ) : null}
                </div>
              </div>
              {onRemove ? (
                <Button type="button" variant="outline" className="h-8 px-2 text-[11px]" onClick={() => onRemove(item)}>
                  Quitar
                </Button>
              ) : null}
            </div>
            {renderActions ? <div className="flex flex-wrap gap-2">{renderActions(item)}</div> : null}
          </div>
        </div>
      ))}
    </div>
  )
}

function ProjectMediaAnnotationList({
  items,
  categorySuggestions,
  categoryListId,
  emptyLabel,
  onChange,
  onRemove,
}: {
  items: ProjectMediaAnnotationDraft[]
  categorySuggestions: string[]
  categoryListId: string
  emptyLabel?: string
  onChange: (url: string, patch: Partial<ProjectMediaAnnotationDraft>) => void
  onRemove?: (url: string) => void
}) {
  if (items.length === 0) {
    return emptyLabel ? <p className="text-xs text-zinc-500">{emptyLabel}</p> : null
  }

  return (
    <div className="space-y-4">
      <datalist id={categoryListId}>
        {categorySuggestions.map((value) => (
          <option key={value} value={value} />
        ))}
      </datalist>
      {items.map((item, index) => {
        const tagPreview = parseTagList(item.tags)

        return (
          <div key={item.url} className="grid gap-4 rounded-xl border border-zinc-200 bg-white p-3 lg:grid-cols-[190px_minmax(0,1fr)]">
            <div className="overflow-hidden rounded-lg bg-zinc-100">
              <div className="relative aspect-[4/3]">
                <img src={item.url} alt={item.label || `Foto ${index + 1}`} className="h-full w-full object-cover" loading="lazy" />
              </div>
            </div>
            <div className="min-w-0 space-y-3 overflow-hidden">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-zinc-800">Foto {index + 1}</p>
                  <p className="break-all text-[11px] leading-5 text-zinc-500">{item.url}</p>
                </div>
                {onRemove ? (
                  <Button type="button" variant="outline" className="h-8 px-2 text-[11px]" onClick={() => onRemove(item.url)}>
                    Quitar
                  </Button>
                ) : null}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-700">Categoria</label>
                  <Input
                    value={item.category}
                    list={categoryListId}
                    onChange={(event) => onChange(item.url, { category: event.target.value })}
                    placeholder="construccion, instalaciones, diseno..."
                    className="text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-700">Texto corto</label>
                  <Input
                    value={item.label}
                    onChange={(event) => onChange(item.url, { label: event.target.value })}
                    placeholder="Avance de obra, fachada, detalle tecnico..."
                    className="text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700">Etiquetas</label>
                <Input
                  value={item.tags}
                  onChange={(event) => onChange(item.url, { tags: event.target.value })}
                  placeholder="#construccion, #detalle-tecnico, #arquitectura"
                  className="text-sm"
                />
                {tagPreview.length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {tagPreview.map((tag) => (
                      <span key={`${item.url}-${tag}`} className="rounded-full border border-zinc-200 px-2.5 py-1 text-[11px] font-mono text-zinc-600">
                        {formatTagLabel(tag)}
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

function serializeEditorialItemDrafts(items: EditorialItemDraft[], includeHref = true) {
  return items
    .map((item) => {
      const parts = [item.title.trim()]

      if (includeHref && item.href.trim()) {
        parts.push(item.href.trim())
      }

      if (item.description.trim()) {
        parts.push(item.description.trim())
      }

      return parts.filter(Boolean).join(' | ')
    })
    .filter(Boolean)
    .join('\n')
}

function parseEditorialItemDrafts(value: string | null | undefined) {
  return parseEditorialItems(value).map<EditorialItemDraft>((item) => ({
    title: item.title || '',
    description: item.description || '',
    href: item.href || '',
  }))
}

function serializeEditorialProfileDrafts(items: EditorialProfileDraft[]) {
  return items
    .map((item) =>
      [item.title.trim(), item.subtitle.trim(), item.image.trim(), item.description.trim(), item.href.trim()]
        .filter(Boolean)
        .join(' | '),
    )
    .filter(Boolean)
    .join('\n')
}

function parseEditorialProfileDrafts(value: string | null | undefined) {
  return parseEditorialProfiles(value).map<EditorialProfileDraft>((item) => ({
    title: item.title || '',
    subtitle: item.subtitle || '',
    description: item.description || '',
    href: item.href || '',
    image: item.image || '',
  }))
}

function EditorialItemListEditor({
  items,
  allowHref = false,
  titlePlaceholder,
  descriptionPlaceholder,
  hrefPlaceholder,
  addLabel,
  onChange,
}: {
  items: EditorialItemDraft[]
  allowHref?: boolean
  titlePlaceholder: string
  descriptionPlaceholder: string
  hrefPlaceholder?: string
  addLabel: string
  onChange: (items: EditorialItemDraft[]) => void
}) {
  const safeItems = items.length > 0 ? items : [{ title: '', description: '', href: '' }]

  return (
    <div className="space-y-3">
      {safeItems.map((item, index) => (
        <div key={`${item.title}-${index}`} className="rounded-lg border border-zinc-200 bg-white p-3 space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="min-w-0">
              <Input
                value={item.title}
                onChange={(event) => onChange(safeItems.map((entry, entryIndex) => (entryIndex === index ? { ...entry, title: event.target.value } : entry)))}
                placeholder={titlePlaceholder}
                className="text-sm"
              />
            </div>
            {allowHref ? (
              <div className="min-w-0">
                <Input
                  value={item.href}
                  onChange={(event) => onChange(safeItems.map((entry, entryIndex) => (entryIndex === index ? { ...entry, href: event.target.value } : entry)))}
                  placeholder={hrefPlaceholder || 'https://...'}
                  className="text-sm"
                />
              </div>
            ) : null}
          </div>
          <Textarea
            value={item.description}
            onChange={(event) => onChange(safeItems.map((entry, entryIndex) => (entryIndex === index ? { ...entry, description: event.target.value } : entry)))}
            rows={3}
            placeholder={descriptionPlaceholder}
            className="text-sm"
          />
          <div className="flex justify-end">
            <Button type="button" variant="outline" className="h-8 px-2 text-[11px]" onClick={() => onChange(safeItems.filter((_, entryIndex) => entryIndex !== index))}>
              Quitar
            </Button>
          </div>
        </div>
      ))}
      <Button type="button" variant="outline" className="text-xs" onClick={() => onChange([...safeItems, { title: '', description: '', href: '' }])}>
        <Plus className="mr-1 h-4 w-4" />
        {addLabel}
      </Button>
    </div>
  )
}

function EditorialProfileListEditor({
  items,
  addLabel,
  titlePlaceholder,
  subtitlePlaceholder,
  descriptionPlaceholder,
  imagePlaceholder,
  hrefPlaceholder,
  onChange,
}: {
  items: EditorialProfileDraft[]
  addLabel: string
  titlePlaceholder: string
  subtitlePlaceholder: string
  descriptionPlaceholder: string
  imagePlaceholder: string
  hrefPlaceholder: string
  onChange: (items: EditorialProfileDraft[]) => void
}) {
  const safeItems = items.length > 0 ? items : [{ title: '', subtitle: '', description: '', href: '', image: '' }]

  return (
    <div className="space-y-3">
      {safeItems.map((item, index) => (
        <div key={`${item.title}-${index}`} className="rounded-lg border border-zinc-200 bg-white p-3 space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="min-w-0">
              <Input
                value={item.title}
                onChange={(event) => onChange(safeItems.map((entry, entryIndex) => (entryIndex === index ? { ...entry, title: event.target.value } : entry)))}
                placeholder={titlePlaceholder}
                className="text-sm"
              />
            </div>
            <div className="min-w-0">
              <Input
                value={item.subtitle}
                onChange={(event) => onChange(safeItems.map((entry, entryIndex) => (entryIndex === index ? { ...entry, subtitle: event.target.value } : entry)))}
                placeholder={subtitlePlaceholder}
                className="text-sm"
              />
            </div>
          </div>
          <Textarea
            value={item.description}
            onChange={(event) => onChange(safeItems.map((entry, entryIndex) => (entryIndex === index ? { ...entry, description: event.target.value } : entry)))}
            rows={3}
            placeholder={descriptionPlaceholder}
            className="text-sm"
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="min-w-0">
              <Input
                value={item.image}
                onChange={(event) => onChange(safeItems.map((entry, entryIndex) => (entryIndex === index ? { ...entry, image: event.target.value } : entry)))}
                placeholder={imagePlaceholder}
                className="text-sm"
              />
            </div>
            <div className="min-w-0">
              <Input
                value={item.href}
                onChange={(event) => onChange(safeItems.map((entry, entryIndex) => (entryIndex === index ? { ...entry, href: event.target.value } : entry)))}
                placeholder={hrefPlaceholder}
                className="text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end">
            <Button type="button" variant="outline" className="h-8 px-2 text-[11px]" onClick={() => onChange(safeItems.filter((_, entryIndex) => entryIndex !== index))}>
              Quitar
            </Button>
          </div>
        </div>
      ))}
      <Button type="button" variant="outline" className="text-xs" onClick={() => onChange([...safeItems, { title: '', subtitle: '', description: '', href: '', image: '' }])}>
        <Plus className="mr-1 h-4 w-4" />
        {addLabel}
      </Button>
    </div>
  )
}

function EditorialMediaUrlListEditor({
  urls,
  addLabel,
  placeholder,
  onChange,
}: {
  urls: string[]
  addLabel: string
  placeholder: string
  onChange: (urls: string[]) => void
}) {
  const safeUrls = urls.length > 0 ? urls : ['']

  return (
    <div className="space-y-3">
      {safeUrls.map((url, index) => (
        <div key={`${url}-${index}`} className="rounded-lg border border-zinc-200 bg-white p-3 space-y-3">
          <Input
            value={url}
            onChange={(event) => onChange(safeUrls.map((entry, entryIndex) => (entryIndex === index ? event.target.value : entry)))}
            placeholder={placeholder}
            className="text-sm"
          />
          {url.trim() ? (
            <div className="overflow-hidden rounded-lg bg-zinc-100">
              <div className="relative aspect-[4/3]">
                <img src={url} alt={`Media ${index + 1}`} className="h-full w-full object-cover" loading="lazy" />
              </div>
            </div>
          ) : null}
          <div className="flex justify-end">
            <Button type="button" variant="outline" className="h-8 px-2 text-[11px]" onClick={() => onChange(safeUrls.filter((_, entryIndex) => entryIndex !== index))}>
              Quitar
            </Button>
          </div>
        </div>
      ))}
      <Button type="button" variant="outline" className="text-xs" onClick={() => onChange([...safeUrls, ''])}>
        <Plus className="mr-1 h-4 w-4" />
        {addLabel}
      </Button>
    </div>
  )
}

interface AdminPanelProps {
  initialOpen?: boolean
  hideLauncher?: boolean
  fullPage?: boolean
}

const leadStatusOptions = [
  { value: 'new', label: 'Nuevo', tone: 'bg-zinc-100 text-zinc-700' },
  { value: 'contacted', label: 'Contactado', tone: 'bg-sky-100 text-sky-700' },
  { value: 'proposal', label: 'Cotizacion', tone: 'bg-violet-100 text-violet-700' },
  { value: 'won', label: 'Ganado', tone: 'bg-emerald-100 text-emerald-700' },
  { value: 'lost', label: 'Perdido', tone: 'bg-rose-100 text-rose-700' },
  { value: 'archived', label: 'Archivado', tone: 'bg-zinc-200 text-zinc-700' },
] as const

const leadPriorityOptions = [
  { value: 'low', label: 'Baja', tone: 'bg-zinc-100 text-zinc-700' },
  { value: 'normal', label: 'Normal', tone: 'bg-sky-100 text-sky-700' },
  { value: 'high', label: 'Alta', tone: 'bg-amber-100 text-amber-700' },
  { value: 'urgent', label: 'Urgente', tone: 'bg-rose-100 text-rose-700' },
] as const

function formatDateTimeLocalValue(value: string | null | undefined) {
  if (!value) {
    return ''
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return ''
  }

  const adjusted = new Date(date.getTime() - date.getTimezoneOffset() * 60000)
  return adjusted.toISOString().slice(0, 16)
}

function isLeadFollowUpDue(value: string | null | undefined) {
  if (!value) {
    return false
  }

  const date = new Date(value)
  return !Number.isNaN(date.getTime()) && date.getTime() <= Date.now()
}

export function AdminPanel({ initialOpen = false, hideLauncher = false, fullPage = false }: AdminPanelProps) {
  const { t, language } = useLanguage()
  const [isOpen, setIsOpen] = useState(initialOpen)
  const [activeTab, setActiveTab] = useState<TabType>('analytics')
  const [projects, setProjects] = useState<Project[]>([])
  const [publications, setPublications] = useState<Publication[]>([])
  const [contacts, setContacts] = useState<Contact[]>([])
  const [chatLeads, setChatLeads] = useState<ChatLead[]>([])
  const [chatConversations, setChatConversations] = useState<ChatConversationLog[]>([])
  const [users, setUsers] = useState<AdminUser[]>([])
  const [siteAnalytics, setSiteAnalytics] = useState<SiteAnalyticsData | null>(null)
  const [reviews, setReviews] = useState<ApprovalItemType[]>([])
  const [automationLogs, setAutomationLogs] = useState<AutomationLogEntry[]>([])
  const [chatConfig, setChatConfig] = useState<ChatConfigType | null>(null)
  const [loading, setLoading] = useState(false)
  const [authLoading, setAuthLoading] = useState(false)
  const [leadFilter, setLeadFilter] = useState<'all' | 'attention' | 'new' | 'contacted' | 'proposal' | 'won' | 'lost' | 'archived'>('all')
  const [leadSavingId, setLeadSavingId] = useState<string | null>(null)
  const [contactSavingId, setContactSavingId] = useState<string | null>(null)
  const [crmSummaryTarget, setCrmSummaryTarget] = useState<string | null>(null)
  const [crmSort, setCrmSort] = useState<'follow-up' | 'recent' | 'priority'>('follow-up')
  const [requestFilter, setRequestFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending')
  const [uploadingField, setUploadingField] = useState<string | null>(null)
  const [projectAiLoading, setProjectAiLoading] = useState(false)
  const [projectMediaAiLoading, setProjectMediaAiLoading] = useState<'desktop' | 'mobile' | null>(null)
  const [publicationAiLoading, setPublicationAiLoading] = useState(false)
  const [siteSeoLoading, setSiteSeoLoading] = useState(false)
  const [siteSocialImageAssistLoading, setSiteSocialImageAssistLoading] = useState(false)
  const [salesPromptLoading, setSalesPromptLoading] = useState(false)
  const [managementReport, setManagementReport] = useState('')
  const [managementReportMeta, setManagementReportMeta] = useState<{ provider?: string | null; model?: string | null } | null>(null)
  const [managementReportLoading, setManagementReportLoading] = useState(false)
  const [projectImageAssistLoading, setProjectImageAssistLoading] = useState(false)
  const [heroImageAssistLoading, setHeroImageAssistLoading] = useState(false)
  const [publicationImageAssistLoading, setPublicationImageAssistLoading] = useState(false)
  const [projectEditorStep, setProjectEditorStep] = useState<'overview' | 'media' | 'seo' | 'publish'>('overview')
  const [siteView, setSiteView] = useState<'general' | 'seo' | 'hero' | 'contact' | 'analytics'>('general')
  const [telegramView, setTelegramView] = useState<'config' | 'logs'>('config')
  const [aiLangTab, setAiLangTab] = useState<'es' | 'en' | 'pt'>('es')
  const [automationActionId, setAutomationActionId] = useState<string | null>(null)
  const [session, setSession] = useState<SessionState>({
    checking: false,
    configured: false,
    authenticated: false,
    role: null,
    username: null,
    root: false,
  })
  const [adminUsername, setAdminUsername] = useState('admin')
  const [adminPassword, setAdminPassword] = useState('')
  const [projectImageTreatment, setProjectImageTreatment] = useState<'original' | 'enhanced' | 'editorial' | 'monochrome'>('enhanced')
  const [projectImageFitMode, setProjectImageFitMode] = useState<'cover' | 'contain'>('cover')
  const [heroImageTreatment, setHeroImageTreatment] = useState<'original' | 'enhanced' | 'editorial' | 'monochrome'>('editorial')
  const [publicationImageTreatment, setPublicationImageTreatment] = useState<'original' | 'enhanced' | 'editorial' | 'monochrome'>('enhanced')
  const [siteSocialImageTreatment, setSiteSocialImageTreatment] = useState<'original' | 'enhanced' | 'editorial' | 'monochrome'>('editorial')
  const [dragLeadId, setDragLeadId] = useState<string | null>(null)
  const [dragLeadColumn, setDragLeadColumn] = useState<string | null>(null)
  const [projectImageVariants, setProjectImageVariants] = useState<PreparedImageResult | null>(null)
  const [heroImageVariants, setHeroImageVariants] = useState<PreparedImageResult | null>(null)
  const [publicationImageVariants, setPublicationImageVariants] = useState<PreparedImageResult | null>(null)
  const [siteSocialImageVariants, setSiteSocialImageVariants] = useState<PreparedImageResult | null>(null)

  const [projectForm, setProjectForm] = useState<ProjectFormState>(emptyProjectForm)
  const [publicationForm, setPublicationForm] = useState<PublicationFormState>(emptyPublicationForm)
  const [siteForm, setSiteForm] = useState<SiteFormState>(emptySiteForm)
  const [menuItems, setMenuItems] = useState<MenuItemConfig[]>([])
  const [telegramForm, setTelegramForm] = useState<TelegramFormState>(emptyTelegramForm)
  const [userForm, setUserForm] = useState<UserFormState>(emptyUserForm)
  const [aiForm, setAiForm] = useState({
    enabled: false, provider: 'default', apiKey: '', apiBaseUrl: '', model: '',
    automationProvider: 'google', automationApiKey: '', automationApiBaseUrl: 'https://generativelanguage.googleapis.com/v1beta', automationModel: 'gemini-2.5-flash',
    automationFallbackProvider: 'openrouter', automationFallbackApiKey: '', automationFallbackApiBaseUrl: 'https://openrouter.ai/api/v1', automationFallbackModel: 'openai/gpt-4o-mini',
    imageProvider: 'google', imageApiKey: '', imageApiBaseUrl: 'https://generativelanguage.googleapis.com/v1beta', imageModel: 'gemini-3.1-flash-image-preview', imagePrompt: '',
    systemPrompt: '', systemPromptEn: '', systemPromptPt: '',
    welcomeMessage: '', welcomeMessageEn: '', welcomeMessagePt: '',
    fallbackMessage: '', fallbackMessageEn: '', fallbackMessagePt: '',
    companyName: '', companyInfo: '', companyInfoEn: '', companyInfoPt: '',
    temperature: 0.7, maxTokens: 1000
  })

  const [editingProject, setEditingProject] = useState<Project | null>(null)
  const [editingPublication, setEditingPublication] = useState<Publication | null>(null)
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null)
  const [showProjectDialog, setShowProjectDialog] = useState(false)
  const [showPublicationDialog, setShowPublicationDialog] = useState(false)
  const projectCategoryOptions = useMemo(
    () => getProjectCategories(siteForm.projectCategories, projects.map((project) => project.category)),
    [projects, siteForm.projectCategories],
  )
  const heroPreviewImage = useMemo(() => parseUrlList(siteForm.heroImages)[0] || '', [siteForm.heroImages])
  const heroPreviewMobileImage = useMemo(
    () => parseUrlList(siteForm.heroImagesMobile)[0] || heroPreviewImage,
    [heroPreviewImage, siteForm.heroImagesMobile],
  )
  const heroPreviewMessages = useMemo(() => parseLineList(siteForm.heroMessages), [siteForm.heroMessages])
  const heroPreviewMessage = heroPreviewMessages[0] || siteForm.companyName || 'SSA Ingenieria'
  const heroSharePreviewImage = useMemo(
    () =>
      [...parseUrlList(siteForm.heroImages), ...parseUrlList(siteForm.heroImagesMobile)].find((url) => !isVideoUrl(url)) || '',
    [siteForm.heroImages, siteForm.heroImagesMobile],
  )
  const seoPreviewImage = useMemo(() => {
    const explicit = siteForm.socialShareImageUrl.trim()
    return explicit || heroSharePreviewImage
  }, [heroSharePreviewImage, siteForm.socialShareImageUrl])
  const seoPreviewTitle = useMemo(() => getSeoTitle(siteForm), [siteForm])
  const seoPreviewDescription = useMemo(() => getSeoDescription(siteForm), [siteForm])
  const seoPreviewUrl = useMemo(() => getSiteUrl(siteForm), [siteForm])
  const seoPreviewHost = useMemo(() => {
    try {
      return new URL(seoPreviewUrl).host.replace(/^www\./, '')
    } catch {
      return seoPreviewUrl.replace(/^https?:\/\//, '')
    }
  }, [seoPreviewUrl])
  const heroPreviewStyles = useMemo(() => getHeroPreviewStyles(siteForm), [siteForm])
  const projectMediaSummary = useMemo(
    () => ({
      galleryCount: parseUrlList(projectForm.gallery).length,
      galleryMobileCount: parseUrlList(projectForm.galleryMobile).length,
      hasVideo: Boolean(projectForm.videoUrl.trim()),
      hasDesktop: Boolean(projectForm.mainImage.trim()),
      hasMobile: Boolean(projectForm.mainImageMobile.trim()),
    }),
    [projectForm.gallery, projectForm.galleryMobile, projectForm.mainImage, projectForm.mainImageMobile, projectForm.videoUrl],
  )
  const projectTagPreview = useMemo(() => parseTagList(projectForm.projectTags), [projectForm.projectTags])
  const projectGalleryAnnotationDrafts = useMemo(
    () => getProjectMediaAnnotationDrafts(projectForm.gallery, projectForm.galleryAnnotations),
    [projectForm.gallery, projectForm.galleryAnnotations],
  )
  const projectGalleryMobileAnnotationDrafts = useMemo(
    () => getProjectMediaAnnotationDrafts(projectForm.galleryMobile, projectForm.galleryMobileAnnotations),
    [projectForm.galleryMobile, projectForm.galleryMobileAnnotations],
  )
  const projectMediaCategoryOptions = useMemo(
    () =>
      Array.from(
        new Set(
          [projectForm.category, ...projectCategoryOptions, ...projectMediaCategorySuggestions]
            .map((value) => value.trim())
            .filter(Boolean),
        ),
      ),
    [projectCategoryOptions, projectForm.category],
  )
  const projectGalleryAnnotationCount = useMemo(
    () => parseProjectMediaAnnotations(projectForm.galleryAnnotations).length,
    [projectForm.galleryAnnotations],
  )
  const projectGalleryMobileAnnotationCount = useMemo(
    () => parseProjectMediaAnnotations(projectForm.galleryMobileAnnotations).length,
    [projectForm.galleryMobileAnnotations],
  )
  const projectPublishValidation = useMemo(() => {
    const blockers: string[] = []
    const warnings: string[] = []

    if (!projectForm.title.trim()) blockers.push('Falta un título del proyecto.')
    if (!projectForm.category.trim()) blockers.push('Falta la categoría principal.')
    if (!projectForm.description.trim()) blockers.push('Falta una descripción corta.')
    if (!projectForm.fullDescription.trim()) warnings.push('Conviene completar una descripción más amplia para la ficha.')
    if (!projectForm.mainImage.trim()) blockers.push('Falta una imagen principal desktop.')
    if (!projectForm.mainImageMobile.trim()) warnings.push('No hay imagen principal específica para mobile.')
    if (!projectMediaSummary.galleryCount && !projectForm.videoUrl.trim()) warnings.push('Conviene añadir galería o video para enriquecer la presentación.')
    if (!projectForm.location.trim()) warnings.push('La ubicación mejora la lectura comercial del proyecto.')
    if (!projectForm.client.trim()) warnings.push('Agregar cliente ayuda a contextualizar la obra.')
    if (!projectTagPreview.length) warnings.push('Agregar etiquetas # ayuda al SEO y a los filtros por proyecto.')
    if (projectMediaSummary.galleryCount > 0 && !projectGalleryAnnotationCount) warnings.push('Conviene anotar la galeria desktop para poder filtrar por foto.')
    if (projectMediaSummary.galleryMobileCount > 0 && !projectGalleryMobileAnnotationCount) warnings.push('Conviene anotar la galeria mobile si usa encuadres diferentes.')

    return {
      blockers,
      warnings,
      ready: blockers.length === 0,
    }
  }, [projectForm, projectGalleryAnnotationCount, projectGalleryMobileAnnotationCount, projectMediaSummary.galleryCount, projectMediaSummary.galleryMobileCount, projectTagPreview.length])
  const projectReferenceLinks = useMemo(
    () =>
      [
        { key: 'reference', label: 'Referencia', url: projectForm.referenceUrl, icon: Link2 },
        { key: 'instagram', label: 'Instagram', url: projectForm.instagramUrl, icon: Instagram },
        { key: 'facebook', label: 'Facebook', url: projectForm.facebookUrl, icon: Facebook },
        { key: 'linkedin', label: 'LinkedIn', url: projectForm.linkedinUrl, icon: Linkedin },
        { key: 'youtube', label: 'YouTube', url: projectForm.youtubeUrl, icon: Youtube },
      ].filter((item) => item.url.trim()),
    [projectForm.facebookUrl, projectForm.instagramUrl, projectForm.linkedinUrl, projectForm.referenceUrl, projectForm.youtubeUrl],
  )
  const pendingReviews = useMemo(() => reviews.filter((review) => review.status === 'pending'), [reviews])
  const publishedPagesForMenu = useMemo(
    () =>
      publications
        .filter((publication) => publication.published && publication.showInMenu)
        .sort((a, b) => (a.menuOrder ?? 0) - (b.menuOrder ?? 0))
        .map((publication) => ({
          id: publication.id,
          title: publication.title,
          slug: publication.slug,
          menuOrder: publication.menuOrder ?? 0,
        })),
    [publications],
  )
  const eligibleHomepageProjects = useMemo(
    () =>
      projects.filter((project) => project.showOnHomepage && (project.mainImage || project.mainImageMobile || project.videoUrl)),
    [projects],
  )
  const leadSummary = useMemo(() => {
    const dueToday = chatLeads.filter((lead) => isLeadFollowUpDue(lead.nextFollowUpAt) && !['won', 'lost', 'archived'].includes(lead.leadStatus)).length

    return {
      total: chatLeads.length,
      new: chatLeads.filter((lead) => lead.leadStatus === 'new').length,
      proposal: chatLeads.filter((lead) => lead.leadStatus === 'proposal').length,
      dueToday,
      needsHuman: chatLeads.filter((lead) => lead.needsHuman).length,
    }
  }, [chatLeads])
  const assignableOwners = useMemo(() => {
    const values = new Set<string>()

    users.forEach((user) => {
      const candidate = (user.displayName || user.username || '').trim()
      if (candidate) {
        values.add(candidate)
      }
    })

    chatLeads.forEach((lead) => {
      if (lead.ownerName?.trim()) {
        values.add(lead.ownerName.trim())
      }
    })

    contacts.forEach((contact) => {
      if (contact.ownerName?.trim()) {
        values.add(contact.ownerName.trim())
      }
    })

    return Array.from(values).sort((a, b) => a.localeCompare(b, 'es'))
  }, [chatLeads, contacts, users])
  const userWorkloadStats = useMemo(() => {
    return users.map((user) => {
      const label = (user.displayName || user.username || '').trim()
      const openLeadsCount = chatLeads.filter(
        (lead) => lead.ownerName?.trim() === label && !['won', 'lost', 'archived'].includes(lead.leadStatus),
      ).length
      const openContactsCount = contacts.filter(
        (contact) => contact.ownerName?.trim() === label && !['won', 'lost', 'archived'].includes(contact.status),
      ).length
      const totalAssigned = openLeadsCount + openContactsCount
      const capacity = Math.max(1, user.workloadCapacity || 1)

      return {
        label,
        username: user.username,
        load: totalAssigned,
        capacity,
        ratio: totalAssigned / capacity,
        telegramChatId: user.telegramChatId || '',
      }
    })
  }, [chatLeads, contacts, users])
  const sortedChatLeads = useMemo(() => {
    const priorityRank = { urgent: 0, high: 1, normal: 2, low: 3 } as const

    return [...chatLeads].sort((a, b) => {
      if (crmSort === 'priority') {
        const priorityDelta = (priorityRank[a.priority as keyof typeof priorityRank] ?? 99) - (priorityRank[b.priority as keyof typeof priorityRank] ?? 99)
        if (priorityDelta !== 0) {
          return priorityDelta
        }
      }

      if (crmSort === 'recent') {
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      }

      const aDue = isLeadFollowUpDue(a.nextFollowUpAt)
      const bDue = isLeadFollowUpDue(b.nextFollowUpAt)
      if (aDue !== bDue) {
        return aDue ? -1 : 1
      }

      const aNext = a.nextFollowUpAt ? new Date(a.nextFollowUpAt).getTime() : Number.MAX_SAFE_INTEGER
      const bNext = b.nextFollowUpAt ? new Date(b.nextFollowUpAt).getTime() : Number.MAX_SAFE_INTEGER
      if (aNext !== bNext) {
        return aNext - bNext
      }

      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    })
  }, [chatLeads, crmSort])
  const visibleChatLeads = useMemo(() => {
    return sortedChatLeads
      .filter((lead) => {
        if (leadFilter === 'all') return true
        if (leadFilter === 'attention') {
          return lead.needsHuman || isLeadFollowUpDue(lead.nextFollowUpAt)
        }

        return lead.leadStatus === leadFilter
      })
  }, [leadFilter, sortedChatLeads])
  const visibleContacts = useMemo(() => {
    const priorityRank = { urgent: 0, high: 1, normal: 2, low: 3 } as const

    return [...contacts].sort((a, b) => {
      if (crmSort === 'priority') {
        const priorityDelta = (priorityRank[a.priority as keyof typeof priorityRank] ?? 99) - (priorityRank[b.priority as keyof typeof priorityRank] ?? 99)
        if (priorityDelta !== 0) {
          return priorityDelta
        }
      }

      if (crmSort === 'recent') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      }

      const aDue = isLeadFollowUpDue(a.nextFollowUpAt)
      const bDue = isLeadFollowUpDue(b.nextFollowUpAt)
      if (aDue !== bDue) {
        return aDue ? -1 : 1
      }

      const aNext = a.nextFollowUpAt ? new Date(a.nextFollowUpAt).getTime() : Number.MAX_SAFE_INTEGER
      const bNext = b.nextFollowUpAt ? new Date(b.nextFollowUpAt).getTime() : Number.MAX_SAFE_INTEGER
      if (aNext !== bNext) {
        return aNext - bNext
      }

      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    })
  }, [contacts, crmSort])
  const filteredReviews = useMemo(() => {
    if (requestFilter === 'all') {
      return reviews
    }

    return reviews.filter((review) => review.status === requestFilter)
  }, [requestFilter, reviews])
  const requestSummary = useMemo(
    () => ({
      total: reviews.length,
      pending: reviews.filter((review) => review.status === 'pending').length,
      approved: reviews.filter((review) => review.status === 'approved').length,
      rejected: reviews.filter((review) => review.status === 'rejected').length,
    }),
    [reviews],
  )
  const analyticsSummary = useMemo(() => {
    const publishedProjects = projects.filter((project) => project.published).length
    const draftProjects = projects.length - publishedProjects
    const publishedPages = publications.filter((publication) => publication.published).length
    const pendingReviewsCount = pendingReviews.length
    const homepageProjects = projects.filter((project) => project.showOnHomepage).length
    const featuredProjects = projects.filter((project) => project.featured).length
    const mediaCount = projects.reduce((total, project) => {
      const projectMedia = [
        project.mainImage,
        project.mainImageMobile,
        project.videoUrl,
        ...(project.gallery ? parseUrlList(project.gallery) : []),
        ...(project.galleryMobile ? parseUrlList(project.galleryMobile) : []),
      ].filter(Boolean).length

      return total + projectMedia
    }, 0)

    return {
      publishedProjects,
      draftProjects,
      publishedPages,
      pendingReviewsCount,
      homepageProjects,
      featuredProjects,
      totalContacts: contacts.length,
      totalLeads: chatLeads.length,
      qualifiedLeads: chatLeads.filter((lead) => lead.qualified).length,
      wonLeads: chatLeads.filter((lead) => lead.leadStatus === 'won').length,
      openLeads: chatLeads.filter((lead) => !['won', 'lost', 'archived'].includes(lead.leadStatus)).length,
      mediaCount,
      chatSessions: chatConversations.length,
      totalSessions: siteAnalytics?.overview.totalSessions || 0,
      totalPageViews: siteAnalytics?.overview.totalPageViews || 0,
      averageDurationSeconds: siteAnalytics?.overview.averageDurationSeconds || 0,
    }
  }, [projects, publications, pendingReviews, contacts.length, chatLeads, chatConversations.length, siteAnalytics])
  const trafficMapPoints = useMemo(() => buildTrafficMapPoints(siteAnalytics), [siteAnalytics])
  const crmBoardColumns = useMemo(
    () => [
      { value: 'new', label: 'Nuevos', items: sortedChatLeads.filter((lead) => lead.leadStatus === 'new') },
      { value: 'contacted', label: 'Contactados', items: sortedChatLeads.filter((lead) => lead.leadStatus === 'contacted') },
      { value: 'proposal', label: 'Cotización', items: sortedChatLeads.filter((lead) => lead.leadStatus === 'proposal') },
      { value: 'won', label: 'Ganados', items: sortedChatLeads.filter((lead) => lead.leadStatus === 'won') },
      { value: 'lost', label: 'Perdidos', items: sortedChatLeads.filter((lead) => lead.leadStatus === 'lost') },
    ],
    [sortedChatLeads],
  )

  const authCopy = useMemo(() => {
    if (language === 'en') {
      return {
        title: 'Admin access',
        description: 'Use admin or another active user to unlock the panel.',
        notConfigured: 'Admin is disabled. Define ADMIN_PASSWORD and ADMIN_SESSION_SECRET in Easypanel.',
        username: 'Username',
        password: 'Password',
        login: 'Unlock',
        logout: 'Logout',
        invalid: 'Invalid credentials',
      }
    }

    if (language === 'pt') {
      return {
        title: 'Acesso admin',
        description: 'Use admin ou outro usuário ativo para liberar o painel.',
        notConfigured: 'O admin está desativado. Defina ADMIN_PASSWORD e ADMIN_SESSION_SECRET no Easypanel.',
        username: 'Usuário',
        password: 'Senha',
        login: 'Entrar',
        logout: 'Sair',
        invalid: 'Credenciais inválidas',
      }
    }

    return {
      title: 'Acceso admin',
      description: 'Usa admin u otro usuario activo para liberar el panel.',
      notConfigured: 'El admin está desactivado. Define ADMIN_PASSWORD y ADMIN_SESSION_SECRET en Easypanel.',
      username: 'Usuario',
      password: 'Contraseña',
      login: 'Entrar',
      logout: 'Salir',
      invalid: 'Credenciales inválidas',
    }
  }, [language])

  const loadSession = async () => {
    setSession(current => ({ ...current, checking: true }))

    try {
      const response = await fetch('/api/admin/session', { cache: 'no-store' })
      const data = await response.json()
      setSession({
        checking: false,
        configured: Boolean(data.configured),
        authenticated: Boolean(data.authenticated),
        role: data.role === 'admin' ? 'admin' : data.role === 'editor' ? 'editor' : null,
        username: typeof data.username === 'string' ? data.username : null,
        root: Boolean(data.root),
      })
    } catch {
      setSession({ checking: false, configured: false, authenticated: false, role: null, username: null, root: false })
    }
  }

  const loadAdminData = async () => {
    try {
      const isAdminUser = session.role === 'admin'
      const [projectsRes, publicationsRes, contactsRes, leadsRes, conversationsRes, configRes, siteRes, usersRes, telegramRes, reviewsRes, logsRes, trafficRes] = await Promise.all([
        fetch('/api/projects', { cache: 'no-store' }),
        fetch('/api/publications', { cache: 'no-store' }),
        fetch('/api/contact', { cache: 'no-store' }),
        fetch('/api/admin/chat-leads', { cache: 'no-store' }),
        fetch('/api/admin/chat-conversations', { cache: 'no-store' }),
        fetch('/api/chat-config', { cache: 'no-store' }),
        fetch('/api/site-settings', { cache: 'no-store' }),
        isAdminUser ? fetch('/api/admin/users', { cache: 'no-store' }) : Promise.resolve(null),
        isAdminUser ? fetch('/api/telegram/config', { cache: 'no-store' }) : Promise.resolve(null),
        fetch('/api/automation/reviews', { cache: 'no-store' }),
        fetch('/api/automation/logs', { cache: 'no-store' }),
        fetch('/api/admin/site-analytics', { cache: 'no-store' }),
      ])

      if ([projectsRes, publicationsRes, contactsRes, leadsRes, conversationsRes, configRes, siteRes, usersRes, telegramRes, reviewsRes, logsRes, trafficRes].some(response => response?.status === 401)) {
        setSession(current => ({ ...current, authenticated: false, role: null, username: null, root: false }))
        return
      }

      const [projectsData, publicationsData, contactsData, leadsData, conversationsData, configData, siteData, usersData, telegramData, reviewsData, logsData, trafficData] = await Promise.all([
        projectsRes.json(),
        publicationsRes.json(),
        contactsRes.json(),
        leadsRes.json(),
        conversationsRes.json(),
        configRes.json(),
        siteRes.json(),
        usersRes ? usersRes.json() : Promise.resolve([]),
        telegramRes ? telegramRes.json() : Promise.resolve(emptyTelegramForm),
        reviewsRes.json(),
        logsRes.json(),
        trafficRes.json(),
      ])

      setProjects(Array.isArray(projectsData) ? projectsData : [])
      setPublications(Array.isArray(publicationsData) ? publicationsData : [])
      setContacts(Array.isArray(contactsData) ? contactsData : [])
      setChatLeads(Array.isArray(leadsData) ? leadsData : [])
      setChatConversations(Array.isArray(conversationsData) ? conversationsData : [])
      setUsers(Array.isArray(usersData) ? usersData : [])
      setSiteAnalytics(trafficData?.overview ? trafficData : null)
      setReviews(Array.isArray(reviewsData) ? reviewsData : [])
      setAutomationLogs(Array.isArray(logsData) ? logsData : [])
      setChatConfig(configData)
      setTelegramForm({
        enabled: Boolean(telegramData.enabled),
        botToken: telegramData.botToken || '',
        botUsername: telegramData.botUsername || '',
        webhookUrl: telegramData.webhookUrl || '',
        webhookSecret: telegramData.webhookSecret || '',
        allowedUserIds: telegramData.allowedUserIds || '',
        allowedChatIds: telegramData.allowedChatIds || '',
        approverUserIds: telegramData.approverUserIds || '',
        autoCreateReviews: telegramData.autoCreateReviews ?? true,
        autoApproveKnownUsers: telegramData.autoApproveKnownUsers ?? false,
        defaultProjectCategory: telegramData.defaultProjectCategory || 'telegram',
        defaultProjectStatus: telegramData.defaultProjectStatus || 'received',
      })
      setSiteForm({
        companyName: siteData.companyName || '',
        legalName: siteData.legalName || '',
        tagline: siteData.tagline || '',
        siteUrl: siteData.siteUrl || '',
        seoTitle: siteData.seoTitle || '',
        seoDescription: siteData.seoDescription || '',
        seoKeywords: siteData.seoKeywords || '',
        logoUrl: siteData.logoUrl || '',
        faviconUrl: siteData.faviconUrl || '',
        socialShareImageUrl: siteData.socialShareImageUrl || '',
        heroImages: siteData.heroImages || '',
        heroImagesMobile: siteData.heroImagesMobile || '',
        heroMessages: siteData.heroMessages || '',
        heroRotationMs: String(siteData.heroRotationMs ?? 8600),
        heroImageOpacity: String(siteData.heroImageOpacity ?? 34),
        heroImageSaturation: String(siteData.heroImageSaturation ?? 90),
        heroImageBrightness: String(siteData.heroImageBrightness ?? 100),
        heroImageContrast: String(siteData.heroImageContrast ?? 105),
        heroImageFit: siteData.heroImageFit === 'contain' ? 'contain' : 'cover',
        heroImageTreatment: ['editorial', 'original', 'enhanced', 'monochrome'].includes(siteData.heroImageTreatment) ? siteData.heroImageTreatment : 'original',
        heroShowCompanyName: Boolean(siteData.heroShowCompanyName),
        heroTextTone: siteData.heroTextTone === 'light' ? 'light' : 'dark',
        projectCategories: siteData.projectCategories || '',
        menuConfig: siteData.menuConfig || '',
        email: siteData.email || '',
        phone: siteData.phone || '',
        whatsapp: siteData.whatsapp || '',
        addressLine: siteData.addressLine || '',
        city: siteData.city || '',
        country: siteData.country || '',
        footerText: siteData.footerText || '',
        instagramUrl: siteData.instagramUrl || '',
        facebookUrl: siteData.facebookUrl || '',
        linkedinUrl: siteData.linkedinUrl || '',
        youtubeUrl: siteData.youtubeUrl || '',
        tiktokUrl: siteData.tiktokUrl || '',
      })
      setMenuItems(
        parseMenuConfig(siteData.menuConfig, (Array.isArray(publicationsData) ? publicationsData : [])
          .filter((publication: Publication) => publication.published && publication.showInMenu)
          .map((publication: Publication) => ({
            id: publication.id,
            title: publication.title,
            slug: publication.slug,
            menuOrder: publication.menuOrder ?? 0,
          }))),
      )
      setAiForm({
        enabled: configData.enabled,
        provider: configData.provider || 'default',
        apiKey: configData.apiKey || '',
        apiBaseUrl: configData.apiBaseUrl || '',
        model: configData.model || '',
        automationProvider: configData.automationProvider || 'google',
        automationApiKey: configData.automationApiKey || '',
        automationApiBaseUrl: configData.automationApiBaseUrl || 'https://generativelanguage.googleapis.com/v1beta',
        automationModel: configData.automationModel || 'gemini-2.5-flash',
        automationFallbackProvider: configData.automationFallbackProvider || 'openrouter',
        automationFallbackApiKey: configData.automationFallbackApiKey || '',
        automationFallbackApiBaseUrl: configData.automationFallbackApiBaseUrl || 'https://openrouter.ai/api/v1',
        automationFallbackModel: configData.automationFallbackModel || 'openai/gpt-4o-mini',
        imageProvider: configData.imageProvider || 'google',
        imageApiKey: configData.imageApiKey || '',
        imageApiBaseUrl: configData.imageApiBaseUrl || 'https://generativelanguage.googleapis.com/v1beta',
        imageModel: configData.imageModel || 'gemini-3.1-flash-image-preview',
        imagePrompt: configData.imagePrompt || '',
        systemPrompt: configData.systemPrompt || '',
        systemPromptEn: configData.systemPromptEn || '',
        systemPromptPt: configData.systemPromptPt || '',
        welcomeMessage: configData.welcomeMessage || '',
        welcomeMessageEn: configData.welcomeMessageEn || '',
        welcomeMessagePt: configData.welcomeMessagePt || '',
        fallbackMessage: configData.fallbackMessage || '',
        fallbackMessageEn: configData.fallbackMessageEn || '',
        fallbackMessagePt: configData.fallbackMessagePt || '',
        companyName: configData.companyName || '',
        companyInfo: configData.companyInfo || '',
        companyInfoEn: configData.companyInfoEn || '',
        companyInfoPt: configData.companyInfoPt || '',
        temperature: configData.temperature || 0.7,
        maxTokens: configData.maxTokens || 1000,
      })
    } catch {
      toast.error('No se pudo cargar el panel')
    }
  }

  useEffect(() => {
    if (isOpen) {
      void loadSession()
    }
  }, [isOpen])

  useEffect(() => {
    if (isOpen && session.authenticated) {
      void loadAdminData()
    }
  }, [isOpen, session.authenticated, session.role])

  useEffect(() => {
    if (activeTab === 'logs') {
      setTelegramView('logs')
      setActiveTab('telegram')
      return
    }

    if (session.role !== 'admin' && ['site-config', 'ai-config', 'telegram', 'logs', 'users', 'migration'].includes(activeTab)) {
      setActiveTab('analytics')
    }
  }, [activeTab, session.role])

  const buildSlug = (value: string) =>
    value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')

  const publicationSlugPreview = buildSlug(publicationForm.slug || publicationForm.title)
  const publicationHrefPreview = publicationSlugPreview ? buildPublicationHref(publicationSlugPreview) : '/info/tu-slug'
  const publicationKind = getPublicationKind(publicationSlugPreview)
  const publicationBlueprint = publicationKind === 'generic' ? null : getPublicationBlueprint(publicationKind)
  const publicationGuidedSections = useMemo(
    () =>
      publicationKind === 'generic'
        ? []
        : getGuidedPublicationSectionState(publicationForm.content, publicationKind).guidedSections,
    [publicationForm.content, publicationKind],
  )
  const publicationAdditionalContent = useMemo(
    () =>
      publicationKind === 'generic'
        ? ''
        : getGuidedPublicationSectionState(publicationForm.content, publicationKind).additionalContent,
    [publicationForm.content, publicationKind],
  )

  const parseGalleryUrls = (value: string) =>
    value
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)

  const handleApplyPublicationBlueprint = (kind: 'studio' | 'services' | 'contact' | 'quote') => {
    const blueprint = getPublicationBlueprint(kind)

    setPublicationForm((current) => ({
      ...current,
      title: current.title || blueprint.title,
      slug: current.slug || blueprint.slug,
      excerpt: current.excerpt || blueprint.excerpt,
      content: current.content || blueprint.content,
      category: kind === 'services' || kind === 'quote' ? 'servicio' : current.category || blueprint.category,
      seoTitle: current.seoTitle || blueprint.seoTitle,
      seoDescription: current.seoDescription || blueprint.seoDescription,
      seoKeywords: current.seoKeywords || blueprint.seoKeywords,
      showInMenu: true,
    }))

    toast.success(
      kind === 'studio'
        ? 'Plantilla de Nosotros cargada'
        : kind === 'services'
          ? 'Plantilla de Servicios cargada'
          : kind === 'quote'
            ? 'Plantilla de Cotizacion cargada'
            : 'Plantilla de Contacto cargada',
    )
  }

  const handleAddMenuItem = () => {
    setMenuItems((current) => [...current, createMenuItemDraft()])
  }

  const handleInsertDefaultMenu = () => {
    setMenuItems(parseMenuConfig('', publishedPagesForMenu))
  }

  const handleUpdateMenuItem = (itemId: string, patch: Partial<MenuItemConfig>) => {
    setMenuItems((current) =>
      current.map((item) => (item.id === itemId ? { ...item, ...patch } : item)),
    )
  }

  const handleMoveMenuItem = (itemId: string, direction: 'up' | 'down') => {
    setMenuItems((current) => {
      const index = current.findIndex((item) => item.id === itemId)
      if (index < 0) return current

      const nextIndex = direction === 'up' ? index - 1 : index + 1
      if (nextIndex < 0 || nextIndex >= current.length) return current

      const updated = [...current]
      const [item] = updated.splice(index, 1)
      updated.splice(nextIndex, 0, item)
      return updated
    })
  }

  const handleRemoveMenuItem = (itemId: string) => {
    setMenuItems((current) => current.filter((item) => item.id !== itemId))
  }

  const handleAddSubmenuItem = (parentId: string) => {
    setMenuItems((current) =>
      current.map((item) =>
        item.id === parentId
          ? { ...item, children: [...(item.children || []), createMenuItemDraft('Nuevo submenu')] }
          : item,
      ),
    )
  }

  const handleUpdateSubmenuItem = (parentId: string, childId: string, patch: Partial<MenuItemConfig>) => {
    setMenuItems((current) =>
      current.map((item) =>
        item.id === parentId
          ? {
              ...item,
              children: (item.children || []).map((child) => (child.id === childId ? { ...child, ...patch } : child)),
            }
          : item,
      ),
    )
  }

  const handleMoveSubmenuItem = (parentId: string, childId: string, direction: 'up' | 'down') => {
    setMenuItems((current) =>
      current.map((item) => {
        if (item.id !== parentId || !item.children?.length) return item

        const index = item.children.findIndex((child) => child.id === childId)
        if (index < 0) return item

        const nextIndex = direction === 'up' ? index - 1 : index + 1
        if (nextIndex < 0 || nextIndex >= item.children.length) return item

        const updatedChildren = [...item.children]
        const [child] = updatedChildren.splice(index, 1)
        updatedChildren.splice(nextIndex, 0, child)

        return { ...item, children: updatedChildren }
      }),
    )
  }

  const handleRemoveSubmenuItem = (parentId: string, childId: string) => {
    setMenuItems((current) =>
      current.map((item) =>
        item.id === parentId
          ? {
              ...item,
              children: (item.children || []).filter((child) => child.id !== childId),
            }
          : item,
      ),
    )
  }

  const handleAddPublicationToMenu = (publication: Pick<Publication, 'title' | 'slug'>) => {
    const href = buildPublicationHref(publication.slug)

    setMenuItems((current) => {
      if (current.some((item) => item.href === href)) {
        return current
      }

      return [
        ...current,
        {
          ...createMenuItemDraft(publication.title),
          label: publication.title,
          href,
        },
      ]
    })
  }

  const uploadFile = async (file: File) => {
    const formData = new FormData()
    formData.append('file', file)

    const response = await fetch('/api/media/upload', {
      method: 'POST',
      body: formData,
    })

    const data = await response.json().catch(() => ({}))

    if (!response.ok || !data.url) {
      throw new Error(data.error || 'No se pudo subir el archivo')
    }

    return data.url as string
  }

  const importRemoteMediaUrls = async (urls: string[]) => {
    const response = await fetch('/api/media/import', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ urls }),
    })

    const data = await response.json().catch(() => ({}))

    if (!response.ok || !Array.isArray(data.items) || data.items.length === 0) {
      throw new Error(data.error || 'No se pudieron guardar los archivos remotos')
    }

    return data.items as Array<{ sourceUrl: string; url: string; contentType?: string | null }>
  }

  const handleProjectUpload = async (files: FileList | null, target: 'mainImage' | 'mainImageMobile' | 'gallery' | 'galleryMobile' | 'videoUrl') => {
    if (!files || files.length === 0) return

    setUploadingField(target)

    try {
      if (target === 'gallery' || target === 'galleryMobile') {
        const uploadedUrls: string[] = []

        for (const file of Array.from(files)) {
          uploadedUrls.push(await uploadFile(file))
        }

        setProjectForm((current) =>
          target === 'gallery'
            ? {
                ...current,
                gallery: [current.gallery.trim(), ...uploadedUrls].filter(Boolean).join('\n'),
              }
            : {
                ...current,
                galleryMobile: [current.galleryMobile.trim(), ...uploadedUrls].filter(Boolean).join('\n'),
              },
        )
      } else if (target === 'mainImage' || target === 'mainImageMobile') {
        const [file] = Array.from(files)
        const uploadedUrl = await uploadFile(file)
        if (target === 'mainImage') {
          setProjectImageVariants(null)
        }
        setProjectForm((current) => ({ ...current, [target]: uploadedUrl }))
      } else {
        const [file] = Array.from(files)
        const uploadedUrl = await uploadFile(file)
        setProjectForm((current) => ({ ...current, videoUrl: uploadedUrl }))
      }

      toast.success('Archivo subido correctamente')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'No se pudo subir el archivo')
    } finally {
      setUploadingField(null)
    }
  }

  const handlePublicationImageUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return

    setUploadingField('publicationImage')

    try {
      const [file] = Array.from(files)
      const uploadedUrl = await uploadFile(file)
      setPublicationImageVariants(null)
      setPublicationForm((current) => ({ ...current, image: uploadedUrl }))
      toast.success('Imagen subida correctamente')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'No se pudo subir el archivo')
    } finally {
      setUploadingField(null)
    }
  }

  const handleSiteAssetUpload = async (files: FileList | null, target: 'logoUrl' | 'faviconUrl' | 'socialShareImageUrl') => {
    if (!files || files.length === 0) return

    setUploadingField(target)

    try {
      const [file] = Array.from(files)
      const uploadedUrl = await uploadFile(file)
      setSiteForm((current) => ({ ...current, [target]: uploadedUrl }))
      toast.success('Imagen subida correctamente')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'No se pudo subir el archivo')
    } finally {
      setUploadingField(null)
    }
  }

  const handleSiteHeroUpload = async (files: FileList | null, target: 'heroImages' | 'heroImagesMobile') => {
    if (!files || files.length === 0) return

    setUploadingField(target)

    try {
      const uploadedUrls: string[] = []

      for (const file of Array.from(files)) {
        uploadedUrls.push(await uploadFile(file))
      }

      setSiteForm((current) =>
        target === 'heroImages'
          ? {
              ...current,
              heroImages: [...uploadedUrls, current.heroImages.trim()].filter(Boolean).join('\n'),
            }
          : {
              ...current,
              heroImagesMobile: [...uploadedUrls, current.heroImagesMobile.trim()].filter(Boolean).join('\n'),
            },
      )

      toast.success('Medios del hero subidos correctamente')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'No se pudo subir el archivo')
    } finally {
      setUploadingField(null)
    }
  }

  const handleProjectRemoteImport = async (target: 'mainImage' | 'mainImageMobile' | 'gallery' | 'galleryMobile' | 'videoUrl') => {
    const sourceValue =
      target === 'mainImage'
        ? projectForm.mainImage
        : target === 'mainImageMobile'
          ? projectForm.mainImageMobile
          : target === 'gallery'
            ? projectForm.gallery
            : target === 'galleryMobile'
              ? projectForm.galleryMobile
              : projectForm.videoUrl

    const remoteUrls = parseUrlList(sourceValue).filter(isRemoteHttpUrl)

    if (remoteUrls.length === 0) {
      toast.error('Pega primero una URL remota válida para guardarla localmente')
      return
    }

    setUploadingField(`import-${target}`)

    try {
      const importedItems = await importRemoteMediaUrls(remoteUrls)

      if (target === 'mainImage') {
        setProjectImageVariants(null)
      }

      setProjectForm((current) => {
        if (target === 'gallery') {
          return {
            ...current,
            gallery: replaceUrlsInValue(current.gallery, importedItems),
          }
        }

        if (target === 'galleryMobile') {
          return {
            ...current,
            galleryMobile: replaceUrlsInValue(current.galleryMobile, importedItems),
          }
        }

        if (target === 'mainImage') {
          return {
            ...current,
            mainImage: importedItems[0]?.url || current.mainImage,
          }
        }

        if (target === 'mainImageMobile') {
          return {
            ...current,
            mainImageMobile: importedItems[0]?.url || current.mainImageMobile,
          }
        }

        return {
          ...current,
          videoUrl: importedItems[0]?.url || current.videoUrl,
        }
      })

      toast.success(`${importedItems.length} archivo(s) guardados en la biblioteca local`)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'No se pudieron importar los medios')
    } finally {
      setUploadingField(null)
    }
  }

  const handleSiteHeroRemoteImport = async (target: 'heroImages' | 'heroImagesMobile') => {
    const sourceValue = target === 'heroImages' ? siteForm.heroImages : siteForm.heroImagesMobile
    const remoteUrls = parseUrlList(sourceValue).filter(isRemoteHttpUrl)

    if (remoteUrls.length === 0) {
      toast.error('Pega primero una URL remota válida para guardarla localmente')
      return
    }

    setUploadingField(`import-${target}`)

    try {
      const importedItems = await importRemoteMediaUrls(remoteUrls)

      setSiteForm((current) =>
        target === 'heroImages'
          ? {
              ...current,
              heroImages: replaceUrlsInValue(current.heroImages, importedItems),
            }
          : {
              ...current,
              heroImagesMobile: replaceUrlsInValue(current.heroImagesMobile, importedItems),
            },
      )

      if (target === 'heroImages') {
        setHeroImageVariants(null)
      }

      toast.success(`${importedItems.length} medio(s) de portada guardados localmente`)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'No se pudieron importar los medios del hero')
    } finally {
      setUploadingField(null)
    }
  }

  const handlePrepareHeroImage = async () => {
    const sourceUrl = parseUrlList(siteForm.heroImages)[0] || ''

    if (!sourceUrl.trim()) {
      toast.error('Carga primero una imagen desktop en la portada')
      return
    }

    if (isVideoUrl(sourceUrl)) {
      toast.error('La preparación IA del hero funciona sobre imágenes, no sobre videos')
      return
    }

    setHeroImageAssistLoading(true)
    try {
      const response = await fetch('/api/ai/image-variants', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceUrl,
          target: 'hero',
          treatment: heroImageTreatment,
        }),
      })

      const data = await response.json().catch(() => ({}))

      if (!response.ok || !data.result) {
        toast.error(data.error || 'No se pudieron preparar las variantes para la portada')
        return
      }

      setHeroImageVariants(data.result)
      toast.success('Variantes desktop/mobile listas para la portada')
    } catch {
      toast.error('No se pudieron preparar las variantes para la portada')
    } finally {
      setHeroImageAssistLoading(false)
    }
  }

  const handlePrepareSiteSocialImage = async () => {
    const sourceUrl = siteForm.socialShareImageUrl.trim() || heroSharePreviewImage

    if (!sourceUrl) {
      toast.error('Carga primero una imagen SEO o una portada para optimizarla')
      return
    }

    if (isVideoUrl(sourceUrl)) {
      toast.error('La optimizacion SEO funciona sobre imagenes, no sobre videos')
      return
    }

    setSiteSocialImageAssistLoading(true)
    try {
      const response = await fetch('/api/ai/image-variants', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceUrl,
          target: 'social',
          treatment: siteSocialImageTreatment,
        }),
      })

      const data = await response.json().catch(() => ({}))

      if (!response.ok || !data.result) {
        toast.error(data.error || 'No se pudo optimizar la imagen SEO')
        return
      }

      setSiteSocialImageVariants(data.result)
      toast.success('Variantes SEO listas para compartir')
    } catch {
      toast.error('No se pudo optimizar la imagen SEO')
    } finally {
      setSiteSocialImageAssistLoading(false)
    }
  }

  const handleLogin = async () => {
    setAuthLoading(true)

    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: adminUsername, password: adminPassword }),
      })

      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        toast.error(data.error || authCopy.invalid)
        return
      }

      const data = await response.json().catch(() => ({}))
      setAdminUsername(data.username || adminUsername || 'admin')
      setAdminPassword('')
      setSession(current => ({
        ...current,
        authenticated: true,
        role: data.role === 'admin' ? 'admin' : 'editor',
        username: data.username || adminUsername || 'admin',
        root: data.username === 'admin' && data.role === 'admin',
      }))
    } catch {
      toast.error(authCopy.invalid)
    } finally {
      setAuthLoading(false)
    }
  }

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' }).catch(() => {})
    setSession(current => ({ ...current, authenticated: false, role: null, username: null, root: false }))
  }

  const handleSaveProject = async (publishOverride?: boolean) => {
    setLoading(true)
    try {
      const url = editingProject ? `/api/projects/${editingProject.id}` : '/api/projects'
      const method = editingProject ? 'PUT' : 'POST'
      const published = publishOverride ?? projectForm.published

      if (published && !projectPublishValidation.ready) {
        toast.error(projectPublishValidation.blockers[0] || 'Completa los campos mínimos antes de publicar')
        return
      }

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: projectForm.title,
          description: projectForm.description,
          fullDescription: projectForm.fullDescription,
          category: projectForm.category,
          location: projectForm.location,
          year: projectForm.year ? parseInt(projectForm.year, 10) : null,
          area: projectForm.area,
          mainImage: projectForm.mainImage,
          mainImageAlt: projectForm.mainImageAlt,
          mainImageCaption: projectForm.mainImageCaption,
          mainImageMobile: projectForm.mainImageMobile,
          gallery: parseGalleryUrls(projectForm.gallery),
          galleryMobile: parseGalleryUrls(projectForm.galleryMobile),
          videoUrl: projectForm.videoUrl,
          client: projectForm.client,
          referenceUrl: projectForm.referenceUrl,
          instagramUrl: projectForm.instagramUrl,
          facebookUrl: projectForm.facebookUrl,
          linkedinUrl: projectForm.linkedinUrl,
          youtubeUrl: projectForm.youtubeUrl,
          seoTitle: projectForm.seoTitle,
          seoDescription: projectForm.seoDescription,
          seoKeywords: projectForm.seoKeywords,
          projectTags: projectForm.projectTags,
          galleryAnnotations: projectForm.galleryAnnotations,
          galleryMobileAnnotations: projectForm.galleryMobileAnnotations,
          status: projectForm.status,
          featured: projectForm.featured,
          showOnHomepage: projectForm.showOnHomepage,
          published,
        }),
      })
      if (res.ok) {
        toast.success(
          editingProject
            ? published ? 'Proyecto actualizado y publicado' : 'Proyecto actualizado como borrador'
            : published ? 'Proyecto creado y publicado' : 'Proyecto guardado como borrador',
        )
        setShowProjectDialog(false); setEditingProject(null)
        setProjectForm(emptyProjectForm)
        setProjectImageVariants(null)
        void loadAdminData()
      } else {
        const data = await res.json().catch(() => ({}))
        toast.error(data.error || 'Error al guardar el proyecto')
      }
    } catch { toast.error('Error al guardar') }
    finally { setLoading(false) }
  }

  const handleAssistProjectWithAi = async () => {
    setProjectAiLoading(true)
    try {
      const response = await fetch('/api/ai/project-copy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: projectForm.title,
          description: projectForm.description,
          fullDescription: projectForm.fullDescription,
          category: projectForm.category,
          location: projectForm.location,
          year: projectForm.year,
          area: projectForm.area,
          client: projectForm.client,
          referenceUrl: projectForm.referenceUrl,
          seoTitle: projectForm.seoTitle,
          seoDescription: projectForm.seoDescription,
          seoKeywords: projectForm.seoKeywords,
          projectTags: projectForm.projectTags,
          mainImageAlt: projectForm.mainImageAlt,
          mainImageCaption: projectForm.mainImageCaption,
          hasDesktopImage: Boolean(projectForm.mainImage.trim()),
          hasMobileImage: Boolean(projectForm.mainImageMobile.trim()),
          galleryCount: parseUrlList(projectForm.gallery).length,
          galleryMobileCount: parseUrlList(projectForm.galleryMobile).length,
          hasVideo: Boolean(projectForm.videoUrl.trim()),
          status: projectForm.status,
        }),
      })

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        toast.error(data.error || 'No se pudo generar la sugerencia con IA')
        return
      }

      const suggestion = data.suggestion || {}

      setProjectForm((current) => ({
        ...current,
        title: typeof suggestion.title === 'string' && suggestion.title.trim() ? suggestion.title.trim() : current.title,
        description:
          typeof suggestion.description === 'string' && suggestion.description.trim() ? suggestion.description.trim() : current.description,
        fullDescription:
          typeof suggestion.fullDescription === 'string' && suggestion.fullDescription.trim()
            ? suggestion.fullDescription.trim()
            : current.fullDescription,
        category: typeof suggestion.category === 'string' && suggestion.category.trim() ? suggestion.category.trim() : current.category,
        seoTitle: typeof suggestion.seoTitle === 'string' && suggestion.seoTitle.trim() ? suggestion.seoTitle.trim() : current.seoTitle,
        seoDescription:
          typeof suggestion.seoDescription === 'string' && suggestion.seoDescription.trim()
            ? suggestion.seoDescription.trim()
            : current.seoDescription,
        seoKeywords:
          typeof suggestion.seoKeywords === 'string' && suggestion.seoKeywords.trim()
            ? suggestion.seoKeywords.trim()
            : current.seoKeywords,
        projectTags:
          typeof suggestion.projectTags === 'string' && suggestion.projectTags.trim()
            ? suggestion.projectTags.trim()
            : current.projectTags,
        mainImageAlt:
          typeof suggestion.mainImageAlt === 'string' && suggestion.mainImageAlt.trim()
            ? suggestion.mainImageAlt.trim()
            : current.mainImageAlt,
        mainImageCaption:
          typeof suggestion.mainImageCaption === 'string' && suggestion.mainImageCaption.trim()
            ? suggestion.mainImageCaption.trim()
            : current.mainImageCaption,
      }))

      toast.success('La IA actualizo texto, SEO y metadatos de imagen del proyecto')
    } catch {
      toast.error('No se pudo generar la sugerencia con IA')
    } finally {
      setProjectAiLoading(false)
    }
  }

  const setProjectMediaAnnotationValue = (
    target: 'desktop' | 'mobile',
    url: string,
    patch: Partial<ProjectMediaAnnotationDraft>,
  ) => {
    setProjectForm((current) => {
      const galleryValue = target === 'desktop' ? current.gallery : current.galleryMobile
      const annotationValue = target === 'desktop' ? current.galleryAnnotations : current.galleryMobileAnnotations
      const nextItems = patchProjectMediaAnnotationDrafts(getProjectMediaAnnotationDrafts(galleryValue, annotationValue), url, patch)
      const serialized = serializeProjectMediaAnnotationDrafts(nextItems)

      return target === 'desktop'
        ? { ...current, galleryAnnotations: serialized }
        : { ...current, galleryMobileAnnotations: serialized }
    })
  }

  const handleAssistProjectMediaWithAi = async (target: 'desktop' | 'mobile') => {
    const galleryValue = target === 'desktop' ? projectForm.gallery : projectForm.galleryMobile
    const annotationValue = target === 'desktop' ? projectForm.galleryAnnotations : projectForm.galleryMobileAnnotations
    const urls = parseUrlList(galleryValue)

    if (urls.length === 0) {
      toast.error(target === 'desktop' ? 'Primero agrega imagenes a la galeria desktop.' : 'Primero agrega imagenes a la galeria mobile.')
      return
    }

    setProjectMediaAiLoading(target)

    try {
      const response = await fetch('/api/ai/project-media-annotations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: projectForm.title,
          description: projectForm.description,
          fullDescription: projectForm.fullDescription,
          category: projectForm.category,
          location: projectForm.location,
          client: projectForm.client,
          projectTags: projectForm.projectTags,
          target,
          urls,
          currentAnnotations: parseProjectMediaAnnotations(annotationValue),
        }),
      })

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        toast.error(data.error || 'No se pudo completar la galeria con IA')
        return
      }

      const suggestionItems: Array<{ url: string; category?: string; label?: string; tags?: string }> = Array.isArray(data.suggestion?.suggestions)
        ? data.suggestion.suggestions
        : []
      const suggestionMap = new Map<string, { category?: string; label?: string; tags?: string }>(
        suggestionItems
          .filter((item) => typeof item?.url === 'string' && item.url.trim())
          .map((item) => [item.url.trim(), item]),
      )

      setProjectForm((current) => {
        const currentGalleryValue = target === 'desktop' ? current.gallery : current.galleryMobile
        const currentAnnotationValue = target === 'desktop' ? current.galleryAnnotations : current.galleryMobileAnnotations
        const nextItems = getProjectMediaAnnotationDrafts(currentGalleryValue, currentAnnotationValue).map((item) => {
          const suggestion = suggestionMap.get(item.url)

          if (!suggestion) {
            return item
          }

          return {
            ...item,
            category: item.category.trim() || (suggestion.category || '').trim(),
            label: item.label.trim() || (suggestion.label || '').trim(),
            tags: mergeTagText(item.tags, suggestion.tags || ''),
          }
        })

        const serialized = serializeProjectMediaAnnotationDrafts(nextItems)
        const mergedProjectTags = mergeTagText(current.projectTags, typeof data.suggestion?.projectTags === 'string' ? data.suggestion.projectTags : '')

        return target === 'desktop'
          ? {
              ...current,
              galleryAnnotations: serialized,
              projectTags: mergedProjectTags || current.projectTags,
            }
          : {
              ...current,
              galleryMobileAnnotations: serialized,
              projectTags: mergedProjectTags || current.projectTags,
            }
      })

      toast.success(target === 'desktop' ? 'La IA completo etiquetas y categorias de la galeria desktop' : 'La IA completo etiquetas y categorias de la galeria mobile')
    } catch {
      toast.error('No se pudo completar la galeria con IA')
    } finally {
      setProjectMediaAiLoading(null)
    }
  }

  const handleAssistPublicationWithAi = async () => {
    setPublicationAiLoading(true)
    try {
      const response = await fetch('/api/ai/publication-copy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(publicationForm),
      })

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        toast.error(data.error || 'No se pudo generar la sugerencia de la pagina')
        return
      }

      const suggestion = data.suggestion || {}

      setPublicationForm((current) => ({
        ...current,
        title: typeof suggestion.title === 'string' && suggestion.title.trim() ? suggestion.title.trim() : current.title,
        slug: typeof suggestion.slug === 'string' && suggestion.slug.trim() ? buildSlug(suggestion.slug) : current.slug,
        excerpt: typeof suggestion.excerpt === 'string' && suggestion.excerpt.trim() ? suggestion.excerpt.trim() : current.excerpt,
        content: typeof suggestion.content === 'string' && suggestion.content.trim() ? suggestion.content.trim() : current.content,
        category: typeof suggestion.category === 'string' && suggestion.category.trim() ? suggestion.category.trim() : current.category,
        seoTitle: typeof suggestion.seoTitle === 'string' && suggestion.seoTitle.trim() ? suggestion.seoTitle.trim() : current.seoTitle,
        seoDescription:
          typeof suggestion.seoDescription === 'string' && suggestion.seoDescription.trim()
            ? suggestion.seoDescription.trim()
            : current.seoDescription,
        seoKeywords:
          typeof suggestion.seoKeywords === 'string' && suggestion.seoKeywords.trim()
            ? suggestion.seoKeywords.trim()
            : current.seoKeywords,
      }))

      toast.success('La IA preparo el texto y el SEO de la pagina')
    } catch {
      toast.error('No se pudo generar la sugerencia de la pagina')
    } finally {
      setPublicationAiLoading(false)
    }
  }

  const handleGenerateSiteSeo = async () => {
    setSiteSeoLoading(true)
    try {
      const response = await fetch('/api/ai/site-seo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(siteForm),
      })

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        toast.error(data.error || 'No se pudo generar el SEO del sitio')
        return
      }

      const suggestion = data.suggestion || {}

      setSiteForm((current) => ({
        ...current,
        seoTitle: typeof suggestion.seoTitle === 'string' && suggestion.seoTitle.trim() ? suggestion.seoTitle.trim() : current.seoTitle,
        seoDescription:
          typeof suggestion.seoDescription === 'string' && suggestion.seoDescription.trim()
            ? suggestion.seoDescription.trim()
            : current.seoDescription,
        seoKeywords:
          typeof suggestion.seoKeywords === 'string' && suggestion.seoKeywords.trim()
            ? suggestion.seoKeywords.trim()
            : current.seoKeywords,
      }))

      toast.success('SEO del sitio actualizado con IA')
    } catch {
      toast.error('No se pudo generar el SEO del sitio')
    } finally {
      setSiteSeoLoading(false)
    }
  }

  const handlePrepareProjectImage = async () => {
    if (!projectForm.mainImage.trim()) {
      toast.error('Sube o pega primero una imagen principal del proyecto')
      return
    }

    setProjectImageAssistLoading(true)
    try {
      const response = await fetch('/api/ai/image-variants', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceUrl: projectForm.mainImage,
          target: 'project',
          treatment: projectImageTreatment,
          fitMode: projectImageFitMode,
        }),
      })

      const data = await response.json().catch(() => ({}))

      if (!response.ok || !data.result) {
        toast.error(data.error || 'No se pudieron preparar las variantes de imagen')
        return
      }

      setProjectImageVariants(data.result)
      toast.success('Variantes desktop/mobile listas para revisar')
    } catch {
      toast.error('No se pudieron preparar las variantes de imagen')
    } finally {
      setProjectImageAssistLoading(false)
    }
  }

  const handlePreparePublicationImage = async () => {
    if (!publicationForm.image.trim()) {
      toast.error('Sube o pega primero una imagen para la pagina')
      return
    }

    setPublicationImageAssistLoading(true)
    try {
      const response = await fetch('/api/ai/image-variants', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceUrl: publicationForm.image,
          target: 'publication',
          treatment: publicationImageTreatment,
        }),
      })

      const data = await response.json().catch(() => ({}))

      if (!response.ok || !data.result) {
        toast.error(data.error || 'No se pudieron preparar las variantes de imagen')
        return
      }

      setPublicationImageVariants(data.result)
      toast.success('Vista previa de imagen lista para la pagina')
    } catch {
      toast.error('No se pudieron preparar las variantes de imagen')
    } finally {
      setPublicationImageAssistLoading(false)
    }
  }

  const handleDeleteProject = async (id: string) => {
    if (!confirm(t.admin.confirmDelete)) return
    try {
      const res = await fetch(`/api/projects/${id}`, { method: 'DELETE' })
      if (res.ok) { toast.success('Eliminado'); void loadAdminData() }
    } catch { toast.error('Error') }
  }

  const startNewProjectEditor = () => {
    setEditingProject(null)
    setProjectForm({
      ...emptyProjectForm,
      category: projectCategoryOptions[0] || emptyProjectForm.category,
    })
    setProjectImageVariants(null)
    setProjectEditorStep('overview')
    setShowProjectDialog(true)
  }

  const openEditProject = (project: Project) => {
    setEditingProject(project)
    setProjectImageVariants(null)
    let gallery = ''

    if (project.gallery) {
      try {
        gallery = JSON.parse(project.gallery).join('\n')
      } catch {
        gallery = project.gallery
      }
    }

    setProjectForm({
      title: project.title,
      description: project.description || '',
      fullDescription: project.fullDescription || '',
      category: project.category,
      location: project.location || '',
      year: project.year?.toString() || '',
      area: project.area || '',
      mainImage: project.mainImage || project.images || '',
      mainImageAlt: project.mainImageAlt || '',
      mainImageCaption: project.mainImageCaption || '',
      mainImageMobile: project.mainImageMobile || '',
      gallery,
      galleryMobile: (() => {
        if (project.galleryMobile) {
          try {
            return JSON.parse(project.galleryMobile).join('\n')
          } catch {
            return project.galleryMobile
          }
        }
        return ''
      })(),
      videoUrl: project.videoUrl || '',
      client: project.client || '',
      referenceUrl: project.referenceUrl || '',
      instagramUrl: project.instagramUrl || '',
      facebookUrl: project.facebookUrl || '',
      linkedinUrl: project.linkedinUrl || '',
      youtubeUrl: project.youtubeUrl || '',
      seoTitle: project.seoTitle || '',
      seoDescription: project.seoDescription || '',
      seoKeywords: project.seoKeywords || '',
      projectTags: project.projectTags || '',
      galleryAnnotations: project.galleryAnnotations || '',
      galleryMobileAnnotations: project.galleryMobileAnnotations || '',
      status: project.status || 'completed',
      featured: Boolean(project.featured),
      showOnHomepage: Boolean(project.showOnHomepage),
      published: Boolean(project.published),
    })
    setProjectEditorStep('overview')
    setShowProjectDialog(true)
  }

  const handleAddProjectToHero = (project: Project, device: 'desktop' | 'mobile') => {
    const candidateUrl = device === 'desktop' ? project.mainImage || '' : project.mainImageMobile || project.mainImage || ''

    if (!candidateUrl.trim()) {
      toast.error(device === 'desktop' ? 'Ese proyecto no tiene imagen desktop disponible' : 'Ese proyecto no tiene imagen mobile disponible')
      return
    }

    setSiteForm((current) => ({
      ...current,
      heroImages: device === 'desktop' ? mergeUniqueUrls(current.heroImages, [candidateUrl]) : current.heroImages,
      heroImagesMobile: device === 'mobile' ? mergeUniqueUrls(current.heroImagesMobile || current.heroImages, [candidateUrl]) : current.heroImagesMobile,
    }))
    setActiveTab('site-config')
    toast.success(`Imagen del proyecto agregada a la portada ${device === 'desktop' ? 'desktop' : 'mobile'}`)
  }

  const handleSavePublication = async (published: boolean) => {
    setLoading(true)
    try {
      const url = editingPublication ? `/api/publications/${editingPublication.id}` : '/api/publications'
      const method = editingPublication ? 'PUT' : 'POST'
      const slug = publicationForm.slug || buildSlug(publicationForm.title)
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...publicationForm,
          slug,
          published,
          menuOrder: parseInt(publicationForm.menuOrder, 10) || 0,
        }),
      })
      if (res.ok) {
        toast.success(
          editingPublication
            ? published ? 'Pagina actualizada y publicada' : 'Pagina actualizada como borrador'
            : published ? 'Pagina creada y publicada' : 'Pagina guardada como borrador',
        )
        setShowPublicationDialog(false); setEditingPublication(null)
        setPublicationForm(emptyPublicationForm)
        setPublicationImageVariants(null)
        void loadAdminData()
      } else {
        const data = await res.json().catch(() => ({}))
        toast.error(data.error || 'No se pudo guardar la página')
      }
    } catch { toast.error('Error') }
    finally { setLoading(false) }
  }

  const handleDeletePublication = async (id: string) => {
    if (!confirm(t.admin.confirmDelete)) return
    try { await fetch(`/api/publications/${id}`, { method: 'DELETE' }); toast.success('Eliminado'); void loadAdminData() } catch { toast.error('Error') }
  }

  const openEditPublication = (pub: Publication) => {
    setEditingPublication(pub)
    setPublicationForm({
      title: pub.title,
      titleEn: pub.titleEn || '',
      titlePt: pub.titlePt || '',
      slug: pub.slug,
      excerpt: pub.excerpt || '',
      excerptEn: pub.excerptEn || '',
      excerptPt: pub.excerptPt || '',
      content: pub.content || '',
      contentEn: pub.contentEn || '',
      contentPt: pub.contentPt || '',
      image: pub.image || '',
      category: pub.category || 'informacion',
      seoTitle: pub.seoTitle || '',
      seoDescription: pub.seoDescription || '',
      seoKeywords: pub.seoKeywords || '',
      showInMenu: Boolean(pub.showInMenu),
      menuOrder: String(pub.menuOrder ?? 0),
      published: Boolean(pub.published),
    })
    setPublicationImageVariants(null)
    setShowPublicationDialog(true)
  }

  const openManagedPublicationEditor = (kind: 'studio' | 'services' | 'contact' | 'quote') => {
    const existingPublication = publications.find((publication) => getPublicationKind(publication.slug) === kind)

    if (existingPublication) {
      openEditPublication(existingPublication)
      return
    }

    const blueprint = getPublicationBlueprint(kind)

    setEditingPublication(null)
    setPublicationForm({
      ...emptyPublicationForm,
      title: blueprint.title,
      slug: blueprint.slug,
      excerpt: blueprint.excerpt,
      content: blueprint.content,
      category: blueprint.category,
      seoTitle: blueprint.seoTitle,
      seoDescription: blueprint.seoDescription,
      seoKeywords: blueprint.seoKeywords,
      showInMenu: kind !== 'quote',
      menuOrder: '0',
      published: false,
    })
    setPublicationImageVariants(null)
    setShowPublicationDialog(true)
  }

  const handleAddCurrentProjectDraftToHero = (device: 'desktop' | 'mobile') => {
    const candidateUrl = device === 'desktop' ? projectForm.mainImage : projectForm.mainImageMobile || projectForm.mainImage

    if (!candidateUrl.trim()) {
      toast.error(device === 'desktop' ? 'No hay imagen desktop lista para portada' : 'No hay imagen mobile lista para portada')
      return
    }

    setProjectForm((current) => ({ ...current, showOnHomepage: true }))
    setSiteForm((current) => ({
      ...current,
      heroImages: device === 'desktop' ? mergeUniqueUrls(current.heroImages, [candidateUrl]) : current.heroImages,
      heroImagesMobile: device === 'mobile' ? mergeUniqueUrls(current.heroImagesMobile || current.heroImages, [candidateUrl]) : current.heroImagesMobile,
    }))
    toast.success(`Imagen ${device === 'desktop' ? 'desktop' : 'mobile'} agregada a la portada. Guarda el sitio para publicarlo.`)
  }

  const handleSaveSiteConfig = async () => {
    setLoading(true)
    try {
      const normalizedSiteForm = {
        ...siteForm,
        menuConfig: serializeMenuConfig(menuItems),
        heroRotationMs: clampIntegerString(siteForm.heroRotationMs, 8600, 2500, 20000),
        heroImageOpacity: clampIntegerString(siteForm.heroImageOpacity, 34, 5, 70),
        heroImageSaturation: clampIntegerString(siteForm.heroImageSaturation, 90, 0, 160),
        heroImageBrightness: clampIntegerString(siteForm.heroImageBrightness, 100, 70, 150),
        heroImageContrast: clampIntegerString(siteForm.heroImageContrast, 105, 80, 160),
        heroImageFit: normalizeChoice(siteForm.heroImageFit, 'cover', ['cover', 'contain'] as const),
        heroImageTreatment: normalizeChoice(siteForm.heroImageTreatment, 'original', ['editorial', 'original', 'enhanced', 'monochrome'] as const),
        heroTextTone: normalizeChoice(siteForm.heroTextTone, 'dark', ['dark', 'light'] as const),
      }

      const res = await fetch('/api/site-settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(normalizedSiteForm),
      })

      if (res.ok) {
        toast.success('Configuracion del sitio actualizada')
        setSiteForm(normalizedSiteForm)
        void loadAdminData()
      } else {
        const data = await res.json().catch(() => ({}))
        toast.error(data.error || 'No se pudo guardar la configuracion del sitio')
      }
    } catch {
      toast.error('Error')
    } finally {
      setLoading(false)
    }
  }

  const handleSaveUser = async () => {
    setLoading(true)
    try {
      const url = editingUser ? `/api/admin/users/${editingUser.id}` : '/api/admin/users'
      const method = editingUser ? 'PUT' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...userForm,
          workloadCapacity: Number.parseInt(userForm.workloadCapacity, 10) || 10,
        }),
      })

      if (res.ok) {
        toast.success(editingUser ? 'Usuario actualizado' : 'Usuario creado')
        setEditingUser(null)
        setUserForm(emptyUserForm)
        void loadAdminData()
      } else {
        const data = await res.json().catch(() => ({}))
        toast.error(data.error || 'No se pudo guardar el usuario')
      }
    } catch {
      toast.error('Error')
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteUser = async (id: string) => {
    if (!confirm('¿Eliminar este usuario?')) return
    try {
      const res = await fetch(`/api/admin/users/${id}`, { method: 'DELETE' })
      if (res.ok) {
        toast.success('Usuario eliminado')
        if (editingUser?.id === id) {
          setEditingUser(null)
          setUserForm(emptyUserForm)
        }
        void loadAdminData()
      } else {
        const data = await res.json().catch(() => ({}))
        toast.error(data.error || 'No se pudo eliminar el usuario')
      }
    } catch {
      toast.error('Error')
    }
  }

  const handleProviderChange = (providerId: string) => {
    const preset = providers.find((item) => item.id === providerId)

    setAiForm((current) => ({
      ...current,
      provider: providerId,
      model: preset?.defaultModel ?? '',
      apiBaseUrl: preset?.defaultBaseUrl ?? '',
    }))
  }

  const handleImageProviderChange = (providerId: string) => {
    const preset = imageProviders.find((item) => item.id === providerId)

    setAiForm((current) => ({
      ...current,
      imageProvider: providerId,
      imageModel: preset?.defaultModel ?? '',
      imageApiBaseUrl: preset?.defaultBaseUrl ?? '',
    }))
  }

  const handleAutomationProviderChange = (providerId: string) => {
    const preset = providers.find((item) => item.id === providerId)

    setAiForm((current) => ({
      ...current,
      automationProvider: providerId,
      automationModel: preset?.defaultModel ?? '',
      automationApiBaseUrl: preset?.defaultBaseUrl ?? '',
    }))
  }

  const handleAutomationFallbackProviderChange = (providerId: string) => {
    const preset = providers.find((item) => item.id === providerId)

    setAiForm((current) => ({
      ...current,
      automationFallbackProvider: providerId,
      automationFallbackModel: preset?.defaultModel ?? '',
      automationFallbackApiBaseUrl: preset?.defaultBaseUrl ?? '',
    }))
  }

  const handleSaveAIConfig = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/chat-config', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(aiForm) })
      if (res.ok) { toast.success(t.admin.saveAIConfig); void loadAdminData() }
    } catch { toast.error('Error') }
    finally { setLoading(false) }
  }

  const handleGenerateSalesPrompt = async () => {
    setSalesPromptLoading(true)
    try {
      const response = await fetch('/api/ai/chat-sales-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language: aiLangTab, draftConfig: aiForm }),
      })

      const data = await response.json().catch(() => ({}))

      if (!response.ok || !data?.suggestion) {
        toast.error(data.error || 'No se pudo generar el prompt comercial')
        return
      }

      const suggestion = data.suggestion

      if (aiLangTab === 'en') {
        setAiForm((current) => ({
          ...current,
          systemPromptEn: suggestion.systemPrompt || current.systemPromptEn,
          welcomeMessageEn: suggestion.welcomeMessage || current.welcomeMessageEn,
          fallbackMessageEn: suggestion.fallbackMessage || current.fallbackMessageEn,
        }))
      } else if (aiLangTab === 'pt') {
        setAiForm((current) => ({
          ...current,
          systemPromptPt: suggestion.systemPrompt || current.systemPromptPt,
          welcomeMessagePt: suggestion.welcomeMessage || current.welcomeMessagePt,
          fallbackMessagePt: suggestion.fallbackMessage || current.fallbackMessagePt,
        }))
      } else {
        setAiForm((current) => ({
          ...current,
          systemPrompt: suggestion.systemPrompt || current.systemPrompt,
          welcomeMessage: suggestion.welcomeMessage || current.welcomeMessage,
          fallbackMessage: suggestion.fallbackMessage || current.fallbackMessage,
        }))
      }

      toast.success('Prompt comercial generado con IA')
    } catch {
      toast.error('No se pudo generar el prompt comercial')
    } finally {
      setSalesPromptLoading(false)
    }
  }

  const updateLeadLocally = (leadId: string, patch: Partial<ChatLead>) => {
    setChatLeads((current) => current.map((lead) => (lead.id === leadId ? { ...lead, ...patch } : lead)))
  }

  const updateContactLocally = (contactId: string, patch: Partial<Contact>) => {
    setContacts((current) => current.map((contact) => (contact.id === contactId ? { ...contact, ...patch } : contact)))
  }

  const buildLeadPayload = (lead: ChatLead) => ({
    name: lead.name,
    email: lead.email,
    phone: lead.phone,
    telegramHandle: lead.telegramHandle,
    preferredContactChannel: lead.preferredContactChannel,
    contactConsent: lead.contactConsent,
    contactConsentAt: lead.contactConsentAt,
    serviceType: lead.serviceType,
    projectType: lead.projectType,
    projectLocation: lead.projectLocation,
    projectIdea: lead.projectIdea,
    summary: lead.summary,
    leadStatus: lead.leadStatus,
    priority: lead.priority,
    ownerName: lead.ownerName,
    nextAction: lead.nextAction,
    nextFollowUpAt: lead.nextFollowUpAt || null,
    lastContactedAt: lead.lastContactedAt || null,
    internalNotes: lead.internalNotes,
    needsHuman: lead.needsHuman,
    qualified: lead.qualified,
  })

  const handleSaveLead = async (lead: ChatLead, options?: { autoAssign?: boolean; notifyOwner?: boolean }) => {
    setLeadSavingId(lead.id)
    try {
      const response = await fetch(`/api/admin/chat-leads/${lead.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...buildLeadPayload(lead),
          autoAssign: options?.autoAssign === true,
          notifyOwner: options?.notifyOwner === true,
        }),
      })

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        toast.error(data.error || 'No se pudo guardar el seguimiento')
        return
      }

      updateLeadLocally(lead.id, data)
      toast.success(options?.autoAssign ? 'Lead asignado y actualizado' : 'Seguimiento actualizado')
    } catch {
      toast.error('No se pudo guardar el seguimiento')
    } finally {
      setLeadSavingId(null)
    }
  }

  const handleMarkLeadContactedNow = async (lead: ChatLead) => {
    const nextLead = {
      ...lead,
      leadStatus: lead.leadStatus === 'new' ? 'contacted' : lead.leadStatus,
      lastContactedAt: new Date().toISOString(),
    }
    updateLeadLocally(lead.id, nextLead)
    await handleSaveLead(nextLead)
  }

  const buildContactPayload = (contact: Contact) => ({
    name: contact.name,
    email: contact.email,
    phone: contact.phone,
    subject: contact.subject,
    message: contact.message,
    isRead: contact.isRead,
    status: contact.status,
    priority: contact.priority,
    ownerName: contact.ownerName,
    nextAction: contact.nextAction,
    nextFollowUpAt: contact.nextFollowUpAt || null,
    lastContactedAt: contact.lastContactedAt || null,
    internalNotes: contact.internalNotes,
    aiSummary: contact.aiSummary,
  })

  const handleSaveContact = async (contact: Contact, options?: { autoAssign?: boolean; notifyOwner?: boolean }) => {
    setContactSavingId(contact.id)
    try {
      const response = await fetch(`/api/admin/contacts/${contact.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...buildContactPayload(contact),
          autoAssign: options?.autoAssign === true,
          notifyOwner: options?.notifyOwner === true,
        }),
      })

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        toast.error(data.error || 'No se pudo guardar el contacto')
        return
      }

      updateContactLocally(contact.id, data)
      toast.success(options?.autoAssign ? 'Contacto asignado y actualizado' : 'Contacto actualizado')
    } catch {
      toast.error('No se pudo guardar el contacto')
    } finally {
      setContactSavingId(null)
    }
  }

  const handleAutoAssignLead = async (lead: ChatLead, notifyOwner = true) => {
    await handleSaveLead(lead, { autoAssign: true, notifyOwner })
  }

  const handleAutoAssignContact = async (contact: Contact, notifyOwner = true) => {
    await handleSaveContact(contact, { autoAssign: true, notifyOwner })
  }

  const handleMoveLeadToStatus = async (lead: ChatLead, nextStatus: ChatLead['leadStatus']) => {
    if (lead.leadStatus === nextStatus) {
      setDragLeadId(null)
      setDragLeadColumn(null)
      return
    }

    const nextLead = {
      ...lead,
      leadStatus: nextStatus,
      lastContactedAt: nextStatus === 'contacted' && !lead.lastContactedAt ? new Date().toISOString() : lead.lastContactedAt,
    }

    updateLeadLocally(lead.id, nextLead)
    setDragLeadId(null)
    setDragLeadColumn(null)
    await handleSaveLead(nextLead)
  }

  const handleGenerateCrmSummary = async (target: 'lead' | 'contact', id: string) => {
    setCrmSummaryTarget(`${target}:${id}`)
    try {
      const response = await fetch('/api/admin/crm-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target, id }),
      })

      const data = await response.json().catch(() => ({}))

      if (!response.ok || !data?.record) {
        toast.error(data.error || 'No se pudo generar el resumen IA')
        return
      }

      if (target === 'lead') {
        updateLeadLocally(id, data.record)
      } else {
        updateContactLocally(id, data.record)
      }

      toast.success(`Resumen IA generado con ${data?.suggestion?.provider || 'IA'}`)
    } catch {
      toast.error('No se pudo generar el resumen IA')
    } finally {
      setCrmSummaryTarget(null)
    }
  }

  const handleGenerateManagementReport = async () => {
    setManagementReportLoading(true)
    try {
      const response = await fetch('/api/admin/management-report', {
        method: 'POST',
      })
      const data = await response.json().catch(() => ({}))

      if (!response.ok || !data?.report) {
        toast.error(data.error || 'No se pudo generar el informe gerencial')
        return
      }

      setManagementReport(data.report)
      setManagementReportMeta({
        provider: data.provider,
        model: data.model,
      })
      toast.success(`Informe generado con ${data.provider || 'IA'}`)
    } catch {
      toast.error('No se pudo generar el informe gerencial')
    } finally {
      setManagementReportLoading(false)
    }
  }

  const handleSaveTelegramConfig = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/telegram/config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(telegramForm),
      })

      if (res.ok) {
        toast.success('Configuracion de Telegram guardada')
        void loadAdminData()
      } else {
        const data = await res.json().catch(() => ({}))
        toast.error(data.error || 'No se pudo guardar Telegram')
      }
    } catch {
      toast.error('Error')
    } finally {
      setLoading(false)
    }
  }

  const handleSyncTelegramWebhook = async () => {
    setAutomationActionId('telegram-sync')
    try {
      const response = await fetch('/api/telegram/config/sync', { method: 'POST' })
      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        toast.error(data.error || 'No se pudo sincronizar el webhook')
        return
      }

      toast.success('Webhook sincronizado con Telegram')
      void loadAdminData()
    } catch {
      toast.error('Error')
    } finally {
      setAutomationActionId(null)
    }
  }

  const handleReviewAction = async (reviewId: string, action: 'approve' | 'reject') => {
    setAutomationActionId(reviewId)

    try {
      const rejectionReason =
        action === 'reject'
          ? window.prompt('Motivo del rechazo (opcional):', '') || ''
          : ''

      const response = await fetch(`/api/automation/reviews/${reviewId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, reason: rejectionReason }),
      })

      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        toast.error(data.error || 'No se pudo procesar la revision')
        return
      }

      toast.success(action === 'approve' ? 'Revision aprobada' : 'Revision rechazada')
      void loadAdminData()
    } catch {
      toast.error('Error')
    } finally {
      setAutomationActionId(null)
    }
  }

  const handleLoadReviewDraft = (review: ApprovalItemType) => {
    const payload = parseStoredJson<Record<string, unknown>>(review.payload, {})
    const workflowType = typeof payload.workflowType === 'string' ? payload.workflowType : review.entityType
    const assets = review.previewAssets || []
    const imageUrls = assets.filter((asset) => asset.kind === 'image').map((asset) => asset.url)
    const videoUrl = assets.find((asset) => asset.kind === 'video')?.url || ''

    if (workflowType === 'project') {
      setEditingProject(null)
      setProjectForm({
        ...emptyProjectForm,
        title: typeof payload.title === 'string' ? payload.title : review.title,
        description: typeof payload.description === 'string' ? payload.description : review.summary || '',
        fullDescription: typeof payload.fullDescription === 'string' ? payload.fullDescription : review.details || '',
        category: typeof payload.category === 'string' ? payload.category : projectCategoryOptions[0] || emptyProjectForm.category,
        location: typeof payload.location === 'string' ? payload.location : '',
        year: typeof payload.year === 'string' ? payload.year : '',
        mainImage: imageUrls[0] || '',
        mainImageAlt: typeof payload.mainImageAlt === 'string' ? payload.mainImageAlt : '',
        mainImageCaption: typeof payload.mainImageCaption === 'string' ? payload.mainImageCaption : '',
        gallery: imageUrls.slice(1).join('\n'),
        videoUrl,
        client: typeof payload.client === 'string' ? payload.client : '',
        referenceUrl: typeof payload.referenceUrl === 'string' ? payload.referenceUrl : '',
        instagramUrl: typeof payload.instagramUrl === 'string' ? payload.instagramUrl : '',
        facebookUrl: typeof payload.facebookUrl === 'string' ? payload.facebookUrl : '',
        linkedinUrl: typeof payload.linkedinUrl === 'string' ? payload.linkedinUrl : '',
        youtubeUrl: typeof payload.youtubeUrl === 'string' ? payload.youtubeUrl : '',
        seoTitle: typeof payload.seoTitle === 'string' ? payload.seoTitle : '',
        seoDescription: typeof payload.seoDescription === 'string' ? payload.seoDescription : '',
        seoKeywords: typeof payload.seoKeywords === 'string' ? payload.seoKeywords : '',
        projectTags: typeof payload.projectTags === 'string' ? payload.projectTags : '',
        galleryAnnotations: typeof payload.galleryAnnotations === 'string' ? payload.galleryAnnotations : '',
        galleryMobileAnnotations: typeof payload.galleryMobileAnnotations === 'string' ? payload.galleryMobileAnnotations : '',
        showOnHomepage: Boolean(payload.showOnHomepage),
        published: Boolean(payload.publishNow),
      })
      setProjectImageVariants(null)
      setProjectEditorStep('overview')
      setShowProjectDialog(true)
      setActiveTab('projects')
      toast.success('Borrador de proyecto cargado para edición')
      return
    }

    if (workflowType === 'project-media') {
      const targetProjectId = typeof payload.targetProjectId === 'string' ? payload.targetProjectId : review.entityId
      const project = projects.find((item) => item.id === targetProjectId)

      if (!project) {
        toast.error('No se encontró el proyecto destino para esta solicitud')
        return
      }

      const targetMediaRole = typeof payload.targetMediaRole === 'string' ? payload.targetMediaRole : 'gallery'
      const nextForm = {
        ...emptyProjectForm,
        title: project.title,
        description: project.description || '',
        fullDescription: project.fullDescription || '',
        category: project.category,
        location: project.location || '',
        year: project.year ? String(project.year) : '',
        area: project.area || '',
        mainImage: project.mainImage || '',
        mainImageAlt: project.mainImageAlt || '',
        mainImageCaption: project.mainImageCaption || '',
        mainImageMobile: project.mainImageMobile || '',
        gallery: parseUrlList(project.gallery).join('\n'),
        galleryMobile: parseUrlList(project.galleryMobile).join('\n'),
        videoUrl: project.videoUrl || '',
        client: project.client || '',
        referenceUrl: project.referenceUrl || '',
        instagramUrl: project.instagramUrl || '',
        facebookUrl: project.facebookUrl || '',
        linkedinUrl: project.linkedinUrl || '',
        youtubeUrl: project.youtubeUrl || '',
        seoTitle: project.seoTitle || '',
        seoDescription: project.seoDescription || '',
        seoKeywords: project.seoKeywords || '',
        projectTags: project.projectTags || '',
        galleryAnnotations: project.galleryAnnotations || '',
        galleryMobileAnnotations: project.galleryMobileAnnotations || '',
        status: project.status || '',
        featured: Boolean(project.featured),
        showOnHomepage: Boolean(project.showOnHomepage),
        published: Boolean(project.published),
      }

      if (targetMediaRole === 'primary') {
        nextForm.mainImage = imageUrls[0] || nextForm.mainImage
      } else if (targetMediaRole === 'mobile') {
        nextForm.mainImageMobile = imageUrls[0] || nextForm.mainImageMobile
      } else if (targetMediaRole === 'video') {
        nextForm.videoUrl = videoUrl || nextForm.videoUrl
      } else {
        nextForm.gallery = [...parseUrlList(project.gallery), ...imageUrls].filter(Boolean).join('\n')
      }

      setEditingProject(project)
      setProjectForm(nextForm)
      setProjectImageVariants(null)
      setProjectEditorStep('media')
      setShowProjectDialog(true)
      setActiveTab('projects')
      toast.success('Solicitud de material cargada en el proyecto')
      return
    }

    if (workflowType === 'hero') {
      const heroDevice = typeof payload.heroDevice === 'string' ? payload.heroDevice : 'desktop'
      const position = payload.heroSlot === 'secondary' ? 'append' : 'prepend'
      const mergeHero = (currentValue: string, nextUrls: string[]) => {
        const current = parseUrlList(currentValue)
        const merged = position === 'prepend' ? [...nextUrls, ...current] : [...current, ...nextUrls]
        return Array.from(new Set(merged)).join('\n')
      }

      setSiteForm((current) => ({
        ...current,
        heroImages: heroDevice === 'mobile' ? current.heroImages : mergeHero(current.heroImages, imageUrls),
        heroImagesMobile:
          heroDevice === 'desktop'
            ? current.heroImagesMobile
            : mergeHero(current.heroImagesMobile || current.heroImages, imageUrls),
      }))
      setActiveTab('site-config')
      toast.success('Solicitud de portada cargada en configuración del sitio')
      return
    }

    toast.error('Este tipo de solicitud aún no tiene editor guiado')
  }

  const tabs = [
    { key: 'analytics' as TabType, label: 'Resumen', icon: BarChart3 },
    { key: 'projects' as TabType, label: t.admin.projects, icon: Building2 },
    { key: 'publications' as TabType, label: 'Paginas/Menu', icon: FileText },
    { key: 'crm' as TabType, label: 'CRM', icon: Mail },
    { key: 'requests' as TabType, label: 'Solicitudes', icon: Check },
    ...(session.role === 'admin'
      ? [
          { key: 'site-config' as TabType, label: 'Sitio', icon: Globe },
          { key: 'ai-config' as TabType, label: t.admin.aiConfig, icon: Bot },
          { key: 'telegram' as TabType, label: 'Telegram', icon: Send },
          { key: 'users' as TabType, label: 'Usuarios', icon: Users },
          { key: 'migration' as TabType, label: 'Migración', icon: DatabaseBackup },
        ]
      : []),
  ]

  return (
    <>
      {!hideLauncher && (
        <button onClick={() => setIsOpen(true)} className="fixed bottom-4 left-4 sm:bottom-6 sm:left-6 z-50 w-11 h-11 sm:w-14 sm:h-14 bg-white text-zinc-900 rounded-full shadow-lg hover:bg-zinc-100 transition-all flex items-center justify-center border border-zinc-200" aria-label="Admin">
          <LockKeyhole className="w-5 h-5 sm:w-6 sm:h-6" />
        </button>
      )}

      {/* Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={fullPage ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={fullPage ? undefined : { opacity: 0 }}
            className={fullPage ? 'relative min-h-screen bg-zinc-100' : 'fixed inset-0 z-50 bg-black/40'}
            onClick={fullPage ? undefined : () => setIsOpen(false)}
          >
            <motion.div
              initial={fullPage ? false : { x: '-100%' }}
              animate={{ x: 0 }}
              exit={fullPage ? undefined : { x: '-100%' }}
              transition={fullPage ? undefined : { type: 'spring', damping: 25 }}
              className={fullPage ? 'min-h-screen w-full bg-zinc-100' : 'absolute left-0 top-0 bottom-0 w-full max-w-md sm:max-w-2xl lg:max-w-4xl bg-white shadow-2xl'}
              onClick={fullPage ? undefined : e => e.stopPropagation()}
            >
              {/* Header */}
              <div className={`flex items-center justify-between px-4 sm:px-6 py-4 border-b ${fullPage ? 'sticky top-0 z-20 bg-white/92 backdrop-blur supports-[backdrop-filter]:bg-white/80' : 'bg-white'}`}>
                <div className="flex items-center gap-3">
                  <div>
                    <h1 className="text-lg font-light tracking-wide">{t.admin.title}</h1>
                    {session.authenticated && session.username && (
                      <p className="text-[11px] text-zinc-500">@{session.username} · {session.role}</p>
                    )}
                  </div>
                  {session.authenticated && (
                    <Button variant="outline" onClick={handleLogout} className="text-xs sm:text-sm">
                      <LogOut className="w-4 h-4 mr-1" />{authCopy.logout}
                    </Button>
                  )}
                </div>
                {!fullPage ? <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-zinc-100 rounded-full"><X className="w-5 h-5" /></button> : null}
              </div>

              {session.checking ? (
                <div className="p-6 text-sm text-zinc-500">Verificando acceso...</div>
              ) : !session.configured ? (
                <div className="p-6">
                  <div className="border rounded-2xl p-5 bg-zinc-50">
                    <h2 className="text-base font-medium text-zinc-900">{authCopy.title}</h2>
                    <p className="text-sm text-zinc-600 mt-2">{authCopy.notConfigured}</p>
                  </div>
                </div>
              ) : !session.authenticated ? (
                <div className="p-6">
                  <div className="max-w-md border rounded-2xl p-5 bg-zinc-50 space-y-4">
                    <div className="space-y-2">
                      <h2 className="text-base font-medium text-zinc-900">{authCopy.title}</h2>
                      <p className="text-sm text-zinc-600">{authCopy.description}</p>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-zinc-700 mb-1 block">{authCopy.username}</label>
                      <Input
                        value={adminUsername}
                        onChange={e => setAdminUsername(e.target.value)}
                        onKeyDown={e => {
                          if (e.key === 'Enter' && adminUsername.trim() && adminPassword.trim()) {
                            void handleLogin()
                          }
                        }}
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-zinc-700 mb-1 block">{authCopy.password}</label>
                      <Input
                        type="password"
                        value={adminPassword}
                        onChange={e => setAdminPassword(e.target.value)}
                        onKeyDown={e => {
                          if (e.key === 'Enter' && adminUsername.trim() && adminPassword.trim()) {
                            void handleLogin()
                          }
                        }}
                      />
                    </div>
                    <Button onClick={() => void handleLogin()} disabled={!adminUsername.trim() || !adminPassword.trim() || authLoading} className="bg-zinc-900 hover:bg-zinc-800">
                      <LogIn className="w-4 h-4 mr-1" />{authLoading ? t.admin.saving : authCopy.login}
                    </Button>
                  </div>
                </div>
              ) : (
                  <div className={fullPage ? 'grid min-h-[calc(100vh-77px)] lg:grid-cols-[240px_minmax(0,1fr)]' : 'min-h-[calc(100vh-77px)]'}>
                    <div className={fullPage ? 'border-r border-zinc-200 bg-white' : 'border-b'}>
                      {fullPage ? (
                        <div className="p-5">
                          <p className="text-[11px] uppercase tracking-[0.22em] text-zinc-500">Panel</p>
                          <p className="mt-2 text-sm text-zinc-600">Gestiona contenido, leads, automatizaciones y configuracion general.</p>
                        </div>
                      ) : null}
                      <div className={fullPage ? 'space-y-1 px-3 pb-4' : 'flex overflow-x-auto'}>
                        {tabs.map(tab => (
                          <button
                            key={tab.key}
                            onClick={() => setActiveTab(tab.key)}
                            className={
                              fullPage
                                ? `flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm transition-colors ${
                                    activeTab === tab.key ? 'bg-zinc-900 text-white shadow-sm' : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
                                  }`
                                : `flex items-center gap-1.5 px-4 sm:px-6 py-3 text-xs sm:text-sm whitespace-nowrap transition-colors ${
                                    activeTab === tab.key ? 'border-b-2 border-zinc-900 text-zinc-900' : 'text-zinc-500 hover:text-zinc-900'
                                  }`
                            }
                          >
                            <tab.icon className="w-4 h-4" />{tab.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <ScrollArea className={fullPage ? 'h-[calc(100vh-77px)]' : 'h-[calc(100vh-130px)]'}>
                      <div className={fullPage ? 'p-4 sm:p-6 lg:p-8' : 'p-4 sm:p-6'}>
                  {activeTab === 'analytics' && (
                    <div className="space-y-6">
                      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                        <div>
                          <h2 className="text-2xl font-light text-zinc-900">Resumen general</h2>
                          <p className="mt-2 text-sm text-zinc-500">Vista operativa del contenido, leads, automatizaciones, tráfico y estado general del sitio.</p>
                        </div>
                        <Button type="button" variant="outline" className="text-xs sm:text-sm" onClick={() => void handleGenerateManagementReport()} disabled={managementReportLoading}>
                          {managementReportLoading ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Bot className="mr-1 h-4 w-4" />}
                          Informe IA
                        </Button>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        <button type="button" onClick={() => setActiveTab('projects')} className="rounded-2xl border border-zinc-200 bg-white p-5 text-left transition-colors hover:border-zinc-400 hover:bg-zinc-50">
                          <p className="text-[11px] uppercase tracking-[0.18em] text-zinc-500">Proyectos</p>
                          <p className="mt-3 text-3xl font-light text-zinc-900">{analyticsSummary.publishedProjects}</p>
                          <p className="mt-2 text-xs text-zinc-500">{analyticsSummary.draftProjects} en borrador</p>
                        </button>
                        <button type="button" onClick={() => { setLeadFilter('attention'); setActiveTab('crm') }} className="rounded-2xl border border-zinc-200 bg-white p-5 text-left transition-colors hover:border-zinc-400 hover:bg-zinc-50">
                          <p className="text-[11px] uppercase tracking-[0.18em] text-zinc-500">Leads abiertos</p>
                          <p className="mt-3 text-3xl font-light text-zinc-900">{analyticsSummary.openLeads}</p>
                          <p className="mt-2 text-xs text-zinc-500">{analyticsSummary.qualifiedLeads} calificados</p>
                        </button>
                        <button type="button" onClick={() => setActiveTab('publications')} className="rounded-2xl border border-zinc-200 bg-white p-5 text-left transition-colors hover:border-zinc-400 hover:bg-zinc-50">
                          <p className="text-[11px] uppercase tracking-[0.18em] text-zinc-500">Paginas publicadas</p>
                          <p className="mt-3 text-3xl font-light text-zinc-900">{analyticsSummary.publishedPages}</p>
                          <p className="mt-2 text-xs text-zinc-500">{publications.length} paginas totales</p>
                        </button>
                        <button type="button" onClick={() => { setRequestFilter('pending'); setActiveTab('requests') }} className="rounded-2xl border border-zinc-200 bg-white p-5 text-left transition-colors hover:border-zinc-400 hover:bg-zinc-50">
                          <p className="text-[11px] uppercase tracking-[0.18em] text-zinc-500">Revisiones</p>
                          <p className="mt-3 text-3xl font-light text-zinc-900">{analyticsSummary.pendingReviewsCount}</p>
                          <p className="mt-2 text-xs text-zinc-500">Pendientes de aprobacion</p>
                        </button>
                      </div>

                      <div className="grid gap-4 xl:grid-cols-2">
                        <div className="rounded-2xl border border-zinc-200 bg-white p-5">
                          <h3 className="text-sm font-medium text-zinc-900">Embudo comercial</h3>
                          <div className="mt-4 grid gap-3 sm:grid-cols-2">
                            <div className="rounded-xl bg-zinc-50 p-4">
                              <p className="text-xs text-zinc-500">Leads nuevos</p>
                              <p className="mt-2 text-2xl font-light text-zinc-900">{leadSummary.new}</p>
                            </div>
                            <div className="rounded-xl bg-zinc-50 p-4">
                              <p className="text-xs text-zinc-500">Por atender</p>
                              <p className="mt-2 text-2xl font-light text-zinc-900">{leadSummary.dueToday}</p>
                            </div>
                            <div className="rounded-xl bg-zinc-50 p-4">
                              <p className="text-xs text-zinc-500">En cotizacion</p>
                              <p className="mt-2 text-2xl font-light text-zinc-900">{leadSummary.proposal}</p>
                            </div>
                            <div className="rounded-xl bg-zinc-50 p-4">
                              <p className="text-xs text-zinc-500">Ganados</p>
                              <p className="mt-2 text-2xl font-light text-zinc-900">{analyticsSummary.wonLeads}</p>
                            </div>
                          </div>
                        </div>

                        <div className="rounded-2xl border border-zinc-200 bg-white p-5">
                          <h3 className="text-sm font-medium text-zinc-900">Estado del contenido</h3>
                          <div className="mt-4 space-y-3 text-sm text-zinc-600">
                            <div className="flex items-center justify-between rounded-xl bg-zinc-50 px-4 py-3">
                              <span>Proyectos en portada</span>
                              <span className="font-medium text-zinc-900">{analyticsSummary.homepageProjects}</span>
                            </div>
                            <div className="flex items-center justify-between rounded-xl bg-zinc-50 px-4 py-3">
                              <span>Destacados</span>
                              <span className="font-medium text-zinc-900">{analyticsSummary.featuredProjects}</span>
                            </div>
                            <div className="flex items-center justify-between rounded-xl bg-zinc-50 px-4 py-3">
                              <span>Medios cargados en proyectos</span>
                              <span className="font-medium text-zinc-900">{analyticsSummary.mediaCount}</span>
                            </div>
                            <div className="flex items-center justify-between rounded-xl bg-zinc-50 px-4 py-3">
                              <span>Sesiones de chat registradas</span>
                              <span className="font-medium text-zinc-900">{analyticsSummary.chatSessions}</span>
                            </div>
                            <div className="flex items-center justify-between rounded-xl bg-zinc-50 px-4 py-3">
                              <span>Contactos por formulario</span>
                              <span className="font-medium text-zinc-900">{analyticsSummary.totalContacts}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
                        <div className="rounded-2xl border border-zinc-200 bg-white p-5">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <h3 className="text-sm font-medium text-zinc-900">Tráfico del sitio</h3>
                              <p className="mt-1 text-xs text-zinc-500">Sesiones, permanencia, campañas y procedencia de visitantes.</p>
                            </div>
                            <button type="button" onClick={() => setActiveTab('crm')} className="rounded-full border border-zinc-200 px-3 py-1 text-[11px] text-zinc-600 hover:bg-zinc-50">
                              Ver CRM
                            </button>
                          </div>
                          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                            <div className="rounded-xl bg-zinc-50 p-4">
                              <p className="text-xs text-zinc-500">Sesiones</p>
                              <p className="mt-2 text-2xl font-light text-zinc-900">{analyticsSummary.totalSessions}</p>
                            </div>
                            <div className="rounded-xl bg-zinc-50 p-4">
                              <p className="text-xs text-zinc-500">Page views</p>
                              <p className="mt-2 text-2xl font-light text-zinc-900">{analyticsSummary.totalPageViews}</p>
                            </div>
                            <div className="rounded-xl bg-zinc-50 p-4">
                              <p className="text-xs text-zinc-500">Permanencia media</p>
                              <p className="mt-2 text-2xl font-light text-zinc-900">{formatDurationShort(analyticsSummary.averageDurationSeconds)}</p>
                            </div>
                            <div className="rounded-xl bg-zinc-50 p-4">
                              <p className="text-xs text-zinc-500">Referrers únicos</p>
                              <p className="mt-2 text-2xl font-light text-zinc-900">{siteAnalytics?.overview.uniqueReferrers || 0}</p>
                            </div>
                          </div>
                          <div className="mt-4 grid gap-4 lg:grid-cols-2">
                            <div className="rounded-xl border border-zinc-200 p-4">
                              <p className="text-[11px] uppercase tracking-[0.18em] text-zinc-500">Top páginas</p>
                              <div className="mt-3 space-y-2 text-sm text-zinc-700">
                                {(siteAnalytics?.topPages || []).slice(0, 5).map((item) => (
                                  <div key={`page-${item.label}`} className="flex items-center justify-between gap-3 rounded-lg bg-zinc-50 px-3 py-2">
                                    <span className="truncate">{item.label}</span>
                                    <span className="text-xs text-zinc-500">{item.value}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                            <div className="rounded-xl border border-zinc-200 p-4">
                              <p className="text-[11px] uppercase tracking-[0.18em] text-zinc-500">Campañas y origen</p>
                              <div className="mt-3 space-y-2 text-sm text-zinc-700">
                                {(siteAnalytics?.topCampaigns || []).slice(0, 5).map((item) => (
                                  <div key={`campaign-${item.label}`} className="flex items-center justify-between gap-3 rounded-lg bg-zinc-50 px-3 py-2">
                                    <span className="truncate">{item.label}</span>
                                    <span className="text-xs text-zinc-500">{item.value}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                            <div className="rounded-xl border border-zinc-200 p-4">
                              <p className="text-[11px] uppercase tracking-[0.18em] text-zinc-500">Referrers</p>
                              <div className="mt-3 space-y-2 text-sm text-zinc-700">
                                {(siteAnalytics?.topReferrers || []).slice(0, 5).map((item) => (
                                  <div key={`ref-${item.label}`} className="flex items-center justify-between gap-3 rounded-lg bg-zinc-50 px-3 py-2">
                                    <span className="truncate">{item.label}</span>
                                    <span className="text-xs text-zinc-500">{item.value}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                            <div className="rounded-xl border border-zinc-200 p-4">
                              <p className="text-[11px] uppercase tracking-[0.18em] text-zinc-500">Países / ubicación</p>
                              <div className="mt-3 space-y-2 text-sm text-zinc-700">
                                {(siteAnalytics?.topCountries || []).slice(0, 5).map((item) => (
                                  <div key={`country-${item.label}`} className="flex items-center justify-between gap-3 rounded-lg bg-zinc-50 px-3 py-2">
                                    <span className="truncate">{item.label}</span>
                                    <span className="text-xs text-zinc-500">{item.value}</span>
                                  </div>
                                ))}
                              </div>
                              </div>
                            </div>
                          </div>

                        <div className="rounded-2xl border border-zinc-200 bg-white p-5">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <h3 className="text-sm font-medium text-zinc-900">Visitantes recientes</h3>
                              <p className="mt-1 text-xs text-zinc-500">IP, procedencia, dispositivo y tiempo de estancia capturado.</p>
                            </div>
                            <button type="button" onClick={() => { setTelegramView('logs'); setActiveTab('telegram') }} className="rounded-full border border-zinc-200 px-3 py-1 text-[11px] text-zinc-600 hover:bg-zinc-50">
                              Telegram
                            </button>
                          </div>
                          <div className="mt-4 space-y-3">
                            {(siteAnalytics?.recentVisitors || []).slice(0, 8).map((visitor) => (
                              <div key={visitor.id} className="rounded-xl border border-zinc-200 bg-zinc-50/60 p-3 text-sm">
                                <div className="flex items-center justify-between gap-3">
                                  <span className="font-medium text-zinc-900">{visitor.ipAddress}</span>
                                  <span className="text-[11px] uppercase tracking-[0.16em] text-zinc-400">{visitor.entryDevice}</span>
                                </div>
                                <div className="mt-2 space-y-1 text-xs text-zinc-600">
                                  <p>{visitor.location}</p>
                                  <p>{visitor.landingPath} → {visitor.currentPath}</p>
                                  <p>{visitor.referrer} • {formatDurationShort(visitor.durationSeconds)} • {visitor.pageViews} vistas</p>
                                  {visitor.campaign ? <p>Campaña: {visitor.campaign}</p> : null}
                                </div>
                              </div>
                            ))}
                            {managementReport ? (
                              <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
                                <div className="flex items-center justify-between gap-3">
                                  <h4 className="text-sm font-medium text-zinc-900">Informe gerencial IA</h4>
                                  <span className="text-[11px] text-zinc-500">{[managementReportMeta?.provider, managementReportMeta?.model].filter(Boolean).join(' • ')}</span>
                                </div>
                                <div className="mt-3 whitespace-pre-wrap text-sm leading-7 text-zinc-700">{managementReport}</div>
                              </div>
                            ) : (
                              <div className="rounded-xl border border-dashed border-zinc-200 px-4 py-6 text-sm text-zinc-500">
                                Genera un informe IA para convertir este panel en un resumen ejecutivo comercial y de tráfico.
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Projects */}
                  {activeTab === 'projects' && (
                    <div className="space-y-4">
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <h2 className="text-2xl font-light text-zinc-900">{t.admin.projects}</h2>
                          <p className="mt-1 text-sm text-zinc-500">Editor asistido para textos, medios y publicación. Mantén cada proyecto listo para desktop, mobile y ficha pública.</p>
                        </div>
                        <Button
                          onClick={startNewProjectEditor}
                          className="bg-zinc-900 hover:bg-zinc-800 text-xs sm:text-sm"
                        >
                          <Plus className="w-4 h-4 mr-1" />{t.admin.newProject}
                        </Button>
                      </div>
                      <div className="grid gap-3">
                        {projects.map(p => (
                          <div key={p.id} className="overflow-hidden rounded-2xl border border-zinc-200 bg-white hover:border-zinc-300">
                            <div className="grid gap-4 p-4 lg:grid-cols-[180px_minmax(0,1fr)_auto] lg:items-start">
                              <div className="overflow-hidden rounded-xl bg-zinc-100">
                                <MediaPreviewGrid
                                  items={p.mainImage ? [{ url: p.mainImage, label: 'Portada' }] : []}
                                  emptyLabel="Sin imagen"
                                />
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center flex-wrap gap-2">
                                  <h3 className="font-medium text-sm truncate">{p.title}</h3>
                                  <span className={`text-xs px-2 py-0.5 rounded ${p.published ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                    {p.published ? t.admin.published : t.admin.draft}
                                  </span>
                                  {p.featured ? <span className="rounded bg-violet-100 px-2 py-0.5 text-xs text-violet-700">Destacado</span> : null}
                                  {p.showOnHomepage ? <span className="rounded bg-sky-100 px-2 py-0.5 text-xs text-sky-700">Portada</span> : null}
                                </div>
                                <div className="flex flex-wrap gap-2 mt-1 text-xs text-zinc-500">
                                  <span>{formatCategoryLabel(p.category)}</span>
                                  {p.location && <><span>•</span><span>{p.location}</span></>}
                                  {p.year && <><span>•</span><span>{p.year}</span></>}
                                  {p.videoUrl && <><span>•</span><span>Video</span></>}
                                </div>
                                <p className="mt-3 line-clamp-2 text-sm text-zinc-600">{p.description || p.fullDescription || 'Sin descripción editorial todavía.'}</p>
                                <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-zinc-500">
                                  <span>{p.mainImage ? 'Desktop lista' : 'Sin desktop'}</span>
                                  <span>•</span>
                                  <span>{p.mainImageMobile ? 'Mobile lista' : 'Sin mobile'}</span>
                                  <span>•</span>
                                  <span>{parseUrlList(p.gallery).length} galería</span>
                                  <span>•</span>
                                  <span>{p.client || 'Sin cliente'}</span>
                                </div>
                              </div>
                              <div className="flex gap-1 ml-2">
                                <button onClick={() => openEditProject(p)} className="p-1.5 hover:bg-zinc-100 rounded"><Pencil className="w-4 h-4 text-zinc-500" /></button>
                                <button onClick={() => handleDeleteProject(p.id)} className="p-1.5 hover:bg-red-50 rounded"><Trash2 className="w-4 h-4 text-red-500" /></button>
                              </div>
                            </div>
                          </div>
                        ))}
                        {projects.length === 0 && <p className="text-center text-zinc-500 py-6 text-sm">{t.admin.noProjects}</p>}
                      </div>
                    </div>
                  )}

                  {/* Publications */}
                  {activeTab === 'publications' && (
                    <div className="space-y-4">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <h2 className="text-base font-light">Páginas y menú ({publications.length})</h2>
                          <p className="mt-1 text-xs text-zinc-500">Configura nombres del header, enlaces y submenús sin tocar el código.</p>
                        </div>
                        <Button onClick={() => { setEditingPublication(null); setPublicationForm(emptyPublicationForm); setPublicationImageVariants(null); setShowPublicationDialog(true) }} className="bg-zinc-900 hover:bg-zinc-800 text-xs sm:text-sm"><Plus className="w-4 h-4 mr-1" />Nueva página</Button>
                      </div>
                      <div className="rounded-2xl border border-zinc-200 bg-white p-4 sm:p-5 space-y-4">
                        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                          <div>
                            <h3 className="text-sm font-medium text-zinc-900">Editor de menú general</h3>
                            <p className="mt-1 text-xs text-zinc-500">Renombra items, cambia enlaces y arma un nivel de submenú para hacer el sitio más genérico.</p>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <Button type="button" variant="outline" onClick={handleInsertDefaultMenu} className="text-xs">
                              Restaurar base
                            </Button>
                            <Button type="button" variant="outline" onClick={handleAddMenuItem} className="text-xs">
                              <Plus className="mr-1 h-4 w-4" />
                              Item principal
                            </Button>
                            <Button type="button" onClick={handleSaveSiteConfig} disabled={loading || session.role !== 'admin'} className="bg-zinc-900 hover:bg-zinc-800 text-xs">
                              <Save className="mr-1 h-4 w-4" />
                              {loading ? t.admin.saving : 'Guardar menú'}
                            </Button>
                          </div>
                        </div>

                        <div className="rounded-xl border border-dashed border-zinc-300 bg-zinc-50/80 p-3 text-xs text-zinc-500">
                          Usa rutas como <span className="font-medium text-zinc-700">/</span>, <span className="font-medium text-zinc-700">/proyectos</span>, <span className="font-medium text-zinc-700">/estudio</span>, <span className="font-medium text-zinc-700">/servicios</span>, <span className="font-medium text-zinc-700">/contacto</span>, <span className="font-medium text-zinc-700">/cotizacion</span>, <span className="font-medium text-zinc-700">/info/slug</span> o un enlace externo completo.
                        </div>

                        {publishedPagesForMenu.length > 0 && (
                          <div className="space-y-2">
                            <p className="text-xs font-medium uppercase tracking-[0.18em] text-zinc-500">Páginas publicadas listas para insertar</p>
                            <div className="flex flex-wrap gap-2">
                              {publishedPagesForMenu.map((page) => (
                                <button
                                  key={page.id}
                                  type="button"
                                  onClick={() => handleAddPublicationToMenu({ title: page.title, slug: page.slug })}
                                  className="rounded-full border border-zinc-300 px-3 py-1 text-xs text-zinc-700 transition-colors hover:border-zinc-500 hover:bg-zinc-100"
                                >
                                  + {page.title}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        <div className="space-y-3">
                          {menuItems.map((item, index) => (
                            <div key={item.id} className="rounded-2xl border border-zinc-200 bg-zinc-50/60 p-4">
                              <div className="flex flex-col gap-3 lg:flex-row lg:items-start">
                                <div className="grid flex-1 gap-3 sm:grid-cols-2">
                                  <div>
                                    <label className="mb-1 block text-xs font-medium text-zinc-700">Nombre visible</label>
                                    <Input
                                      value={item.label}
                                      onChange={(event) => handleUpdateMenuItem(item.id, { label: event.target.value })}
                                      className="text-sm"
                                      placeholder="Ej. Servicios"
                                    />
                                  </div>
                                  <div>
                                    <label className="mb-1 block text-xs font-medium text-zinc-700">Enlace</label>
                                    <Input
                                      value={item.href || ''}
                                      onChange={(event) => handleUpdateMenuItem(item.id, { href: event.target.value })}
                                      className="text-sm"
                                      placeholder="/ruta o https://..."
                                    />
                                  </div>
                                  <label className="flex items-center gap-2 text-xs text-zinc-600 sm:col-span-2">
                                    <input
                                      type="checkbox"
                                      checked={Boolean(item.openInNewTab)}
                                      onChange={(event) => handleUpdateMenuItem(item.id, { openInNewTab: event.target.checked })}
                                      className="h-4 w-4 rounded border-zinc-300"
                                    />
                                    Abrir en nueva pestaña
                                  </label>
                                </div>
                                <div className="flex flex-wrap gap-2 lg:w-auto">
                                  <Button type="button" variant="outline" size="sm" onClick={() => handleMoveMenuItem(item.id, 'up')} disabled={index === 0}>
                                    <ArrowUp className="h-4 w-4" />
                                  </Button>
                                  <Button type="button" variant="outline" size="sm" onClick={() => handleMoveMenuItem(item.id, 'down')} disabled={index === menuItems.length - 1}>
                                    <ArrowDown className="h-4 w-4" />
                                  </Button>
                                  <Button type="button" variant="outline" size="sm" onClick={() => handleAddSubmenuItem(item.id)}>
                                    <Plus className="mr-1 h-4 w-4" />
                                    Submenú
                                  </Button>
                                  <Button type="button" variant="outline" size="sm" onClick={() => handleRemoveMenuItem(item.id)} className="text-red-600 hover:text-red-700">
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                              </div>

                              {item.children?.length ? (
                                <div className="mt-4 space-y-3 border-t border-zinc-200 pt-4">
                                  {item.children.map((child, childIndex) => (
                                    <div key={child.id} className="rounded-xl border border-zinc-200 bg-white p-3">
                                      <div className="mb-2 flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-zinc-400">
                                        <CornerDownRight className="h-3.5 w-3.5" />
                                        Submenú {childIndex + 1}
                                      </div>
                                      <div className="flex flex-col gap-3 lg:flex-row lg:items-start">
                                        <div className="grid flex-1 gap-3 sm:grid-cols-2">
                                          <div>
                                            <label className="mb-1 block text-xs font-medium text-zinc-700">Nombre visible</label>
                                            <Input
                                              value={child.label}
                                              onChange={(event) => handleUpdateSubmenuItem(item.id, child.id, { label: event.target.value })}
                                              className="text-sm"
                                              placeholder="Ej. Dirección de obra"
                                            />
                                          </div>
                                          <div>
                                            <label className="mb-1 block text-xs font-medium text-zinc-700">Enlace</label>
                                            <Input
                                              value={child.href || ''}
                                              onChange={(event) => handleUpdateSubmenuItem(item.id, child.id, { href: event.target.value })}
                                              className="text-sm"
                                              placeholder="/ruta o https://..."
                                            />
                                          </div>
                                          <label className="flex items-center gap-2 text-xs text-zinc-600 sm:col-span-2">
                                            <input
                                              type="checkbox"
                                              checked={Boolean(child.openInNewTab)}
                                              onChange={(event) => handleUpdateSubmenuItem(item.id, child.id, { openInNewTab: event.target.checked })}
                                              className="h-4 w-4 rounded border-zinc-300"
                                            />
                                            Abrir en nueva pestaña
                                          </label>
                                        </div>
                                        <div className="flex flex-wrap gap-2 lg:w-auto">
                                          <Button type="button" variant="outline" size="sm" onClick={() => handleMoveSubmenuItem(item.id, child.id, 'up')} disabled={childIndex === 0}>
                                            <ArrowUp className="h-4 w-4" />
                                          </Button>
                                          <Button type="button" variant="outline" size="sm" onClick={() => handleMoveSubmenuItem(item.id, child.id, 'down')} disabled={childIndex === (item.children?.length ?? 1) - 1}>
                                            <ArrowDown className="h-4 w-4" />
                                          </Button>
                                          <Button type="button" variant="outline" size="sm" onClick={() => handleRemoveSubmenuItem(item.id, child.id)} className="text-red-600 hover:text-red-700">
                                            <Trash2 className="h-4 w-4" />
                                          </Button>
                                        </div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              ) : null}
                            </div>
                          ))}

                          {menuItems.length === 0 && (
                            <div className="rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 px-4 py-8 text-center text-sm text-zinc-500">
                              Aún no hay items en el menú. Puedes agregar uno manualmente o restaurar la base automática.
                            </div>
                          )}
                        </div>

                        {session.role !== 'admin' && (
                          <p className="text-xs text-amber-600">Solo los administradores pueden guardar cambios del menú general.</p>
                        )}
                      </div>
                      <div className="rounded-2xl border border-zinc-200 bg-white p-4 sm:p-5 space-y-4">
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <h3 className="text-sm font-medium text-zinc-900">Paginas clave del sitio</h3>
                            <p className="mt-1 text-xs text-zinc-500">Edita directamente Nosotros, Servicios, Contacto y Cotizacion aunque todavia no existan como pagina creada.</p>
                          </div>
                        </div>
                        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                          {([
                            { key: 'studio', title: 'Nosotros', href: '/estudio', description: 'Historia, equipo tecnico, staff, partners y fotos de grupo.' },
                            { key: 'services', title: 'Servicios', href: '/servicios', description: 'Construccion, consultoria, ingenierias, supervision y proceso.' },
                            { key: 'contact', title: 'Contacto', href: '/contacto', description: 'Canales, cobertura, formulario y referencias.' },
                            { key: 'quote', title: 'Cotizacion', href: '/cotizacion', description: 'Formulario comercial para solicitar alcance y presupuesto inicial.' },
                          ] as const).map((page) => {
                            const existing = publications.find((publication) => getPublicationKind(publication.slug) === page.key)

                            return (
                              <div key={`managed-page-${page.key}`} className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4">
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <p className="text-sm font-medium text-zinc-900">{page.title}</p>
                                    <span className={`rounded-full px-2 py-0.5 text-[11px] ${existing?.published ? 'bg-emerald-100 text-emerald-700' : existing ? 'bg-amber-100 text-amber-700' : 'bg-zinc-200 text-zinc-700'}`}>
                                      {existing ? (existing.published ? 'Publicado' : 'Borrador') : 'Sin crear'}
                                    </span>
                                  </div>
                                  <p className="mt-1 break-all font-mono text-[11px] text-zinc-500">{page.href}</p>
                                  <p className="mt-2 text-xs leading-5 text-zinc-500">{page.description}</p>
                                </div>
                                <div className="mt-4 flex gap-2">
                                  <Button type="button" variant="outline" className="flex-1 text-xs" onClick={() => openManagedPublicationEditor(page.key)}>
                                    {existing ? 'Editar' : 'Crear'}
                                  </Button>
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                      <div className="grid gap-3">
                        {publications.map(p => (
                          <div key={p.id} className="border rounded-lg p-3 sm:p-4 hover:border-zinc-300">
                            <div className="flex justify-between">
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center flex-wrap gap-2">
                                  <h3 className="font-medium text-sm truncate">{p.title}</h3>
                                  <span className={`text-xs px-2 py-0.5 rounded ${p.published ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{p.published ? t.admin.published : t.admin.draft}</span>
                                  {p.showInMenu && <span className="text-xs px-2 py-0.5 rounded bg-blue-100 text-blue-700">Menú</span>}
                                </div>
                                <p className="text-xs text-zinc-400 mt-1 truncate">{buildPublicationHref(p.slug)}</p>
                                <div className="flex flex-wrap gap-2 mt-1 text-xs text-zinc-500">
                                  <span>{p.category || 'informacion'}</span>
                                  {p.showInMenu && <><span>•</span><span>Orden {p.menuOrder ?? 0}</span></>}
                                </div>
                              </div>
                              <div className="flex gap-1 ml-2">
                                <button onClick={() => openEditPublication(p)} className="p-1.5 hover:bg-zinc-100 rounded"><Pencil className="w-4 h-4 text-zinc-500" /></button>
                                <button onClick={() => handleDeletePublication(p.id)} className="p-1.5 hover:bg-red-50 rounded"><Trash2 className="w-4 h-4 text-red-500" /></button>
                              </div>
                            </div>
                          </div>
                        ))}
                        {publications.length === 0 && <p className="text-center text-zinc-500 py-6 text-sm">{t.admin.noPublications}</p>}
                      </div>
                    </div>
                  )}

                  {activeTab === 'site-config' && (
                    <div className="space-y-5">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <h2 className="text-base font-light">Configuracion del sitio</h2>
                          <p className="text-xs text-zinc-500 mt-1">Edita marca, SEO, contacto, redes, portada y categorias configurables.</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <Button type="button" variant="outline" className="text-xs sm:text-sm" onClick={() => void handleGenerateManagementReport()} disabled={managementReportLoading}>
                            {managementReportLoading ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Bot className="mr-1 h-4 w-4" />}
                            Informe IA
                          </Button>
                          <Button onClick={handleSaveSiteConfig} disabled={loading} className="bg-zinc-900 hover:bg-zinc-800 text-xs sm:text-sm">
                            <Save className="w-4 h-4 mr-1" />
                            {loading ? t.admin.saving : 'Guardar sitio'}
                          </Button>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2 rounded-2xl border border-zinc-200 bg-white p-2">
                        {[
                          { key: 'general', label: 'General' },
                          { key: 'seo', label: 'SEO' },
                          { key: 'hero', label: 'Portada' },
                          { key: 'contact', label: 'Contacto y redes' },
                          { key: 'analytics', label: 'Estadísticas' },
                        ].map((item) => (
                          <button
                            key={`site-view-${item.key}`}
                            type="button"
                            onClick={() => setSiteView(item.key as typeof siteView)}
                            className={`rounded-full px-4 py-2 text-xs transition-colors ${
                              siteView === item.key ? 'bg-zinc-900 text-white' : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                            }`}
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>

                      {siteView === 'analytics' && (
                        <div className="rounded-2xl border border-zinc-200 bg-white p-5 space-y-5">
                        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                          <div>
                            <h3 className="text-sm font-medium text-zinc-900">Analitica de acceso del sitio</h3>
                            <p className="mt-1 text-xs text-zinc-500">
                              Metricas reales de acceso, IP, permanencia, eventos y cruce con leads que dejaron telefono, correo o WhatsApp en el chat.
                            </p>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <button type="button" onClick={() => setActiveTab('analytics')} className="rounded-full border border-zinc-200 px-3 py-1 text-[11px] text-zinc-600 hover:bg-zinc-50">
                              Ver Resumen
                            </button>
                            <button type="button" onClick={() => setActiveTab('crm')} className="rounded-full border border-zinc-200 px-3 py-1 text-[11px] text-zinc-600 hover:bg-zinc-50">
                              Ir al CRM
                            </button>
                          </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                          <div className="rounded-xl bg-zinc-50 p-4">
                            <p className="text-xs text-zinc-500">Sesiones reales</p>
                            <p className="mt-2 text-2xl font-light text-zinc-900">{siteAnalytics?.overview.totalSessions || 0}</p>
                          </div>
                          <div className="rounded-xl bg-zinc-50 p-4">
                            <p className="text-xs text-zinc-500">Visitantes identificados</p>
                            <p className="mt-2 text-2xl font-light text-zinc-900">{siteAnalytics?.overview.identifiedSessions || 0}</p>
                            <p className="mt-1 text-[11px] text-zinc-500">Vinculados al chat/leads</p>
                          </div>
                          <div className="rounded-xl bg-zinc-50 p-4">
                            <p className="text-xs text-zinc-500">Permanencia media</p>
                            <p className="mt-2 text-2xl font-light text-zinc-900">{formatDurationShort(siteAnalytics?.overview.averageDurationSeconds || 0)}</p>
                          </div>
                          <div className="rounded-xl bg-zinc-50 p-4">
                            <p className="text-xs text-zinc-500">Eventos registrados</p>
                            <p className="mt-2 text-2xl font-light text-zinc-900">{siteAnalytics?.overview.eventsTracked || 0}</p>
                          </div>
                        </div>

                        <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
                          <div className="rounded-xl border border-zinc-200 p-4">
                            <div className="flex items-center justify-between gap-3">
                              <div>
                                <p className="text-sm font-medium text-zinc-900">Mapa aproximado de visitantes</p>
                                <p className="mt-1 text-xs text-zinc-500">Basado en pais/ciudad reportado por el proxy o headers. Es una aproximacion comercial, no GPS exacto.</p>
                              </div>
                              <Globe className="h-4 w-4 text-zinc-400" />
                            </div>
                            <div className="mt-4 overflow-hidden rounded-2xl border border-zinc-200 bg-[radial-gradient(circle_at_center,_rgba(59,130,246,0.08),_transparent_55%),linear-gradient(180deg,#f8fafc_0%,#eef2f7_100%)]">
                              <div className="relative aspect-[16/8]">
                                <div className="absolute inset-0 opacity-70">
                                  <div className="absolute inset-x-0 top-1/2 border-t border-dashed border-zinc-300" />
                                  <div className="absolute inset-y-0 left-1/4 border-l border-dashed border-zinc-300" />
                                  <div className="absolute inset-y-0 left-1/2 border-l border-dashed border-zinc-300" />
                                  <div className="absolute inset-y-0 left-3/4 border-l border-dashed border-zinc-300" />
                                </div>
                                {trafficMapPoints.map((point) => (
                                  <div
                                    key={`map-${point.label}`}
                                    className="absolute -translate-x-1/2 -translate-y-1/2"
                                    style={{ left: `${point.x}%`, top: `${point.y}%` }}
                                  >
                                    <div className="relative">
                                      <div className="absolute left-1/2 top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full bg-sky-400/20 blur-md" />
                                      <div className="relative flex h-4 w-4 items-center justify-center rounded-full border-2 border-white bg-sky-500 shadow">
                                        <span className="h-1.5 w-1.5 rounded-full bg-white" />
                                      </div>
                                    </div>
                                  </div>
                                ))}
                                {trafficMapPoints.length === 0 ? (
                                  <div className="absolute inset-0 flex items-center justify-center text-sm text-zinc-400">
                                    Aun no hay ubicaciones suficientes para dibujar el mapa.
                                  </div>
                                ) : null}
                              </div>
                            </div>
                            <div className="mt-4 grid gap-3 md:grid-cols-2">
                              <div className="rounded-xl bg-zinc-50 p-3">
                                <p className="text-[11px] uppercase tracking-[0.18em] text-zinc-500">Top paises</p>
                                <div className="mt-3 space-y-2 text-sm text-zinc-700">
                                  {(siteAnalytics?.topCountries || []).slice(0, 6).map((item) => (
                                    <div key={`site-country-${item.label}`} className="flex items-center justify-between gap-3 rounded-lg bg-white px-3 py-2">
                                      <span className="truncate">{item.label}</span>
                                      <span className="text-xs text-zinc-500">{item.value}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                              <div className="rounded-xl bg-zinc-50 p-3">
                                <p className="text-[11px] uppercase tracking-[0.18em] text-zinc-500">Top ciudades</p>
                                <div className="mt-3 space-y-2 text-sm text-zinc-700">
                                  {(siteAnalytics?.topCities || []).slice(0, 6).map((item) => (
                                    <div key={`site-city-${item.label}`} className="flex items-center justify-between gap-3 rounded-lg bg-white px-3 py-2">
                                      <span className="truncate">{item.label}</span>
                                      <span className="text-xs text-zinc-500">{item.value}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="rounded-xl border border-zinc-200 p-4">
                            <div className="flex items-center justify-between gap-3">
                              <div>
                                <p className="text-sm font-medium text-zinc-900">Visitantes y leads vinculados</p>
                                <p className="mt-1 text-xs text-zinc-500">Cruce por sessionId del chat para identificar telefono, correo y servicio solicitado.</p>
                              </div>
                              <span className="rounded-full bg-zinc-100 px-2 py-1 text-[11px] text-zinc-600">
                                {(siteAnalytics?.recentVisitors || []).length} registros
                              </span>
                            </div>
                            <div className="mt-4 space-y-3">
                              {(siteAnalytics?.recentVisitors || []).slice(0, 10).map((visitor) => (
                                <div key={`site-visitor-${visitor.id}`} className="rounded-xl border border-zinc-200 bg-zinc-50/60 p-3">
                                  <div className="flex items-center justify-between gap-3">
                                    <div>
                                      <p className="text-sm font-medium text-zinc-900">{visitor.ipAddress}</p>
                                      <p className="mt-1 text-[11px] text-zinc-500">{visitor.location} • {visitor.entryDevice}</p>
                                    </div>
                                    <span className="rounded-full bg-white px-2 py-1 text-[11px] text-zinc-600">{formatDurationShort(visitor.durationSeconds)}</span>
                                  </div>
                                  <div className="mt-3 space-y-1 text-xs text-zinc-600">
                                    <p>{visitor.landingPath} → {visitor.currentPath}</p>
                                    <p>{visitor.referrer} • {visitor.pageViews} vistas</p>
                                    {visitor.campaign ? <p>Campaña: {visitor.campaign}</p> : null}
                                  </div>
                                  {visitor.leadName || visitor.leadPhone || visitor.leadEmail ? (
                                    <div className="mt-3 rounded-lg border border-sky-200 bg-sky-50 p-3 text-xs text-sky-950">
                                      <div className="flex flex-wrap items-center gap-2">
                                        <span className="font-medium">{visitor.leadName || 'Lead vinculado'}</span>
                                        {visitor.leadStatus ? <span className="rounded-full bg-white px-2 py-0.5 text-[10px] text-sky-700">{visitor.leadStatus}</span> : null}
                                      </div>
                                      <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
                                        {visitor.leadPhone ? <span>{visitor.leadPhone}</span> : null}
                                        {visitor.leadEmail ? <span>{visitor.leadEmail}</span> : null}
                                        {visitor.serviceType ? <span>{visitor.serviceType}</span> : null}
                                        {visitor.projectType ? <span>{visitor.projectType}</span> : null}
                                      </div>
                                      <div className="mt-3 flex flex-wrap gap-2">
                                        {getWhatsappHref(visitor.leadPhone) ? <a href={getWhatsappHref(visitor.leadPhone)} target="_blank" rel="noreferrer" className="rounded-full border border-sky-200 bg-white px-2.5 py-1 text-[11px] text-sky-900 hover:bg-sky-100">WhatsApp</a> : null}
                                        {getMailHref(visitor.leadEmail) ? <a href={getMailHref(visitor.leadEmail)} className="rounded-full border border-sky-200 bg-white px-2.5 py-1 text-[11px] text-sky-900 hover:bg-sky-100">Correo</a> : null}
                                        <button type="button" onClick={() => setActiveTab('crm')} className="rounded-full border border-sky-200 bg-white px-2.5 py-1 text-[11px] text-sky-900 hover:bg-sky-100">
                                          Abrir CRM
                                        </button>
                                      </div>
                                    </div>
                                  ) : null}
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
                          <div className="rounded-xl border border-zinc-200 p-4">
                            <p className="text-sm font-medium text-zinc-900">Registro de eventos</p>
                            <p className="mt-1 text-xs text-zinc-500">Page views, permanencia, aperturas de chat y envíos del formulario.</p>
                            <div className="mt-4 space-y-2">
                              {(siteAnalytics?.recentEvents || []).slice(0, 12).map((event) => (
                                <div key={`site-event-${event.id}`} className="rounded-lg bg-zinc-50 px-3 py-2 text-xs text-zinc-600">
                                  <div className="flex items-center justify-between gap-3">
                                    <span className="font-medium text-zinc-800">{event.eventType}</span>
                                    <span>{new Date(event.createdAt).toLocaleString()}</span>
                                  </div>
                                  <div className="mt-1 space-y-0.5">
                                    <p>{event.path}</p>
                                    <p>{event.ipAddress} • {event.referrer}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          {managementReport ? (
                            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
                              <div className="flex items-center justify-between gap-3">
                                <h4 className="text-sm font-medium text-zinc-900">Informe gerencial IA</h4>
                                <span className="text-[11px] text-zinc-500">{[managementReportMeta?.provider, managementReportMeta?.model].filter(Boolean).join(' • ')}</span>
                              </div>
                              <div className="mt-3 whitespace-pre-wrap text-sm leading-7 text-zinc-700">{managementReport}</div>
                            </div>
                          ) : (
                            <div className="rounded-xl border border-dashed border-zinc-300 bg-zinc-50/70 px-4 py-5 text-sm text-zinc-500">
                              Genera un informe IA para resumir tráfico, leads y contenido desde esta misma pantalla.
                            </div>
                          )}
                        </div>
                        </div>
                      )}

                      {siteView === 'general' && (
                        <div className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="text-xs font-medium text-zinc-700 mb-1 block">Nombre comercial</label>
                          <Input value={siteForm.companyName} onChange={e => setSiteForm({ ...siteForm, companyName: e.target.value })} className="text-sm" />
                        </div>
                        <div>
                          <label className="text-xs font-medium text-zinc-700 mb-1 block">Razon social</label>
                          <Input value={siteForm.legalName} onChange={e => setSiteForm({ ...siteForm, legalName: e.target.value })} className="text-sm" />
                        </div>
                      </div>

                      <div>
                        <label className="text-xs font-medium text-zinc-700 mb-1 block">Eslogan</label>
                        <Input value={siteForm.tagline} onChange={e => setSiteForm({ ...siteForm, tagline: e.target.value })} className="text-sm" />
                      </div>
                        </div>
                      )}

                      {siteView === 'seo' && (
                        <div className="rounded-xl border border-zinc-200 p-4 space-y-4">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <h3 className="text-sm font-medium text-zinc-900">SEO y redes sociales</h3>
                            <p className="text-xs text-zinc-500 mt-1">Estos campos controlan Google, Facebook, WhatsApp, LinkedIn y otros robots.</p>
                          </div>
                          <Button type="button" variant="outline" onClick={() => void handleGenerateSiteSeo()} disabled={siteSeoLoading} className="text-xs sm:text-sm">
                            {siteSeoLoading ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Bot className="w-4 h-4 mr-1" />}
                            {siteSeoLoading ? 'Generando...' : 'Generar SEO con IA'}
                          </Button>
                        </div>

                        <div>
                          <label className="text-xs font-medium text-zinc-700 mb-1 block">URL del sitio</label>
                          <Input value={siteForm.siteUrl} onChange={e => setSiteForm({ ...siteForm, siteUrl: e.target.value })} placeholder="https://tudominio.com" className="text-sm" />
                        </div>

                        <div>
                          <label className="text-xs font-medium text-zinc-700 mb-1 block">Titulo SEO</label>
                          <Input value={siteForm.seoTitle} onChange={e => setSiteForm({ ...siteForm, seoTitle: e.target.value })} placeholder="SSA Ingenieria | Construccion, supervision y software para el sector" className="text-sm" />
                        </div>

                        <div>
                          <label className="text-xs font-medium text-zinc-700 mb-1 block">Descripcion SEO</label>
                          <Textarea value={siteForm.seoDescription} onChange={e => setSiteForm({ ...siteForm, seoDescription: e.target.value })} rows={3} className="text-sm" />
                        </div>

                        <div>
                          <label className="text-xs font-medium text-zinc-700 mb-1 block">Palabras clave SEO</label>
                          <Input value={siteForm.seoKeywords} onChange={e => setSiteForm({ ...siteForm, seoKeywords: e.target.value })} placeholder="ingenieria, construccion, supervision, arquitectura, software, ERP" className="text-sm" />
                        </div>
                        </div>
                      )}

                      {siteView === 'general' && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="rounded-xl border border-zinc-200 p-4 space-y-3">
                            <div className="flex items-center justify-between gap-3">
                              <label className="text-xs font-medium text-zinc-700 mb-1 block">Logo cabecera</label>
                              <label className="inline-flex items-center gap-2 text-xs text-zinc-600 cursor-pointer">
                                {uploadingField === 'logoUrl' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                                Subir imagen
                                <input type="file" accept="image/*" className="hidden" onChange={e => void handleSiteAssetUpload(e.target.files, 'logoUrl')} />
                              </label>
                            </div>
                            <Input value={siteForm.logoUrl} onChange={e => setSiteForm({ ...siteForm, logoUrl: e.target.value })} placeholder="/api/media/logo.png o https://..." className="text-sm" />
                          </div>
                          <div className="rounded-xl border border-zinc-200 p-4 space-y-3">
                            <div className="flex items-center justify-between gap-3">
                              <label className="text-xs font-medium text-zinc-700 mb-1 block">Favicon / icono</label>
                              <label className="inline-flex items-center gap-2 text-xs text-zinc-600 cursor-pointer">
                                {uploadingField === 'faviconUrl' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                                Subir icono
                                <input type="file" accept="image/*" className="hidden" onChange={e => void handleSiteAssetUpload(e.target.files, 'faviconUrl')} />
                              </label>
                            </div>
                            <Input value={siteForm.faviconUrl} onChange={e => setSiteForm({ ...siteForm, faviconUrl: e.target.value })} placeholder="/api/media/favicon.png o https://..." className="text-sm" />
                          </div>
                        </div>
                      )}

                      {siteView === 'seo' && (
                        <div className="space-y-4">
                          <div className="rounded-xl border border-zinc-200 p-4 space-y-4">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                              <div>
                                <label className="text-xs font-medium text-zinc-700 mb-1 block">Imagen para compartir enlaces</label>
                                <p className="text-xs text-zinc-500">Se usa al compartir el link en Google, WhatsApp, Facebook, LinkedIn y otras plataformas.</p>
                              </div>
                              <div className="flex flex-wrap items-center gap-2">
                                <Button
                                  type="button"
                                  variant="outline"
                                  className="h-8 px-3 text-xs"
                                  onClick={() => {
                                    if (!heroSharePreviewImage) {
                                      toast.error('Carga primero una imagen de portada para usarla como SEO')
                                      return
                                    }

                                    setSiteForm((current) => ({ ...current, socialShareImageUrl: heroSharePreviewImage }))
                                    toast.success('La imagen SEO ahora usa la portada')
                                  }}
                                  disabled={!heroSharePreviewImage}
                                >
                                  Usar portada
                                </Button>
                                <Button
                                  type="button"
                                  variant="outline"
                                  className="h-8 px-3 text-xs"
                                  onClick={() => void handlePrepareSiteSocialImage()}
                                  disabled={siteSocialImageAssistLoading || !(siteForm.socialShareImageUrl.trim() || heroSharePreviewImage)}
                                >
                                  {siteSocialImageAssistLoading ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Sparkles className="mr-1 h-4 w-4" />}
                                  {siteSocialImageAssistLoading ? 'Optimizando...' : 'Optimizar con IA'}
                                </Button>
                                <label className="inline-flex items-center gap-2 text-xs text-zinc-600 cursor-pointer">
                                  {uploadingField === 'socialShareImageUrl' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                                  Subir imagen
                                  <input type="file" accept="image/*" className="hidden" onChange={e => void handleSiteAssetUpload(e.target.files, 'socialShareImageUrl')} />
                                </label>
                              </div>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {(['editorial', 'enhanced', 'original', 'monochrome'] as const).map((option) => (
                                <button
                                  key={`seo-share-${option}`}
                                  type="button"
                                  onClick={() => setSiteSocialImageTreatment(option)}
                                  className={`rounded-full border px-3 py-1.5 text-xs transition-colors ${
                                    siteSocialImageTreatment === option
                                      ? 'border-zinc-900 bg-zinc-900 text-white'
                                      : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
                                  }`}
                                >
                                  {option === 'enhanced' ? 'Mejorada' : option === 'editorial' ? 'Editorial' : option === 'monochrome' ? 'Monocromo' : 'Original'}
                                </button>
                              ))}
                            </div>
                            <Input value={siteForm.socialShareImageUrl} onChange={e => setSiteForm({ ...siteForm, socialShareImageUrl: e.target.value })} placeholder="/api/media/seo-share.jpg o https://..." className="text-sm" />
                            <p className="text-xs text-zinc-500">Recomendado para SEO social: 1200 x 630 px, foco centrado y sin texto pegado a los bordes. Si lo dejas vacio, la web toma la primera imagen valida de la portada.</p>

                            {siteSocialImageVariants ? (
                              <div className="space-y-3 rounded-xl border border-zinc-200 bg-zinc-50/70 p-3">
                                <MediaPreviewGrid
                                  items={[
                                    { url: siteSocialImageVariants.desktop.url, label: `SEO share ${siteSocialImageVariants.desktop.width}x${siteSocialImageVariants.desktop.height}` },
                                    { url: siteSocialImageVariants.mobile.url, label: `Mobile safe crop ${siteSocialImageVariants.mobile.width}x${siteSocialImageVariants.mobile.height}` },
                                  ]}
                                />
                                <div className="flex flex-wrap gap-2">
                                  <Button
                                    type="button"
                                    variant="outline"
                                    className="text-xs"
                                    onClick={() => {
                                      setSiteForm((current) => ({ ...current, socialShareImageUrl: siteSocialImageVariants.desktop.url }))
                                      toast.success('La imagen SEO optimizada ya esta seleccionada')
                                    }}
                                  >
                                    Aplicar imagen SEO
                                  </Button>
                                  <Button
                                    type="button"
                                    variant="outline"
                                    className="text-xs"
                                    onClick={() => {
                                      setSiteForm((current) => ({
                                        ...current,
                                        socialShareImageUrl: siteSocialImageVariants.desktop.url,
                                        heroImages: mergeUniqueUrls(current.heroImages, [siteSocialImageVariants.desktop.url]),
                                      }))
                                      toast.success('La variante SEO tambien se agrego a la portada')
                                    }}
                                  >
                                    Aplicar y guardar en portada
                                  </Button>
                                </div>
                              </div>
                            ) : null}
                          </div>

                          <div className="rounded-xl border border-zinc-200 p-4 space-y-4">
                            <div>
                              <h3 className="text-sm font-medium text-zinc-900">Vista previa SEO</h3>
                              <p className="mt-1 text-xs text-zinc-500">La metadata SEO es una sola para desktop y mobile. Lo que cambia entre dispositivos es el ancho visible y el recorte aparente de la imagen, por eso conviene mantener el foco centrado.</p>
                            </div>

                            <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(320px,420px)]">
                              <div className="space-y-3">
                                <div className="rounded-xl border border-zinc-200 bg-white p-4">
                                  <p className="text-[11px] uppercase tracking-[0.2em] text-zinc-500">Google desktop</p>
                                  <div className="mt-3 space-y-1">
                                    <p className="truncate text-sm text-emerald-700">{seoPreviewHost}</p>
                                    <p className="line-clamp-2 text-xl leading-6 text-blue-700">{seoPreviewTitle}</p>
                                    <p className="line-clamp-3 text-sm leading-6 text-zinc-600">{seoPreviewDescription}</p>
                                  </div>
                                </div>
                                <div className="max-w-[390px] rounded-xl border border-zinc-200 bg-white p-4">
                                  <p className="text-[11px] uppercase tracking-[0.2em] text-zinc-500">Google mobile</p>
                                  <div className="mt-3 space-y-1">
                                    <p className="truncate text-[11px] text-emerald-700">{seoPreviewHost}</p>
                                    <p className="line-clamp-2 text-base leading-5 text-blue-700">{seoPreviewTitle}</p>
                                    <p className="line-clamp-4 text-xs leading-5 text-zinc-600">{seoPreviewDescription}</p>
                                  </div>
                                </div>
                              </div>

                              <div className="space-y-3">
                                <div className="rounded-xl border border-zinc-200 bg-white p-3">
                                  <p className="text-[11px] uppercase tracking-[0.2em] text-zinc-500">Tarjeta social</p>
                                  <div className="mt-3 overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50">
                                    <div className="relative aspect-[1.91/1] bg-zinc-100">
                                      {seoPreviewImage ? (
                                        <img src={seoPreviewImage} alt="" className="absolute inset-0 h-full w-full object-cover" />
                                      ) : (
                                        <div className="absolute inset-0 flex items-center justify-center text-xs text-zinc-400">Sin imagen</div>
                                      )}
                                    </div>
                                    <div className="space-y-1 px-3 py-3">
                                      <p className="truncate text-[11px] uppercase tracking-[0.16em] text-zinc-500">{seoPreviewHost}</p>
                                      <p className="line-clamp-2 text-sm font-medium leading-5 text-zinc-900">{seoPreviewTitle}</p>
                                      <p className="line-clamp-2 text-xs leading-5 text-zinc-600">{seoPreviewDescription}</p>
                                    </div>
                                  </div>
                                </div>
                                <div className="rounded-xl border border-dashed border-zinc-200 bg-zinc-50/60 p-3 text-xs leading-6 text-zinc-600">
                                  La misma metadata sirve para toda la pagina. Para mobile no se crea otro SEO distinto; se optimiza la misma URL con titulo, descripcion e imagen que funcionen bien en pantallas angostas.
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {siteView === 'hero' && (
                        <div className="space-y-4">
                        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                        <div className="rounded-xl border border-zinc-200 p-4 space-y-3">
                          <div className="flex items-center justify-between gap-3">
                            <label className="text-xs font-medium text-zinc-700 mb-1 block">Imagenes hero desktop</label>
                            <div className="flex flex-wrap items-center gap-2">
                              <Button
                                type="button"
                                variant="outline"
                                className="h-8 px-3 text-xs"
                                onClick={() => void handleSiteHeroRemoteImport('heroImages')}
                                disabled={uploadingField === 'import-heroImages' || !parseUrlList(siteForm.heroImages).some(isRemoteHttpUrl)}
                              >
                                {uploadingField === 'import-heroImages' ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Link2 className="mr-1 h-4 w-4" />}
                                Guardar URLs local
                              </Button>
                              <label className="inline-flex items-center gap-2 text-xs text-zinc-600 cursor-pointer">
                                {uploadingField === 'heroImages' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                                Subir medios
                                <input type="file" accept="image/*,video/*" multiple className="hidden" onChange={e => void handleSiteHeroUpload(e.target.files, 'heroImages')} />
                              </label>
                            </div>
                          </div>
                          <MediaPreviewGrid
                            items={parseUrlList(siteForm.heroImages).map((url) => ({ url }))}
                            emptyLabel="Aun no hay medios desktop cargados."
                            badgeLabel={(item) =>
                              item.url === heroPreviewImage
                                ? item.url === siteForm.socialShareImageUrl
                                  ? 'Portada SEO'
                                  : 'Portada'
                                : item.url === siteForm.socialShareImageUrl
                                  ? 'SEO'
                                  : null
                            }
                            renderActions={(item) => (
                              <>
                                <Button
                                  type="button"
                                  variant="outline"
                                  className="h-8 px-2 text-[11px]"
                                  onClick={() =>
                                    setSiteForm((current) => ({
                                      ...current,
                                      heroImages: moveUrlToFront(current.heroImages, item.url),
                                      socialShareImageUrl: isVideoUrl(item.url) ? current.socialShareImageUrl : item.url,
                                    }))
                                  }
                                >
                                  <ArrowUp className="mr-1 h-3.5 w-3.5" />
                                  Portada
                                </Button>
                                {!isPreviewVideo(item) ? (
                                  <Button
                                    type="button"
                                    variant="outline"
                                    className="h-8 px-2 text-[11px]"
                                    onClick={() => setSiteForm((current) => ({ ...current, socialShareImageUrl: item.url }))}
                                  >
                                    <Globe className="mr-1 h-3.5 w-3.5" />
                                    SEO
                                  </Button>
                                ) : null}
                              </>
                            )}
                            onRemove={(item) => setSiteForm((current) => ({ ...current, heroImages: removeUrlFromList(current.heroImages, item.url) }))}
                          />
                          <p className="text-xs text-zinc-500">La portada publica es la primera imagen del listado. Al marcar una imagen como portada, tambien se sincroniza la imagen social/SEO si no es video.</p>
                          <Textarea
                            value={siteForm.heroImages}
                            onChange={e => setSiteForm({ ...siteForm, heroImages: e.target.value })}
                            rows={5}
                            placeholder="Una URL por linea. Acepta imagenes o videos. Si esta vacio, se usan las imagenes principales de proyectos publicados."
                            className="text-sm"
                          />
                          <p className="text-xs text-zinc-500">Puedes dejar la URL externa tal cual o usar <span className="font-medium">Guardar URLs local</span> para descargar el archivo al servidor antes de publicarlo.</p>
                        </div>

                        <div className="rounded-xl border border-zinc-200 p-4 space-y-3">
                          <div className="flex items-center justify-between gap-3">
                            <label className="text-xs font-medium text-zinc-700 mb-1 block">Imagenes hero mobile</label>
                            <div className="flex flex-wrap items-center gap-2">
                              <Button
                                type="button"
                                variant="outline"
                                className="h-8 px-3 text-xs"
                                onClick={() => void handleSiteHeroRemoteImport('heroImagesMobile')}
                                disabled={uploadingField === 'import-heroImagesMobile' || !parseUrlList(siteForm.heroImagesMobile).some(isRemoteHttpUrl)}
                              >
                                {uploadingField === 'import-heroImagesMobile' ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Link2 className="mr-1 h-4 w-4" />}
                                Guardar URLs local
                              </Button>
                              <label className="inline-flex items-center gap-2 text-xs text-zinc-600 cursor-pointer">
                                {uploadingField === 'heroImagesMobile' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                                Subir medios
                                <input type="file" accept="image/*,video/*" multiple className="hidden" onChange={e => void handleSiteHeroUpload(e.target.files, 'heroImagesMobile')} />
                              </label>
                            </div>
                          </div>
                          <MediaPreviewGrid
                            items={parseUrlList(siteForm.heroImagesMobile).map((url) => ({ url }))}
                            emptyLabel="Si no cargas medios mobile, la web reutiliza los desktop."
                            badgeLabel={(item) =>
                              item.url === heroPreviewMobileImage
                                ? item.url === siteForm.socialShareImageUrl
                                  ? 'Portada SEO'
                                  : 'Portada'
                                : item.url === siteForm.socialShareImageUrl
                                  ? 'SEO'
                                  : null
                            }
                            renderActions={(item) => (
                              <>
                                <Button
                                  type="button"
                                  variant="outline"
                                  className="h-8 px-2 text-[11px]"
                                  onClick={() =>
                                    setSiteForm((current) => ({
                                      ...current,
                                      heroImagesMobile: moveUrlToFront(current.heroImagesMobile, item.url),
                                      socialShareImageUrl: isVideoUrl(item.url) ? current.socialShareImageUrl : item.url,
                                    }))
                                  }
                                >
                                  <ArrowUp className="mr-1 h-3.5 w-3.5" />
                                  Portada
                                </Button>
                                {!isPreviewVideo(item) ? (
                                  <Button
                                    type="button"
                                    variant="outline"
                                    className="h-8 px-2 text-[11px]"
                                    onClick={() => setSiteForm((current) => ({ ...current, socialShareImageUrl: item.url }))}
                                  >
                                    <Globe className="mr-1 h-3.5 w-3.5" />
                                    SEO
                                  </Button>
                                ) : null}
                              </>
                            )}
                            onRemove={(item) =>
                              setSiteForm((current) => ({ ...current, heroImagesMobile: removeUrlFromList(current.heroImagesMobile, item.url) }))
                            }
                          />
                          <p className="text-xs text-zinc-500">La portada mobile toma la primera imagen de esta lista. Si no defines una lista mobile, la web reutiliza automaticamente la portada desktop.</p>
                          <Textarea
                            value={siteForm.heroImagesMobile}
                            onChange={e => setSiteForm({ ...siteForm, heroImagesMobile: e.target.value })}
                            rows={5}
                            placeholder="Opcional. Acepta imagenes o videos. Si esta vacio, mobile reutiliza los medios desktop."
                            className="text-sm"
                          />
                          <p className="text-xs text-zinc-500">Para mobile puedes usar el mismo origen externo o guardar una copia local optimizada.</p>
                        </div>
                        </div>

                        <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-4 space-y-4">
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                              <h3 className="text-sm font-medium text-sky-950">Preparar portada con IA</h3>
                              <p className="mt-1 text-xs text-sky-800">
                                Toma la primera imagen desktop del hero, la mejora para una portada profesional y genera salida desktop/mobile.
                              </p>
                            </div>
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => void handlePrepareHeroImage()}
                              disabled={heroImageAssistLoading || !heroPreviewImage || isVideoUrl(heroPreviewImage)}
                              className="border-sky-200 bg-white text-sky-900 hover:bg-sky-100"
                            >
                              {heroImageAssistLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                              {heroImageAssistLoading ? 'Preparando...' : 'Preparar variantes'}
                            </Button>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {(['enhanced', 'editorial', 'monochrome', 'original'] as const).map((option) => (
                              <button
                                key={option}
                                type="button"
                                onClick={() => setHeroImageTreatment(option)}
                                className={`rounded-full border px-3 py-1.5 text-xs transition-colors ${
                                  heroImageTreatment === option
                                    ? 'border-sky-600 bg-sky-600 text-white'
                                    : 'border-sky-200 bg-white text-sky-900 hover:bg-sky-100'
                                }`}
                              >
                                {option === 'enhanced' ? 'Mejorada' : option === 'editorial' ? 'Editorial' : option === 'monochrome' ? 'Monocromo' : 'Original'}
                              </button>
                            ))}
                          </div>
                          {heroImageVariants ? (
                            <div className="space-y-3">
                              <MediaPreviewGrid
                                items={[
                                  { url: heroImageVariants.desktop.url, label: `Hero desktop ${heroImageVariants.desktop.width}x${heroImageVariants.desktop.height}` },
                                  { url: heroImageVariants.mobile.url, label: `Hero mobile ${heroImageVariants.mobile.width}x${heroImageVariants.mobile.height}` },
                                ]}
                              />
                              <div className="flex flex-wrap gap-2">
                                <Button
                                  type="button"
                                  variant="outline"
                                  className="text-xs"
                                  onClick={() =>
                                    setSiteForm((current) => ({
                                      ...current,
                                      heroImages: heroPreviewImage
                                        ? replaceUrlsInValue(current.heroImages, [{ sourceUrl: heroPreviewImage, url: heroImageVariants.desktop.url }]) || heroImageVariants.desktop.url
                                        : mergeUniqueUrls(current.heroImages, [heroImageVariants.desktop.url]),
                                      heroImagesMobile: current.heroImagesMobile
                                        ? replaceUrlsInValue(current.heroImagesMobile, [{ sourceUrl: heroPreviewMobileImage || heroPreviewImage, url: heroImageVariants.mobile.url }]) || heroImageVariants.mobile.url
                                        : heroImageVariants.mobile.url,
                                    }))
                                  }
                                >
                                  Aplicar a portada
                                </Button>
                                <Button
                                  type="button"
                                  variant="outline"
                                  className="text-xs"
                                  onClick={() =>
                                    setSiteForm((current) => ({
                                      ...current,
                                      heroImages: heroPreviewImage
                                        ? replaceUrlsInValue(current.heroImages, [{ sourceUrl: heroPreviewImage, url: heroImageVariants.desktop.url }]) || heroImageVariants.desktop.url
                                        : mergeUniqueUrls(current.heroImages, [heroImageVariants.desktop.url]),
                                    }))
                                  }
                                >
                                  Solo desktop
                                </Button>
                                <Button
                                  type="button"
                                  variant="outline"
                                  className="text-xs"
                                  onClick={() =>
                                    setSiteForm((current) => ({
                                      ...current,
                                      heroImagesMobile: current.heroImagesMobile
                                        ? replaceUrlsInValue(current.heroImagesMobile, [{ sourceUrl: heroPreviewMobileImage || heroPreviewImage, url: heroImageVariants.mobile.url }]) || heroImageVariants.mobile.url
                                        : heroImageVariants.mobile.url,
                                    }))
                                  }
                                >
                                  Solo mobile
                                </Button>
                              </div>
                            </div>
                          ) : null}
                        </div>

                        <div className="rounded-xl border border-zinc-200 p-4 space-y-4">
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                          <div>
                            <h3 className="text-sm font-medium text-zinc-900">Portada desde proyectos</h3>
                            <p className="mt-1 text-xs text-zinc-500">
                              Gestiona la portada aqui, sin mezclarla con el editor del proyecto. Solo aparecen proyectos marcados para portada.
                            </p>
                          </div>
                          <span className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-[11px] text-zinc-600">
                            {eligibleHomepageProjects.length} proyectos disponibles
                          </span>
                        </div>
                        <div className="grid gap-3">
                          {eligibleHomepageProjects.length > 0 ? (
                            eligibleHomepageProjects.map((project) => (
                              <div key={`hero-project-${project.id}`} className="rounded-xl border border-zinc-200 bg-zinc-50 p-3">
                                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                                  <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <p className="text-sm font-medium text-zinc-900">{project.title}</p>
                                      {project.featured ? <span className="rounded bg-violet-100 px-2 py-0.5 text-[11px] text-violet-700">Destacado</span> : null}
                                    </div>
                                    <p className="mt-1 text-xs text-zinc-500">{[project.category, project.location, project.year ? String(project.year) : ''].filter(Boolean).join(' • ')}</p>
                                  </div>
                                  <div className="flex flex-wrap gap-2">
                                    <Button
                                      type="button"
                                      variant="outline"
                                      className="text-xs"
                                      disabled={!project.mainImage}
                                      onClick={() => handleAddProjectToHero(project, 'desktop')}
                                    >
                                      Desktop a portada
                                    </Button>
                                    <Button
                                      type="button"
                                      variant="outline"
                                      className="text-xs"
                                      disabled={!project.mainImageMobile && !project.mainImage}
                                      onClick={() => handleAddProjectToHero(project, 'mobile')}
                                    >
                                      Mobile a portada
                                    </Button>
                                  </div>
                                </div>
                              </div>
                            ))
                          ) : (
                            <div className="rounded-xl border border-dashed border-zinc-200 px-4 py-5 text-xs text-zinc-500">
                              Marca proyectos con “Mostrar imagen en la portada principal” para poder reutilizar sus medios aqui.
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="rounded-xl border border-zinc-200 p-4 space-y-3">
                        <label className="text-xs font-medium text-zinc-700 mb-1 block">Categorias de proyectos</label>
                        <Textarea
                          value={siteForm.projectCategories}
                          onChange={e => setSiteForm({ ...siteForm, projectCategories: e.target.value })}
                          rows={4}
                          placeholder={'Una categoria por linea.\nConstruccion\nDiseno\nSupervision'}
                          className="text-sm"
                        />
                        <p className="text-xs text-zinc-500">Estas categorias aparecen en la pagina de proyectos y en el formulario de nuevo proyecto.</p>
                      </div>

                      <div className="rounded-xl border border-zinc-200 p-4 space-y-4">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <h3 className="text-sm font-medium text-zinc-900">Vista previa del hero</h3>
                            <p className="text-xs text-zinc-500 mt-1">La home publica queda con carrusel, mensaje tipeado, boton de compartir y menu.</p>
                          </div>
                          {!heroPreviewImage && !heroPreviewMobileImage ? <span className="text-xs text-zinc-500">Sube una imagen para ver la previsualizacion</span> : null}
                        </div>

                        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <span className="text-xs uppercase tracking-[0.22em] text-zinc-500">Desktop</span>
                            <div className="rounded-[28px] border border-zinc-200 bg-zinc-100 p-3">
                              <div className="relative aspect-[16/9] overflow-hidden rounded-[22px] bg-zinc-100">
                                {heroPreviewImage ? (
                                  <>
                                    {isVideoUrl(heroPreviewImage) ? (
                                      <video
                                        src={heroPreviewImage}
                                        autoPlay
                                        muted
                                        loop
                                        playsInline
                                        className={`absolute inset-0 h-full w-full ${heroPreviewStyles.fit === 'contain' ? 'object-contain' : 'object-cover'}`}
                                        style={{
                                          opacity: heroPreviewStyles.opacity,
                                          filter: heroPreviewStyles.filter,
                                        }}
                                      />
                                    ) : (
                                      <img
                                        src={heroPreviewImage}
                                        alt=""
                                        className={`absolute inset-0 h-full w-full ${heroPreviewStyles.fit === 'contain' ? 'object-contain' : 'object-cover'}`}
                                        style={{
                                          opacity: heroPreviewStyles.opacity,
                                          filter: heroPreviewStyles.filter,
                                        }}
                                      />
                                    )}
                                    <div
                                      className="absolute inset-0"
                                      style={{ backgroundColor: `rgba(255,255,255,${heroPreviewStyles.overlayOpacity})` }}
                                    />
                                     <div className="absolute right-4 top-4 flex items-center gap-2">
                                       <div className="inline-flex h-8 w-8 items-center justify-center text-white/78">
                                         <Share2 className="h-4 w-4" />
                                      </div>
                                      <div className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-black/16 px-3 py-2 text-[10px] uppercase tracking-[0.25em] text-white backdrop-blur-md">
                                         <span>Menu</span>
                                       </div>
                                     </div>
                                     <div className="absolute bottom-4 left-4 max-w-[70%] space-y-2">
                                       {siteForm.heroShowCompanyName ? (
                                         <p className={`font-mono text-[10px] uppercase tracking-[0.18em] ${heroPreviewStyles.textTone === 'light' ? 'text-white/74' : 'text-zinc-900/68'}`}>
                                           {siteForm.companyName || 'SSA Ingenieria'}
                                         </p>
                                       ) : null}
                                       <div className="inline-flex max-w-full items-end gap-2">
                                         <span className={`font-mono text-[10px] uppercase tracking-[0.14em] ${heroPreviewStyles.textTone === 'light' ? 'text-lime-200/70' : 'text-emerald-950/60'}`}>
                                           ssa@obra:~$
                                         </span>
                                         <span className={`whitespace-pre-wrap break-words font-mono text-sm uppercase leading-tight ${heroPreviewStyles.textTone === 'light' ? 'text-lime-100' : 'text-emerald-950'}`}>
                                           {heroPreviewMessage}
                                         </span>
                                         <span className={`inline-block h-4 w-[2px] rounded-full ${heroPreviewStyles.textTone === 'light' ? 'bg-lime-200/85' : 'bg-emerald-950/80'}`} />
                                       </div>
                                     </div>
                                   </>
                                 ) : (
                                  <div className="absolute inset-0 flex items-center justify-center text-sm text-zinc-400">Sin imagen</div>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <span className="text-xs uppercase tracking-[0.22em] text-zinc-500">Mobile</span>
                            <div className="max-w-[280px] rounded-[28px] border border-zinc-200 bg-zinc-100 p-3">
                              <div className="relative aspect-[9/16] overflow-hidden rounded-[22px] bg-zinc-100">
                                {heroPreviewMobileImage ? (
                                  <>
                                    {isVideoUrl(heroPreviewMobileImage) ? (
                                      <video
                                        src={heroPreviewMobileImage}
                                        autoPlay
                                        muted
                                        loop
                                        playsInline
                                        className={`absolute inset-0 h-full w-full ${heroPreviewStyles.fit === 'contain' ? 'object-contain' : 'object-cover'}`}
                                        style={{
                                          opacity: heroPreviewStyles.opacity,
                                          filter: heroPreviewStyles.filter,
                                        }}
                                      />
                                    ) : (
                                      <img
                                        src={heroPreviewMobileImage}
                                        alt=""
                                        className={`absolute inset-0 h-full w-full ${heroPreviewStyles.fit === 'contain' ? 'object-contain' : 'object-cover'}`}
                                        style={{
                                          opacity: heroPreviewStyles.opacity,
                                          filter: heroPreviewStyles.filter,
                                        }}
                                      />
                                    )}
                                    <div
                                      className="absolute inset-0"
                                      style={{ backgroundColor: `rgba(255,255,255,${heroPreviewStyles.overlayOpacity})` }}
                                    />
                                     <div className="absolute right-4 top-4 flex items-center gap-2">
                                       <div className="inline-flex h-8 w-8 items-center justify-center text-white/78">
                                         <Share2 className="h-4 w-4" />
                                      </div>
                                      <div className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-black/16 px-3 py-2 text-[10px] uppercase tracking-[0.25em] text-white backdrop-blur-md">
                                         <span>Menu</span>
                                       </div>
                                     </div>
                                     <div className="absolute bottom-4 left-4 max-w-[78%] space-y-2">
                                       {siteForm.heroShowCompanyName ? (
                                         <p className={`font-mono text-[10px] uppercase tracking-[0.18em] ${heroPreviewStyles.textTone === 'light' ? 'text-white/74' : 'text-zinc-900/68'}`}>
                                           {siteForm.companyName || 'SSA Ingenieria'}
                                         </p>
                                       ) : null}
                                       <div className="inline-flex max-w-full items-end gap-2">
                                         <span className={`font-mono text-[10px] uppercase tracking-[0.14em] ${heroPreviewStyles.textTone === 'light' ? 'text-lime-200/70' : 'text-emerald-950/60'}`}>
                                           ssa@obra:~$
                                         </span>
                                         <span className={`whitespace-pre-wrap break-words font-mono text-xs uppercase leading-tight ${heroPreviewStyles.textTone === 'light' ? 'text-lime-100' : 'text-emerald-950'}`}>
                                           {heroPreviewMessage}
                                         </span>
                                         <span className={`inline-block h-4 w-[2px] rounded-full ${heroPreviewStyles.textTone === 'light' ? 'bg-lime-200/85' : 'bg-emerald-950/80'}`} />
                                       </div>
                                     </div>
                                   </>
                                 ) : (
                                  <div className="absolute inset-0 flex items-center justify-center text-sm text-zinc-400">Sin imagen</div>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div className="rounded-xl border border-zinc-200 p-4 space-y-3">
                            <label className="text-xs font-medium text-zinc-700 block">Tiempo por imagen</label>
                            <Input
                              type="number"
                              min="2500"
                              max="20000"
                              step="100"
                              value={siteForm.heroRotationMs}
                              onChange={e => setSiteForm({ ...siteForm, heroRotationMs: e.target.value })}
                              className="text-sm"
                            />
                            <p className="text-xs text-zinc-500">Controla cuantos milisegundos permanece cada imagen del hero. Ejemplo: 8600 = 8.6 segundos.</p>
                          </div>

                          <div className="rounded-xl border border-zinc-200 p-4 space-y-3">
                            <label className="text-xs font-medium text-zinc-700 block">Mensajes tipeados</label>
                            <Textarea
                              value={siteForm.heroMessages}
                              onChange={e => setSiteForm({ ...siteForm, heroMessages: e.target.value })}
                              rows={4}
                              placeholder={'Una frase por linea.\nSSA Ingenieria\nSoluciones integrales\nConstruccion, supervision y diseno'}
                              className="text-sm"
                            />
                            <p className="text-xs text-zinc-500">La portada elige una frase aleatoria para cada cambio de imagen y la muestra con efecto de tipeo.</p>
                          </div>
                        </div>
                      </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="rounded-xl border border-zinc-200 p-4 space-y-3">
                          <div className="flex items-center justify-between gap-3">
                            <label className="text-xs font-medium text-zinc-700 block">Opacidad del hero</label>
                            <span className="text-xs text-zinc-500">{siteForm.heroImageOpacity || '34'}%</span>
                          </div>
                          <input
                            type="range"
                            min="5"
                            max="70"
                            step="1"
                            value={siteForm.heroImageOpacity || '34'}
                            onChange={e => setSiteForm({ ...siteForm, heroImageOpacity: e.target.value })}
                            className="w-full accent-zinc-900"
                          />
                          <Input
                            type="number"
                            min="5"
                            max="70"
                            value={siteForm.heroImageOpacity}
                            onChange={e => setSiteForm({ ...siteForm, heroImageOpacity: e.target.value })}
                            className="text-sm"
                          />
                          <p className="text-xs text-zinc-500">Cuanta presencia tiene la imagen principal del carrusel.</p>
                        </div>

                        <div className="rounded-xl border border-zinc-200 p-4 space-y-3">
                          <div className="flex items-center justify-between gap-3">
                            <label className="text-xs font-medium text-zinc-700 block">Saturacion del hero</label>
                            <span className="text-xs text-zinc-500">{siteForm.heroImageSaturation || '90'}%</span>
                          </div>
                          <input
                            type="range"
                            min="0"
                            max="160"
                            step="5"
                            value={siteForm.heroImageSaturation || '90'}
                            onChange={e => setSiteForm({ ...siteForm, heroImageSaturation: e.target.value })}
                            className="w-full accent-zinc-900"
                          />
                          <Input
                            type="number"
                            min="0"
                            max="160"
                            step="5"
                            value={siteForm.heroImageSaturation}
                            onChange={e => setSiteForm({ ...siteForm, heroImageSaturation: e.target.value })}
                            className="text-sm"
                          />
                          <p className="text-xs text-zinc-500">0 deja el hero en blanco y negro. Valores altos recuperan mas color.</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="rounded-xl border border-zinc-200 p-4 space-y-3">
                          <label className="text-xs font-medium text-zinc-700 block">Modo de imagen</label>
                          <select
                            value={siteForm.heroImageTreatment}
                            onChange={e => setSiteForm({ ...siteForm, heroImageTreatment: e.target.value as SiteFormState['heroImageTreatment'] })}
                            className="w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900"
                          >
                            <option value="editorial">Editorial suave</option>
                            <option value="original">Original sin filtros</option>
                            <option value="enhanced">Mejorada</option>
                            <option value="monochrome">Blanco y negro</option>
                          </select>
                          <p className="text-xs text-zinc-500">Original deja la imagen casi intacta. Mejorada aumenta brillo y contraste.</p>
                        </div>

                        <div className="rounded-xl border border-zinc-200 p-4 space-y-3">
                          <label className="text-xs font-medium text-zinc-700 block">Encuadre de imagen</label>
                          <select
                            value={siteForm.heroImageFit}
                            onChange={e => setSiteForm({ ...siteForm, heroImageFit: e.target.value as SiteFormState['heroImageFit'] })}
                            className="w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900"
                          >
                            <option value="cover">Llenar pantalla</option>
                            <option value="contain">Mostrar imagen entera</option>
                          </select>
                          <p className="text-xs text-zinc-500">Usa “Mostrar imagen entera” para respetar el encuadre completo.</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="rounded-xl border border-zinc-200 p-4 space-y-3">
                          <div className="flex items-center justify-between gap-3">
                            <label className="text-xs font-medium text-zinc-700 block">Brillo del hero</label>
                            <span className="text-xs text-zinc-500">{siteForm.heroImageBrightness || '100'}%</span>
                          </div>
                          <input
                            type="range"
                            min="70"
                            max="150"
                            step="5"
                            value={siteForm.heroImageBrightness || '100'}
                            onChange={e => setSiteForm({ ...siteForm, heroImageBrightness: e.target.value })}
                            className="w-full accent-zinc-900"
                          />
                          <Input
                            type="number"
                            min="70"
                            max="150"
                            step="5"
                            value={siteForm.heroImageBrightness}
                            onChange={e => setSiteForm({ ...siteForm, heroImageBrightness: e.target.value })}
                            className="text-sm"
                          />
                        </div>

                        <div className="rounded-xl border border-zinc-200 p-4 space-y-3">
                          <div className="flex items-center justify-between gap-3">
                            <label className="text-xs font-medium text-zinc-700 block">Contraste del hero</label>
                            <span className="text-xs text-zinc-500">{siteForm.heroImageContrast || '105'}%</span>
                          </div>
                          <input
                            type="range"
                            min="80"
                            max="160"
                            step="5"
                            value={siteForm.heroImageContrast || '105'}
                            onChange={e => setSiteForm({ ...siteForm, heroImageContrast: e.target.value })}
                            className="w-full accent-zinc-900"
                          />
                          <Input
                            type="number"
                            min="80"
                            max="160"
                            step="5"
                            value={siteForm.heroImageContrast}
                            onChange={e => setSiteForm({ ...siteForm, heroImageContrast: e.target.value })}
                            className="text-sm"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="rounded-xl border border-zinc-200 p-4 space-y-3">
                          <label className="text-xs font-medium text-zinc-700 block">Texto del hero</label>
                          <select
                            value={siteForm.heroTextTone}
                            onChange={e => setSiteForm({ ...siteForm, heroTextTone: e.target.value as SiteFormState['heroTextTone'] })}
                            className="w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900"
                          >
                            <option value="dark">Oscuro</option>
                            <option value="light">Claro</option>
                          </select>
                          <label className="inline-flex items-center gap-2 text-sm text-zinc-700">
                            <input
                              type="checkbox"
                              checked={siteForm.heroShowCompanyName}
                              onChange={e => setSiteForm({ ...siteForm, heroShowCompanyName: e.target.checked })}
                              className="h-4 w-4 rounded border-zinc-300"
                            />
                            Mostrar nombre de empresa en el hero
                          </label>
                        </div>

                        <div className="rounded-xl border border-zinc-200 p-4 space-y-3">
                          <p className="text-xs text-zinc-700 font-medium">Comportamiento recomendado</p>
                          <p className="text-xs text-zinc-500">Para tu estilo actual usa: texto oscuro, modo mejorada u original y “mostrar imagen entera” si quieres respetar el encuadre.</p>
                        </div>
                      </div>
                        </div>
                      )}

                      {siteView === 'contact' && (
                        <div className="space-y-4">

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="text-xs font-medium text-zinc-700 mb-1 block">Correo</label>
                          <Input value={siteForm.email} onChange={e => setSiteForm({ ...siteForm, email: e.target.value })} className="text-sm" />
                        </div>
                        <div>
                          <label className="text-xs font-medium text-zinc-700 mb-1 block">Telefono</label>
                          <Input value={siteForm.phone} onChange={e => setSiteForm({ ...siteForm, phone: e.target.value })} className="text-sm" />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="text-xs font-medium text-zinc-700 mb-1 block">WhatsApp</label>
                          <Input value={siteForm.whatsapp} onChange={e => setSiteForm({ ...siteForm, whatsapp: e.target.value })} className="text-sm" />
                        </div>
                        <div>
                          <label className="text-xs font-medium text-zinc-700 mb-1 block">Pie de pagina</label>
                          <Input value={siteForm.footerText} onChange={e => setSiteForm({ ...siteForm, footerText: e.target.value })} className="text-sm" />
                        </div>
                      </div>

                      <div>
                        <label className="text-xs font-medium text-zinc-700 mb-1 block">Direccion</label>
                        <Input value={siteForm.addressLine} onChange={e => setSiteForm({ ...siteForm, addressLine: e.target.value })} className="text-sm" />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="text-xs font-medium text-zinc-700 mb-1 block">Ciudad</label>
                          <Input value={siteForm.city} onChange={e => setSiteForm({ ...siteForm, city: e.target.value })} className="text-sm" />
                        </div>
                        <div>
                          <label className="text-xs font-medium text-zinc-700 mb-1 block">Pais</label>
                          <Input value={siteForm.country} onChange={e => setSiteForm({ ...siteForm, country: e.target.value })} className="text-sm" />
                        </div>
                      </div>

                      <div className="rounded-xl border border-zinc-200 p-4 space-y-4">
                        <h3 className="text-sm font-medium text-zinc-900">Redes sociales</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="text-xs font-medium text-zinc-700 mb-1 block">Instagram</label>
                            <Input value={siteForm.instagramUrl} onChange={e => setSiteForm({ ...siteForm, instagramUrl: e.target.value })} placeholder="https://instagram.com/..." className="text-sm" />
                          </div>
                          <div>
                            <label className="text-xs font-medium text-zinc-700 mb-1 block">Facebook</label>
                            <Input value={siteForm.facebookUrl} onChange={e => setSiteForm({ ...siteForm, facebookUrl: e.target.value })} placeholder="https://facebook.com/..." className="text-sm" />
                          </div>
                          <div>
                            <label className="text-xs font-medium text-zinc-700 mb-1 block">LinkedIn</label>
                            <Input value={siteForm.linkedinUrl} onChange={e => setSiteForm({ ...siteForm, linkedinUrl: e.target.value })} placeholder="https://linkedin.com/..." className="text-sm" />
                          </div>
                          <div>
                            <label className="text-xs font-medium text-zinc-700 mb-1 block">YouTube</label>
                            <Input value={siteForm.youtubeUrl} onChange={e => setSiteForm({ ...siteForm, youtubeUrl: e.target.value })} placeholder="https://youtube.com/..." className="text-sm" />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="text-xs font-medium text-zinc-700 mb-1 block">TikTok</label>
                            <Input value={siteForm.tiktokUrl} onChange={e => setSiteForm({ ...siteForm, tiktokUrl: e.target.value })} placeholder="https://tiktok.com/..." className="text-sm" />
                          </div>
                        </div>
                      </div>
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === 'crm' && (
                    <div className="space-y-6">
                      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
                        <div>
                          <h2 className="text-2xl font-light text-zinc-900">CRM y contactos</h2>
                          <p className="mt-2 text-sm text-zinc-500">Gestiona leads del chat, formularios de contacto y seguimiento comercial desde una sola bandeja.</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <div className="rounded-full border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-600">
                            {analyticsSummary.totalLeads} leads
                          </div>
                          <div className="rounded-full border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-600">
                            {analyticsSummary.totalContacts} contactos
                          </div>
                          <select
                            value={crmSort}
                            onChange={(e) => setCrmSort(e.target.value as typeof crmSort)}
                            className="h-10 rounded-full border border-zinc-200 bg-white px-4 text-xs text-zinc-700"
                          >
                            <option value="follow-up">Ordenar por seguimiento</option>
                            <option value="recent">Ordenar por recientes</option>
                            <option value="priority">Ordenar por prioridad</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        <button type="button" onClick={() => setLeadFilter('all')} className="rounded-2xl border border-zinc-200 bg-white p-5 text-left transition-colors hover:border-zinc-400 hover:bg-zinc-50">
                          <p className="text-[11px] uppercase tracking-[0.18em] text-zinc-500">Abiertos</p>
                          <p className="mt-3 text-3xl font-light text-zinc-900">{analyticsSummary.openLeads}</p>
                          <p className="mt-2 text-xs text-zinc-500">Leads activos en gestión comercial</p>
                        </button>
                        <button type="button" onClick={() => setLeadFilter('attention')} className="rounded-2xl border border-zinc-200 bg-white p-5 text-left transition-colors hover:border-zinc-400 hover:bg-zinc-50">
                          <p className="text-[11px] uppercase tracking-[0.18em] text-zinc-500">Por atender</p>
                          <p className="mt-3 text-3xl font-light text-zinc-900">{leadSummary.dueToday}</p>
                          <p className="mt-2 text-xs text-zinc-500">Seguimientos vencidos o para hoy</p>
                        </button>
                        <button type="button" onClick={() => setLeadFilter('attention')} className="rounded-2xl border border-zinc-200 bg-white p-5 text-left transition-colors hover:border-zinc-400 hover:bg-zinc-50">
                          <p className="text-[11px] uppercase tracking-[0.18em] text-zinc-500">Requieren humano</p>
                          <p className="mt-3 text-3xl font-light text-zinc-900">{leadSummary.needsHuman}</p>
                          <p className="mt-2 text-xs text-zinc-500">Conversaciones listas para derivación</p>
                        </button>
                        <button type="button" onClick={() => { setTelegramView('logs'); setActiveTab('telegram') }} className="rounded-2xl border border-zinc-200 bg-white p-5 text-left transition-colors hover:border-zinc-400 hover:bg-zinc-50">
                          <p className="text-[11px] uppercase tracking-[0.18em] text-zinc-500">Sesiones chat</p>
                          <p className="mt-3 text-3xl font-light text-zinc-900">{chatConversations.length}</p>
                          <p className="mt-2 text-xs text-zinc-500">Memoria reciente y contexto comercial</p>
                        </button>
                      </div>

                      <div className="rounded-2xl border border-zinc-200 bg-white p-4 space-y-4">
                        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                          <div>
                            <h3 className="text-sm font-medium text-zinc-900">Leads del chat</h3>
                            <p className="mt-1 text-xs text-zinc-500">Califica, asigna y prepara el contacto humano con resumen IA y accesos rápidos.</p>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {[
                              { value: 'all', label: 'Todos' },
                              { value: 'attention', label: 'Atencion' },
                              { value: 'new', label: 'Nuevos' },
                              { value: 'contacted', label: 'Contactados' },
                              { value: 'proposal', label: 'Cotizacion' },
                              { value: 'won', label: 'Ganados' },
                              { value: 'lost', label: 'Perdidos' },
                              { value: 'archived', label: 'Archivados' },
                            ].map((item) => (
                              <button
                                key={item.value}
                                type="button"
                                onClick={() => setLeadFilter(item.value as typeof leadFilter)}
                                className={`rounded-full px-3 py-1.5 text-xs transition-colors ${
                                  leadFilter === item.value ? 'bg-zinc-900 text-white' : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                                }`}
                              >
                                {item.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/70 px-4 py-3 text-xs text-zinc-500">
                          Tablero activo: arrastra un lead entre columnas para cambiar su estado sin abrir la ficha completa.
                        </div>

                        <div className="grid gap-3 xl:grid-cols-5">
                          {crmBoardColumns.map((column) => (
                            <div
                              key={column.value}
                              className={`rounded-2xl p-3 transition-colors ${
                                dragLeadColumn === column.value ? 'bg-sky-50 ring-2 ring-sky-300' : 'bg-zinc-50'
                              }`}
                              onDragOver={(event) => {
                                event.preventDefault()
                                if (dragLeadId) {
                                  setDragLeadColumn(column.value)
                                }
                              }}
                              onDragLeave={() => {
                                if (dragLeadColumn === column.value) {
                                  setDragLeadColumn(null)
                                }
                              }}
                              onDrop={(event) => {
                                event.preventDefault()
                                const leadId = dragLeadId || event.dataTransfer.getData('text/plain')
                                const lead = chatLeads.find((item) => item.id === leadId)
                                if (lead) {
                                  void handleMoveLeadToStatus(lead, column.value as ChatLead['leadStatus'])
                                } else {
                                  setDragLeadId(null)
                                  setDragLeadColumn(null)
                                }
                              }}
                            >
                              <div className="mb-3 flex items-center justify-between gap-3">
                                <button type="button" onClick={() => setLeadFilter(column.value as typeof leadFilter)} className="text-left text-sm font-medium text-zinc-900 hover:text-zinc-700">
                                  {column.label}
                                </button>
                                <span className="rounded-full bg-white px-2 py-0.5 text-[11px] text-zinc-500">{column.items.length}</span>
                              </div>
                              <div className="space-y-3">
                                {column.items.slice(0, 4).map((lead) => (
                                  <div
                                    key={`board-${lead.id}`}
                                    draggable
                                    onDragStart={(event) => {
                                      event.dataTransfer.effectAllowed = 'move'
                                      event.dataTransfer.setData('text/plain', lead.id)
                                      setDragLeadId(lead.id)
                                    }}
                                    onDragEnd={() => {
                                      setDragLeadId(null)
                                      setDragLeadColumn(null)
                                    }}
                                    className={`rounded-xl border border-zinc-200 bg-white p-3 ${dragLeadId === lead.id ? 'cursor-grabbing opacity-60' : 'cursor-grab'}`}
                                  >
                                    <div className="flex items-start justify-between gap-3">
                                      <div className="min-w-0">
                                        <p className="truncate text-sm font-medium text-zinc-900">{lead.name || 'Lead sin nombre'}</p>
                                        <p className="mt-1 line-clamp-2 text-xs text-zinc-500">{lead.summary || lead.projectIdea || 'Sin resumen todavía'}</p>
                                      </div>
                                      <span className={`rounded-full px-2 py-0.5 text-[10px] ${lead.priority === 'urgent' ? 'bg-red-100 text-red-700' : lead.priority === 'high' ? 'bg-amber-100 text-amber-700' : 'bg-zinc-100 text-zinc-600'}`}>
                                        {lead.priority}
                                      </span>
                                    </div>
                                    <div className="mt-3 space-y-1 text-[11px] text-zinc-500">
                                      <p>{lead.ownerName || 'Sin responsable'}</p>
                                      <p>{lead.nextAction || 'Sin próxima acción'}</p>
                                      <p>{lead.nextFollowUpAt ? new Date(lead.nextFollowUpAt).toLocaleString() : 'Sin seguimiento'}</p>
                                    </div>
                                    <div className="mt-3 flex flex-wrap gap-2">
                                      {getWhatsappHref(lead.phone) ? <a href={getWhatsappHref(lead.phone)} target="_blank" rel="noreferrer" className="rounded-full border border-zinc-200 px-2.5 py-1 text-[11px] text-zinc-700 hover:bg-zinc-50">WhatsApp</a> : null}
                                      <button type="button" onClick={() => void handleGenerateCrmSummary('lead', lead.id)} className="rounded-full border border-zinc-200 px-2.5 py-1 text-[11px] text-zinc-700 hover:bg-zinc-50">
                                        IA
                                      </button>
                                      <button type="button" onClick={() => void handleAutoAssignLead(lead, true)} className="rounded-full border border-zinc-200 px-2.5 py-1 text-[11px] text-zinc-700 hover:bg-zinc-50">
                                        Asignar
                                      </button>
                                    </div>
                                  </div>
                                ))}
                                {column.items.length === 0 ? <div className="rounded-xl border border-dashed border-zinc-200 px-3 py-5 text-center text-xs text-zinc-400">Sin casos</div> : null}
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="grid gap-4">
                          {visibleChatLeads.map((lead) => {
                            const statusMeta = leadStatusOptions.find((item) => item.value === lead.leadStatus) || leadStatusOptions[0]
                            const priorityMeta = leadPriorityOptions.find((item) => item.value === lead.priority) || leadPriorityOptions[1]
                            const summaryKey = `lead:${lead.id}`

                            return (
                              <div key={lead.id} className={`rounded-2xl border p-4 ${isLeadFollowUpDue(lead.nextFollowUpAt) ? 'border-amber-300 bg-amber-50/40' : 'border-zinc-200 bg-zinc-50/50'}`}>
                                <div className="flex flex-col gap-4 xl:flex-row xl:justify-between">
                                  <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <h4 className="text-base font-medium text-zinc-900">{lead.name || 'Lead sin nombre'}</h4>
                                      <span className={`rounded-full px-2 py-0.5 text-[11px] ${statusMeta.tone}`}>{statusMeta.label}</span>
                                      <span className={`rounded-full px-2 py-0.5 text-[11px] ${priorityMeta.tone}`}>{priorityMeta.label}</span>
                                      {lead.needsHuman ? <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] text-amber-700">Humano</span> : null}
                                      {lead.contactConsent ? <span className="rounded-full bg-cyan-100 px-2 py-0.5 text-[11px] text-cyan-700">Autorizado</span> : null}
                                    </div>
                                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-500">
                                      <span>{lead.email || 'Sin correo'}</span>
                                      <span>{lead.phone || 'Sin telefono'}</span>
                                      <span>{lead.telegramHandle || 'Sin Telegram'}</span>
                                      <span>{lead.preferredContactChannel ? `Prefiere ${lead.preferredContactChannel}` : 'Canal libre'}</span>
                                    </div>
                                    <div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-4 text-xs text-zinc-600">
                                      <div><span className="font-medium text-zinc-800">Servicio:</span> {lead.serviceType || 'Sin definir'}</div>
                                      <div><span className="font-medium text-zinc-800">Proyecto:</span> {lead.projectType || 'Sin definir'}</div>
                                      <div><span className="font-medium text-zinc-800">Ubicación:</span> {lead.projectLocation || 'Sin definir'}</div>
                                      <div><span className="font-medium text-zinc-800">Sesión:</span> {lead.sessionId}</div>
                                    </div>
                                    <div className="mt-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-700">
                                      {lead.summary || 'Aún no hay resumen del caso. Usa "Resumen IA" para generarlo con Gemini y fallback.'}
                                    </div>
                                  </div>

                                  <div className="flex flex-wrap gap-2 xl:max-w-[360px] xl:justify-end">
                                    {getMailHref(lead.email) ? <a href={getMailHref(lead.email)} className="inline-flex items-center rounded-md border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-700 hover:bg-zinc-50">Correo</a> : null}
                                    {getPhoneHref(lead.phone) ? <a href={getPhoneHref(lead.phone)} className="inline-flex items-center rounded-md border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-700 hover:bg-zinc-50">Llamar</a> : null}
                                    {getWhatsappHref(lead.phone) ? <a href={getWhatsappHref(lead.phone)} target="_blank" rel="noreferrer" className="inline-flex items-center rounded-md border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-700 hover:bg-zinc-50">WhatsApp</a> : null}
                                    {getTelegramHref(lead.telegramHandle) ? <a href={getTelegramHref(lead.telegramHandle)} target="_blank" rel="noreferrer" className="inline-flex items-center rounded-md border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-700 hover:bg-zinc-50">Telegram</a> : null}
                                    <Button type="button" variant="outline" className="text-xs" onClick={() => void handleGenerateCrmSummary('lead', lead.id)} disabled={crmSummaryTarget === summaryKey}>
                                      {crmSummaryTarget === summaryKey ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Bot className="w-4 h-4 mr-1" />}
                                      Resumen IA
                                    </Button>
                                    <Button type="button" variant="outline" className="text-xs" onClick={() => void handleMarkLeadContactedNow(lead)} disabled={leadSavingId === lead.id}>
                                      {leadSavingId === lead.id ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : null}
                                      Marcar contacto
                                    </Button>
                                    <Button type="button" variant="outline" className="text-xs" onClick={() => void handleAutoAssignLead(lead, true)} disabled={leadSavingId === lead.id}>
                                      {leadSavingId === lead.id ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Users className="w-4 h-4 mr-1" />}
                                      Asignar por carga
                                    </Button>
                                    <Button type="button" className="bg-zinc-900 hover:bg-zinc-800 text-xs" onClick={() => void handleSaveLead(lead)} disabled={leadSavingId === lead.id}>
                                      {leadSavingId === lead.id ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Save className="w-4 h-4 mr-1" />}
                                      Guardar
                                    </Button>
                                  </div>
                                </div>

                                <div className="mt-4 grid gap-3 lg:grid-cols-2 xl:grid-cols-4">
                                  <div>
                                    <label className="mb-1 block text-[11px] font-medium uppercase tracking-[0.14em] text-zinc-500">Estado</label>
                                    <select value={lead.leadStatus} onChange={(e) => updateLeadLocally(lead.id, { leadStatus: e.target.value })} className="h-10 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm text-zinc-900">
                                      {leadStatusOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                                    </select>
                                  </div>
                                  <div>
                                    <label className="mb-1 block text-[11px] font-medium uppercase tracking-[0.14em] text-zinc-500">Prioridad</label>
                                    <select value={lead.priority} onChange={(e) => updateLeadLocally(lead.id, { priority: e.target.value })} className="h-10 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm text-zinc-900">
                                      {leadPriorityOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                                    </select>
                                  </div>
                                  <div>
                                    <label className="mb-1 block text-[11px] font-medium uppercase tracking-[0.14em] text-zinc-500">Responsable</label>
                                    <select value={lead.ownerName || ''} onChange={(e) => updateLeadLocally(lead.id, { ownerName: e.target.value || null })} className="h-10 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm text-zinc-900">
                                      <option value="">Sin asignar</option>
                                      {assignableOwners.map((owner) => <option key={owner} value={owner}>{owner}</option>)}
                                    </select>
                                  </div>
                                  <div>
                                    <label className="mb-1 block text-[11px] font-medium uppercase tracking-[0.14em] text-zinc-500">Próximo seguimiento</label>
                                    <Input type="datetime-local" value={formatDateTimeLocalValue(lead.nextFollowUpAt)} onChange={(e) => updateLeadLocally(lead.id, { nextFollowUpAt: e.target.value ? new Date(e.target.value).toISOString() : null })} className="text-sm" />
                                  </div>
                                  <div className="xl:col-span-2">
                                    <label className="mb-1 block text-[11px] font-medium uppercase tracking-[0.14em] text-zinc-500">Próxima acción</label>
                                    <Input value={lead.nextAction || ''} onChange={(e) => updateLeadLocally(lead.id, { nextAction: e.target.value })} placeholder="Ej. llamar, enviar brochure, preparar cotización" className="text-sm" />
                                  </div>
                                  <div className="xl:col-span-2">
                                    <label className="mb-1 block text-[11px] font-medium uppercase tracking-[0.14em] text-zinc-500">Notas internas</label>
                                    <Textarea value={lead.internalNotes || ''} onChange={(e) => updateLeadLocally(lead.id, { internalNotes: e.target.value })} rows={2} className="text-sm" placeholder="Contexto interno, responsable, bloqueos o acuerdos." />
                                  </div>
                                </div>
                              </div>
                            )
                          })}
                          {visibleChatLeads.length === 0 ? <p className="py-8 text-center text-sm text-zinc-500">No hay leads en este filtro.</p> : null}
                        </div>
                      </div>

                      <div className="rounded-2xl border border-zinc-200 bg-white p-4 space-y-4">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <h3 className="text-sm font-medium text-zinc-900">Contactos del formulario</h3>
                            <p className="mt-1 text-xs text-zinc-500">Centralizados con el CRM para responder, priorizar y hacer seguimiento.</p>
                          </div>
                          <span className="rounded-full bg-zinc-100 px-2 py-1 text-xs text-zinc-700">{visibleContacts.length} registros</span>
                        </div>

                        <div className="grid gap-4">
                          {visibleContacts.map((contact) => {
                            const statusMeta = leadStatusOptions.find((item) => item.value === contact.status) || leadStatusOptions[0]
                            const priorityMeta = leadPriorityOptions.find((item) => item.value === contact.priority) || leadPriorityOptions[1]
                            const summaryKey = `contact:${contact.id}`

                            return (
                              <div key={contact.id} className={`rounded-2xl border p-4 ${isLeadFollowUpDue(contact.nextFollowUpAt) ? 'border-amber-300 bg-amber-50/40' : 'border-zinc-200 bg-zinc-50/50'}`}>
                                <div className="flex flex-col gap-4 xl:flex-row xl:justify-between">
                                  <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <h4 className="text-base font-medium text-zinc-900">{contact.name}</h4>
                                      <span className={`rounded-full px-2 py-0.5 text-[11px] ${statusMeta.tone}`}>{statusMeta.label}</span>
                                      <span className={`rounded-full px-2 py-0.5 text-[11px] ${priorityMeta.tone}`}>{priorityMeta.label}</span>
                                      {!contact.isRead ? <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[11px] text-sky-700">Nuevo</span> : null}
                                    </div>
                                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-500">
                                      <span>{contact.email}</span>
                                      <span>{contact.phone || 'Sin telefono'}</span>
                                      <span>{contact.subject || 'Sin asunto'}</span>
                                    </div>
                                    <p className="mt-3 whitespace-pre-wrap rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-700">{contact.message}</p>
                                    <div className="mt-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-700">
                                      {contact.aiSummary || 'Usa "Resumen IA" para convertir este contacto en un caso comercial más claro antes de responder.'}
                                    </div>
                                  </div>

                                  <div className="flex flex-wrap gap-2 xl:max-w-[360px] xl:justify-end">
                                    <a href={getMailHref(contact.email)} className="inline-flex items-center rounded-md border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-700 hover:bg-zinc-50">Correo</a>
                                    {getPhoneHref(contact.phone) ? <a href={getPhoneHref(contact.phone)} className="inline-flex items-center rounded-md border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-700 hover:bg-zinc-50">Llamar</a> : null}
                                    {getWhatsappHref(contact.phone) ? <a href={getWhatsappHref(contact.phone)} target="_blank" rel="noreferrer" className="inline-flex items-center rounded-md border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-700 hover:bg-zinc-50">WhatsApp</a> : null}
                                    <Button type="button" variant="outline" className="text-xs" onClick={() => void handleGenerateCrmSummary('contact', contact.id)} disabled={crmSummaryTarget === summaryKey}>
                                      {crmSummaryTarget === summaryKey ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Bot className="w-4 h-4 mr-1" />}
                                      Resumen IA
                                    </Button>
                                    <Button type="button" variant="outline" className="text-xs" onClick={() => void handleAutoAssignContact(contact, true)} disabled={contactSavingId === contact.id}>
                                      {contactSavingId === contact.id ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Users className="w-4 h-4 mr-1" />}
                                      Asignar por carga
                                    </Button>
                                    <Button type="button" className="bg-zinc-900 hover:bg-zinc-800 text-xs" onClick={() => void handleSaveContact(contact)} disabled={contactSavingId === contact.id}>
                                      {contactSavingId === contact.id ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Save className="w-4 h-4 mr-1" />}
                                      Guardar
                                    </Button>
                                  </div>
                                </div>

                                <div className="mt-4 grid gap-3 lg:grid-cols-2 xl:grid-cols-4">
                                  <div>
                                    <label className="mb-1 block text-[11px] font-medium uppercase tracking-[0.14em] text-zinc-500">Estado</label>
                                    <select value={contact.status} onChange={(e) => updateContactLocally(contact.id, { status: e.target.value })} className="h-10 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm text-zinc-900">
                                      {leadStatusOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                                    </select>
                                  </div>
                                  <div>
                                    <label className="mb-1 block text-[11px] font-medium uppercase tracking-[0.14em] text-zinc-500">Prioridad</label>
                                    <select value={contact.priority} onChange={(e) => updateContactLocally(contact.id, { priority: e.target.value })} className="h-10 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm text-zinc-900">
                                      {leadPriorityOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                                    </select>
                                  </div>
                                  <div>
                                    <label className="mb-1 block text-[11px] font-medium uppercase tracking-[0.14em] text-zinc-500">Responsable</label>
                                    <select value={contact.ownerName || ''} onChange={(e) => updateContactLocally(contact.id, { ownerName: e.target.value || null })} className="h-10 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm text-zinc-900">
                                      <option value="">Sin asignar</option>
                                      {assignableOwners.map((owner) => <option key={owner} value={owner}>{owner}</option>)}
                                    </select>
                                  </div>
                                  <div>
                                    <label className="mb-1 block text-[11px] font-medium uppercase tracking-[0.14em] text-zinc-500">Próximo seguimiento</label>
                                    <Input type="datetime-local" value={formatDateTimeLocalValue(contact.nextFollowUpAt)} onChange={(e) => updateContactLocally(contact.id, { nextFollowUpAt: e.target.value ? new Date(e.target.value).toISOString() : null })} className="text-sm" />
                                  </div>
                                  <div className="xl:col-span-2">
                                    <label className="mb-1 block text-[11px] font-medium uppercase tracking-[0.14em] text-zinc-500">Próxima acción</label>
                                    <Input value={contact.nextAction || ''} onChange={(e) => updateContactLocally(contact.id, { nextAction: e.target.value })} placeholder="Ej. responder correo, llamar, enviar brochure" className="text-sm" />
                                  </div>
                                  <div className="xl:col-span-2">
                                    <label className="mb-1 block text-[11px] font-medium uppercase tracking-[0.14em] text-zinc-500">Notas internas</label>
                                    <Textarea value={contact.internalNotes || ''} onChange={(e) => updateContactLocally(contact.id, { internalNotes: e.target.value })} rows={2} className="text-sm" placeholder="Notas internas, acuerdos o contexto comercial." />
                                  </div>
                                </div>
                              </div>
                            )
                          })}
                          {visibleContacts.length === 0 ? <p className="py-8 text-center text-sm text-zinc-500">Todavía no hay contactos del formulario.</p> : null}
                        </div>
                      </div>

                      <div className="rounded-2xl border border-zinc-200 bg-white p-4 space-y-4">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <h3 className="text-sm font-medium text-zinc-900">Conversaciones del chat</h3>
                            <p className="mt-1 text-xs text-zinc-500">Historial resumido para entender el tono, la necesidad y la urgencia antes de escribir.</p>
                          </div>
                          <span className="rounded-full bg-zinc-100 px-2 py-1 text-xs text-zinc-700">{chatConversations.length} sesiones</span>
                        </div>
                        <div className="grid gap-3 lg:grid-cols-2">
                          {chatConversations.map((conversation) => (
                            <div key={conversation.sessionId} className="rounded-xl border border-zinc-200 p-4">
                              <div className="flex flex-wrap items-center gap-2">
                                <h4 className="text-sm font-medium text-zinc-900">{conversation.name || 'Visitante'}</h4>
                                {conversation.unreadCount > 0 ? <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] text-amber-700">{conversation.unreadCount} sin leer</span> : null}
                              </div>
                              <p className="mt-1 text-xs text-zinc-500">{conversation.email || 'Sin correo registrado'}</p>
                              <div className="mt-3 space-y-2">
                                {conversation.messages.slice(-4).map((message) => (
                                  <div key={message.id} className={`rounded-xl px-3 py-2 text-sm ${message.isFromAdmin ? 'bg-zinc-100 text-zinc-900' : 'border border-zinc-200 bg-white text-zinc-700'}`}>
                                    <div className="mb-1 text-[11px] text-zinc-400">
                                      {message.name}{message.isFromAI ? ' • IA' : ''} • {new Date(message.createdAt).toLocaleString()}
                                    </div>
                                    <p className="whitespace-pre-wrap">{message.message}</p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))}
                          {chatConversations.length === 0 ? <p className="py-6 text-center text-sm text-zinc-500">Todavía no hay conversaciones registradas.</p> : null}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Contacts */}
                  {activeTab === 'contacts' && (
                    <div className="space-y-4">
                      <h2 className="text-base font-light">{t.admin.contacts} ({contacts.length})</h2>
                      <div className="grid gap-3">
                        {contacts.map(c => (
                          <div key={c.id} className={`border rounded-lg p-3 sm:p-4 ${c.isRead ? 'border-zinc-200' : 'border-zinc-300 bg-zinc-50'}`}>
                            <div className="flex justify-between items-start mb-1">
                              <div>
                                <h3 className="font-medium text-sm">{c.name}</h3>
                                <p className="text-xs text-zinc-500">{c.email}</p>
                              </div>
                              <span className="text-xs text-zinc-400">{new Date(c.createdAt).toLocaleDateString()}</span>
                            </div>
                            {c.phone && <p className="text-xs text-zinc-500 mb-1">Tel: {c.phone}</p>}
                            <p className="text-xs text-zinc-600">{c.message}</p>
                          </div>
                        ))}
                        {contacts.length === 0 && <p className="text-center text-zinc-500 py-6 text-sm">{t.admin.noContacts}</p>}
                      </div>
                    </div>
                  )}

                  {activeTab === 'leads' && (
                    <div className="space-y-4">
                      <div className="rounded-2xl border border-zinc-200 bg-white p-4 space-y-4">
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                          <div>
                            <h3 className="text-sm font-medium text-zinc-900">Bandeja comercial del chat</h3>
                            <p className="text-xs text-zinc-500 mt-1">Gestiona cotizaciones y seguimientos desde una sola vista: estado, prioridad, proximo contacto y notas internas.</p>
                          </div>
                          <span className="text-xs px-2 py-1 rounded-full bg-zinc-100 text-zinc-700">{visibleChatLeads.length} visibles / {leadSummary.total} totales</span>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
                            <p className="text-[11px] uppercase tracking-[0.18em] text-zinc-500">Nuevos</p>
                            <p className="mt-2 text-2xl font-light text-zinc-900">{leadSummary.new}</p>
                            <p className="mt-1 text-xs text-zinc-500">Sin trabajar o recien capturados</p>
                          </div>
                          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
                            <p className="text-[11px] uppercase tracking-[0.18em] text-zinc-500">Por atender</p>
                            <p className="mt-2 text-2xl font-light text-zinc-900">{leadSummary.dueToday}</p>
                            <p className="mt-1 text-xs text-zinc-500">Seguimientos vencidos o para hoy</p>
                          </div>
                          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
                            <p className="text-[11px] uppercase tracking-[0.18em] text-zinc-500">Cotizacion</p>
                            <p className="mt-2 text-2xl font-light text-zinc-900">{leadSummary.proposal}</p>
                            <p className="mt-1 text-xs text-zinc-500">En propuesta o evaluacion comercial</p>
                          </div>
                          <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
                            <p className="text-[11px] uppercase tracking-[0.18em] text-zinc-500">Humano</p>
                            <p className="mt-2 text-2xl font-light text-zinc-900">{leadSummary.needsHuman}</p>
                            <p className="mt-1 text-xs text-zinc-500">Conversaciones que requieren atencion directa</p>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {[
                            { value: 'all', label: 'Todos' },
                            { value: 'attention', label: 'Atencion' },
                            { value: 'new', label: 'Nuevos' },
                            { value: 'contacted', label: 'Contactados' },
                            { value: 'proposal', label: 'Cotizacion' },
                            { value: 'won', label: 'Ganados' },
                            { value: 'lost', label: 'Perdidos' },
                            { value: 'archived', label: 'Archivados' },
                          ].map((item) => (
                            <button
                              key={item.value}
                              type="button"
                              onClick={() => setLeadFilter(item.value as typeof leadFilter)}
                              className={`rounded-full px-3 py-1.5 text-xs transition-colors ${
                                leadFilter === item.value ? 'bg-zinc-900 text-white' : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                              }`}
                            >
                              {item.label}
                            </button>
                          ))}
                        </div>

                        <div className="grid gap-4">
                          {visibleChatLeads.map((lead) => {
                            const statusMeta = leadStatusOptions.find((item) => item.value === lead.leadStatus) || leadStatusOptions[0]
                            const priorityMeta = leadPriorityOptions.find((item) => item.value === lead.priority) || leadPriorityOptions[1]
                            const followUpDue = isLeadFollowUpDue(lead.nextFollowUpAt)

                            return (
                              <div key={lead.id} className={`rounded-2xl border p-4 ${followUpDue ? 'border-amber-300 bg-amber-50/40' : 'border-zinc-200 bg-white'}`}>
                                <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                                  <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <h4 className="text-base font-medium text-zinc-900">{lead.name || 'Lead sin nombre'}</h4>
                                      <span className={`rounded-full px-2 py-0.5 text-[11px] ${statusMeta.tone}`}>{statusMeta.label}</span>
                                      <span className={`rounded-full px-2 py-0.5 text-[11px] ${priorityMeta.tone}`}>{priorityMeta.label}</span>
                                      {lead.qualified ? <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] text-emerald-700">Calificado</span> : null}
                                      {lead.contactConsent ? <span className="rounded-full bg-cyan-100 px-2 py-0.5 text-[11px] text-cyan-700">Autorizo contacto</span> : null}
                                      {lead.needsHuman ? <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] text-amber-700">Requiere humano</span> : null}
                                      {lead.telegramNotified ? <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[11px] text-sky-700">Telegram enviado</span> : null}
                                    </div>
                                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-500">
                                      {lead.email ? <span>{lead.email}</span> : <span>Sin correo</span>}
                                      {lead.phone ? <span>{lead.phone}</span> : <span>Sin telefono</span>}
                                      {lead.telegramHandle ? <span>{lead.telegramHandle}</span> : <span>Sin Telegram</span>}
                                      {lead.preferredContactChannel ? <span>Prefiere: {lead.preferredContactChannel}</span> : <span>Canal no definido</span>}
                                      <span>{lead.source}</span>
                                      <span>Sesion: {lead.sessionId}</span>
                                    </div>
                                    <div className="mt-3 grid gap-2 sm:grid-cols-2 text-xs text-zinc-600">
                                      <div><span className="font-medium text-zinc-800">Servicio:</span> {lead.serviceType || 'Sin definir'}</div>
                                      <div><span className="font-medium text-zinc-800">Tipo:</span> {lead.projectType || 'Sin definir'}</div>
                                      <div><span className="font-medium text-zinc-800">Ubicacion:</span> {lead.projectLocation || 'Sin definir'}</div>
                                      <div><span className="font-medium text-zinc-800">Ultimo contacto:</span> {lead.lastContactedAt ? new Date(lead.lastContactedAt).toLocaleString() : 'Aun no registrado'}</div>
                                    </div>
                                  </div>

                                  <div className="flex flex-wrap gap-2">
                                    <Button type="button" variant="outline" className="text-xs" onClick={() => void handleMarkLeadContactedNow(lead)} disabled={leadSavingId === lead.id}>
                                      {leadSavingId === lead.id ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : null}
                                      Marcar contacto
                                    </Button>
                                    <Button
                                      type="button"
                                      variant="outline"
                                      className="text-xs"
                                      onClick={() => {
                                        const nextLead = { ...lead, leadStatus: 'proposal', qualified: true }
                                        updateLeadLocally(lead.id, nextLead)
                                        void handleSaveLead(nextLead)
                                      }}
                                      disabled={leadSavingId === lead.id}
                                    >
                                      Pasar a cotizacion
                                    </Button>
                                    <Button type="button" className="bg-zinc-900 hover:bg-zinc-800 text-xs" onClick={() => void handleSaveLead(lead)} disabled={leadSavingId === lead.id}>
                                      {leadSavingId === lead.id ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Save className="w-4 h-4 mr-1" />}
                                      Guardar seguimiento
                                    </Button>
                                  </div>
                                </div>

                                <div className="mt-4 grid gap-3 lg:grid-cols-2 xl:grid-cols-3">
                                  <div>
                                    <label className="mb-1 block text-[11px] font-medium uppercase tracking-[0.14em] text-zinc-500">Correo</label>
                                    <Input value={lead.email || ''} onChange={(e) => updateLeadLocally(lead.id, { email: e.target.value })} placeholder="cliente@correo.com" className="text-sm" />
                                  </div>
                                  <div>
                                    <label className="mb-1 block text-[11px] font-medium uppercase tracking-[0.14em] text-zinc-500">Telefono / WhatsApp</label>
                                    <Input value={lead.phone || ''} onChange={(e) => updateLeadLocally(lead.id, { phone: e.target.value })} placeholder="+591 ..." className="text-sm" />
                                  </div>
                                  <div>
                                    <label className="mb-1 block text-[11px] font-medium uppercase tracking-[0.14em] text-zinc-500">Telegram</label>
                                    <Input value={lead.telegramHandle || ''} onChange={(e) => updateLeadLocally(lead.id, { telegramHandle: e.target.value })} placeholder="@usuario" className="text-sm" />
                                  </div>
                                  <div>
                                    <label className="mb-1 block text-[11px] font-medium uppercase tracking-[0.14em] text-zinc-500">Estado</label>
                                    <select
                                      value={lead.leadStatus}
                                      onChange={(e) => updateLeadLocally(lead.id, { leadStatus: e.target.value })}
                                      className="h-10 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm text-zinc-900"
                                    >
                                      {leadStatusOptions.map((option) => (
                                        <option key={option.value} value={option.value}>{option.label}</option>
                                      ))}
                                    </select>
                                  </div>
                                  <div>
                                    <label className="mb-1 block text-[11px] font-medium uppercase tracking-[0.14em] text-zinc-500">Prioridad</label>
                                    <select
                                      value={lead.priority}
                                      onChange={(e) => updateLeadLocally(lead.id, { priority: e.target.value })}
                                      className="h-10 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm text-zinc-900"
                                    >
                                      {leadPriorityOptions.map((option) => (
                                        <option key={option.value} value={option.value}>{option.label}</option>
                                      ))}
                                    </select>
                                  </div>
                                  <div>
                                    <label className="mb-1 block text-[11px] font-medium uppercase tracking-[0.14em] text-zinc-500">Canal preferido</label>
                                    <select
                                      value={lead.preferredContactChannel || ''}
                                      onChange={(e) => updateLeadLocally(lead.id, { preferredContactChannel: e.target.value || null })}
                                      className="h-10 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm text-zinc-900"
                                    >
                                      <option value="">Sin definir</option>
                                      <option value="whatsapp">WhatsApp</option>
                                      <option value="phone">Telefono</option>
                                      <option value="email">Correo</option>
                                      <option value="telegram">Telegram</option>
                                    </select>
                                  </div>
                                  <div>
                                    <label className="mb-1 block text-[11px] font-medium uppercase tracking-[0.14em] text-zinc-500">Responsable</label>
                                    <Input value={lead.ownerName || ''} onChange={(e) => updateLeadLocally(lead.id, { ownerName: e.target.value })} placeholder="Ej. Ventas / Gerencia" className="text-sm" />
                                  </div>
                                  <div className="xl:col-span-2">
                                    <label className="mb-1 block text-[11px] font-medium uppercase tracking-[0.14em] text-zinc-500">Siguiente accion</label>
                                    <Input value={lead.nextAction || ''} onChange={(e) => updateLeadLocally(lead.id, { nextAction: e.target.value })} placeholder="Ej. Enviar cotizacion, llamar, pedir planos" className="text-sm" />
                                  </div>
                                  <div>
                                    <label className="mb-1 block text-[11px] font-medium uppercase tracking-[0.14em] text-zinc-500">Proximo contacto</label>
                                    <Input type="datetime-local" value={formatDateTimeLocalValue(lead.nextFollowUpAt)} onChange={(e) => updateLeadLocally(lead.id, { nextFollowUpAt: e.target.value ? new Date(e.target.value).toISOString() : null })} className="text-sm" />
                                  </div>
                                  <div className="xl:col-span-3">
                                    <label className="flex items-center gap-2 text-sm text-zinc-700">
                                      <input
                                        type="checkbox"
                                        checked={lead.contactConsent}
                                        onChange={(e) =>
                                          updateLeadLocally(lead.id, {
                                            contactConsent: e.target.checked,
                                            contactConsentAt: e.target.checked ? new Date().toISOString() : null,
                                          })
                                        }
                                      />
                                      El cliente autorizo contacto posterior por el canal indicado
                                    </label>
                                    {lead.contactConsentAt ? <p className="mt-1 text-xs text-zinc-500">Consentimiento registrado: {new Date(lead.contactConsentAt).toLocaleString()}</p> : null}
                                  </div>
                                </div>

                                {(lead.projectIdea || lead.summary || lead.lastVisitorMessage) ? (
                                  <div className="mt-4 grid gap-3 xl:grid-cols-3">
                                    {lead.projectIdea ? (
                                      <div className="rounded-xl bg-zinc-50 p-3 text-xs text-zinc-700 xl:col-span-1">
                                        <p className="font-medium text-zinc-800">Idea del proyecto</p>
                                        <p className="mt-1 whitespace-pre-wrap">{lead.projectIdea}</p>
                                      </div>
                                    ) : null}
                                    {lead.summary ? (
                                      <div className="rounded-xl bg-zinc-50 p-3 text-xs text-zinc-700 xl:col-span-1">
                                        <p className="font-medium text-zinc-800">Resumen IA</p>
                                        <p className="mt-1 whitespace-pre-wrap">{lead.summary}</p>
                                      </div>
                                    ) : null}
                                    {lead.lastVisitorMessage ? (
                                      <div className="rounded-xl bg-zinc-50 p-3 text-xs text-zinc-700 xl:col-span-1">
                                        <p className="font-medium text-zinc-800">Ultimo mensaje</p>
                                        <p className="mt-1 whitespace-pre-wrap">{lead.lastVisitorMessage}</p>
                                      </div>
                                    ) : null}
                                  </div>
                                ) : null}

                                <div className="mt-4">
                                  <label className="mb-1 block text-[11px] font-medium uppercase tracking-[0.14em] text-zinc-500">Notas internas</label>
                                  <Textarea value={lead.internalNotes || ''} onChange={(e) => updateLeadLocally(lead.id, { internalNotes: e.target.value })} rows={3} className="text-sm" placeholder="Anota acuerdos, proxima llamada, documentos pendientes o contexto comercial." />
                                </div>
                              </div>
                            )
                          })}
                          {visibleChatLeads.length === 0 ? <p className="text-center text-zinc-500 py-8 text-sm">No hay leads en este filtro.</p> : null}
                        </div>
                      </div>
                      <div className="rounded-2xl border border-zinc-200 p-4 space-y-4">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <h3 className="text-sm font-medium text-zinc-900">Conversaciones del chat</h3>
                            <p className="text-xs text-zinc-500 mt-1">Historial persistente del chat web con memoria por sesión.</p>
                          </div>
                          <span className="text-xs px-2 py-1 rounded-full bg-zinc-100 text-zinc-700">{chatConversations.length} sesiones</span>
                        </div>
                        <div className="grid gap-3">
                          {chatConversations.map((conversation) => (
                            <div key={conversation.sessionId} className="rounded-xl border border-zinc-200 p-4">
                              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                                <div>
                                  <div className="flex flex-wrap items-center gap-2">
                                    <h4 className="text-sm font-medium text-zinc-900">{conversation.name || 'Visitante'}</h4>
                                    {conversation.unreadCount > 0 ? (
                                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] text-amber-700">{conversation.unreadCount} sin leer</span>
                                    ) : null}
                                  </div>
                                  <p className="mt-1 text-xs text-zinc-500">{conversation.email || 'Sin correo registrado'}</p>
                                  <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-zinc-400">
                                    <span>{conversation.sessionId}</span>
                                    <span>•</span>
                                    <span>Inicio: {new Date(conversation.startedAt).toLocaleString()}</span>
                                    <span>•</span>
                                    <span>Último: {new Date(conversation.lastMessageAt).toLocaleString()}</span>
                                  </div>
                                </div>
                              </div>
                              <div className="mt-4 space-y-2">
                                {conversation.messages.map((message) => (
                                  <div
                                    key={message.id}
                                    className={`rounded-xl px-3 py-2 text-sm ${
                                      message.isFromAdmin ? 'bg-zinc-100 text-zinc-900' : 'bg-white border border-zinc-200 text-zinc-700'
                                    }`}
                                  >
                                    <div className="mb-1 flex flex-wrap items-center gap-2 text-[11px] opacity-70">
                                      <span>{message.name}</span>
                                      {message.isFromAI ? <span>• IA</span> : null}
                                      <span>•</span>
                                      <span>{new Date(message.createdAt).toLocaleString()}</span>
                                    </div>
                                    <p className="whitespace-pre-wrap">{message.message}</p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))}
                          {chatConversations.length === 0 ? (
                            <p className="text-center text-zinc-500 py-6 text-sm">Todavía no hay conversaciones registradas.</p>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* AI Config */}
                  {activeTab === 'ai-config' && (
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <h2 className="text-base font-light">{t.admin.aiTitle}</h2>
                        <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs ${aiForm.enabled ? 'bg-green-100 text-green-700' : 'bg-zinc-100 text-zinc-500'}`}>
                          <Power className="w-3 h-3" />{aiForm.enabled ? t.admin.aiActive : t.admin.aiInactive}
                        </div>
                      </div>

                      {/* Enable Toggle */}
                      <div className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                          <h3 className="font-medium text-sm">{t.admin.enableAI}</h3>
                          <p className="text-xs text-zinc-500">{t.admin.enableAIDesc}</p>
                        </div>
                        <button onClick={() => setAiForm({ ...aiForm, enabled: !aiForm.enabled })} className={`w-11 h-6 rounded-full transition-colors ${aiForm.enabled ? 'bg-green-500' : 'bg-zinc-300'}`}>
                          <div className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${aiForm.enabled ? 'translate-x-5' : 'translate-x-0.5'}`} />
                        </button>
                      </div>

                      {/* Provider Selection */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="text-xs font-medium text-zinc-700 mb-1 block">Proveedor IA</label>
                          <select value={aiForm.provider} onChange={e => handleProviderChange(e.target.value)} className="w-full h-9 px-3 border rounded-md text-sm">
                            {providers.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                          </select>
                        </div>
                        <div>
                          <label className="text-xs font-medium text-zinc-700 mb-1 block">Modelo</label>
                          <select value={aiForm.model} onChange={e => setAiForm({ ...aiForm, model: e.target.value })} className="w-full h-9 px-3 border rounded-md text-sm">
                            <option value="">Default</option>
                            {providers.find(p => p.id === aiForm.provider)?.models.map(m => <option key={m} value={m}>{m}</option>)}
                          </select>
                        </div>
                        <div>
                          <label className="text-xs font-medium text-zinc-700 mb-1 block">API Key</label>
                          <Input type="password" value={aiForm.apiKey} onChange={e => setAiForm({ ...aiForm, apiKey: e.target.value })} className="text-sm" />
                        </div>
                        <div>
                          <label className="text-xs font-medium text-zinc-700 mb-1 block">Base URL opcional</label>
                          <Input value={aiForm.apiBaseUrl} onChange={e => setAiForm({ ...aiForm, apiBaseUrl: e.target.value })} placeholder="https://api.openai.com/v1" className="text-sm" />
                        </div>
                      </div>

                      <div className="rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3 text-xs text-zinc-600">
                        OpenRouter queda preconfigurado con <span className="font-mono">https://openrouter.ai/api/v1</span>. Si eliges ese proveedor, normalmente solo necesitas pegar la API key.
                      </div>

                      <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 space-y-4">
                        <div>
                          <h3 className="text-sm font-medium text-zinc-900">IA operativa para CRM y automatizaciones</h3>
                          <p className="mt-1 text-xs text-zinc-500">Usa Gemini como motor barato para resúmenes, clasificación y ayuda comercial. Si falla o no hay crédito, el sistema cae al proveedor de respaldo sin pedirte duplicar credenciales.</p>
                        </div>
                        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                          <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-4">
                            <div>
                              <p className="text-[11px] uppercase tracking-[0.18em] text-zinc-500">Proveedor principal</p>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <div>
                                <label className="text-xs font-medium text-zinc-700 mb-1 block">Proveedor</label>
                                <select value={aiForm.automationProvider} onChange={e => handleAutomationProviderChange(e.target.value)} className="w-full h-9 px-3 border rounded-md text-sm">
                                  {providers.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                                </select>
                              </div>
                              <div>
                                <label className="text-xs font-medium text-zinc-700 mb-1 block">Modelo</label>
                                <select value={aiForm.automationModel} onChange={e => setAiForm({ ...aiForm, automationModel: e.target.value })} className="w-full h-9 px-3 border rounded-md text-sm">
                                  <option value="">Default</option>
                                  {providers.find(p => p.id === aiForm.automationProvider)?.models.map(m => <option key={m} value={m}>{m}</option>)}
                                </select>
                              </div>
                            </div>
                            <p className="text-xs text-zinc-500">
                              Reutiliza la API principal si eliges el mismo proveedor. Si cambias de proveedor, tomará la variable de entorno correspondiente de Easypanel si existe.
                            </p>
                          </div>
                          <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-4">
                            <div>
                              <p className="text-[11px] uppercase tracking-[0.18em] text-zinc-500">Fallback</p>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <div>
                                <label className="text-xs font-medium text-zinc-700 mb-1 block">Proveedor</label>
                                <select value={aiForm.automationFallbackProvider} onChange={e => handleAutomationFallbackProviderChange(e.target.value)} className="w-full h-9 px-3 border rounded-md text-sm">
                                  {providers.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                                </select>
                              </div>
                              <div>
                                <label className="text-xs font-medium text-zinc-700 mb-1 block">Modelo</label>
                                <select value={aiForm.automationFallbackModel} onChange={e => setAiForm({ ...aiForm, automationFallbackModel: e.target.value })} className="w-full h-9 px-3 border rounded-md text-sm">
                                  <option value="">Default</option>
                                  {providers.find(p => p.id === aiForm.automationFallbackProvider)?.models.map(m => <option key={m} value={m}>{m}</option>)}
                                </select>
                              </div>
                            </div>
                            <p className="text-xs text-zinc-500">
                              Si el fallback es `OpenRouter`, usará tu configuración global o `OPENROUTER_API_KEY` y `OPENROUTER_BASE_URL` si ya las tienes en Easypanel.
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 space-y-4">
                        <div>
                          <h3 className="text-sm font-medium text-zinc-900">IA para imagenes</h3>
                          <p className="mt-1 text-xs text-zinc-500">Configura aqui el proveedor principal para la siguiente capa de mejora generativa. La preparacion desktop/mobile ya funciona desde el formulario de proyectos y paginas.</p>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="text-xs font-medium text-zinc-700 mb-1 block">Proveedor de imagen</label>
                            <select value={aiForm.imageProvider} onChange={e => handleImageProviderChange(e.target.value)} className="w-full h-9 px-3 border rounded-md text-sm">
                              {imageProviders.map((provider) => <option key={provider.id} value={provider.id}>{provider.name}</option>)}
                            </select>
                          </div>
                          <div>
                            <label className="text-xs font-medium text-zinc-700 mb-1 block">Modelo de imagen</label>
                            <select value={aiForm.imageModel} onChange={e => setAiForm({ ...aiForm, imageModel: e.target.value })} className="w-full h-9 px-3 border rounded-md text-sm">
                              <option value="">Default</option>
                              {imageProviders.find((provider) => provider.id === aiForm.imageProvider)?.models.map((model) => <option key={model} value={model}>{model}</option>)}
                            </select>
                          </div>
                          <div>
                            <label className="text-xs font-medium text-zinc-700 mb-1 block">API Key imagen</label>
                            <Input type="password" value={aiForm.imageApiKey} onChange={e => setAiForm({ ...aiForm, imageApiKey: e.target.value })} className="text-sm" />
                          </div>
                          <div>
                            <label className="text-xs font-medium text-zinc-700 mb-1 block">Base URL imagen</label>
                            <Input value={aiForm.imageApiBaseUrl} onChange={e => setAiForm({ ...aiForm, imageApiBaseUrl: e.target.value })} placeholder="https://generativelanguage.googleapis.com/v1beta" className="text-sm" />
                          </div>
                        </div>
                        <div>
                          <label className="text-xs font-medium text-zinc-700 mb-1 block">Instruccion visual base</label>
                          <Textarea value={aiForm.imagePrompt} onChange={e => setAiForm({ ...aiForm, imagePrompt: e.target.value })} rows={3} className="text-sm" />
                        </div>
                      </div>

                      {/* Company Info */}
                      <div>
                        <label className="text-xs font-medium text-zinc-700 mb-1 block">{t.admin.companyName}</label>
                        <Input value={aiForm.companyName} onChange={e => setAiForm({ ...aiForm, companyName: e.target.value })} placeholder="ESTUDIO" className="text-sm" />
                      </div>

                      <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <h3 className="text-sm font-medium text-zinc-900">Prompt comercial asistido</h3>
                            <p className="mt-1 text-xs text-zinc-500">Genera un tono mas comercial con el contexto actual de la empresa, los contactos del sitio y los proyectos publicados.</p>
                          </div>
                          <Button type="button" variant="outline" onClick={() => void handleGenerateSalesPrompt()} disabled={salesPromptLoading} className="text-xs sm:text-sm">
                            {salesPromptLoading ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Bot className="w-4 h-4 mr-1" />}
                            {salesPromptLoading ? 'Generando...' : 'Generar prompt comercial'}
                          </Button>
                        </div>
                      </div>

                      {/* Language Tabs for Prompts */}
                      <div className="border rounded-lg overflow-hidden">
                        <div className="flex border-b bg-zinc-50">
                          {(['es', 'en', 'pt'] as const).map(lang => (
                            <button key={lang} onClick={() => setAiLangTab(lang)} className={`flex items-center gap-1 px-4 py-2 text-xs transition-colors ${aiLangTab === lang ? 'bg-white border-b-2 border-zinc-900' : 'text-zinc-500'}`}>
                              <Globe className="w-3 h-3" />{lang.toUpperCase()}
                            </button>
                          ))}
                        </div>
                        
                        <div className="p-4 space-y-4">
                          {aiLangTab === 'es' && (
                            <>
                              <div>
                                <label className="text-xs font-medium text-zinc-700 mb-1 block">{t.admin.companyInfo}</label>
                                <Textarea value={aiForm.companyInfo} onChange={e => setAiForm({ ...aiForm, companyInfo: e.target.value })} placeholder={t.admin.companyInfoPlaceholder} rows={2} className="text-sm" />
                              </div>
                              <div>
                                <label className="text-xs font-medium text-zinc-700 mb-1 block">{t.admin.systemPrompt}</label>
                                <Textarea value={aiForm.systemPrompt} onChange={e => setAiForm({ ...aiForm, systemPrompt: e.target.value })} rows={6} className="text-sm font-mono" />
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                  <label className="text-xs font-medium text-zinc-700 mb-1 block">{t.admin.welcomeMsg}</label>
                                  <Input value={aiForm.welcomeMessage} onChange={e => setAiForm({ ...aiForm, welcomeMessage: e.target.value })} className="text-sm" />
                                </div>
                                <div>
                                  <label className="text-xs font-medium text-zinc-700 mb-1 block">{t.admin.fallbackMsg}</label>
                                  <Input value={aiForm.fallbackMessage} onChange={e => setAiForm({ ...aiForm, fallbackMessage: e.target.value })} className="text-sm" />
                                </div>
                              </div>
                            </>
                          )}
                          {aiLangTab === 'en' && (
                            <>
                              <div>
                                <label className="text-xs font-medium text-zinc-700 mb-1 block">Company Info (EN)</label>
                                <Textarea value={aiForm.companyInfoEn || ''} onChange={e => setAiForm({ ...aiForm, companyInfoEn: e.target.value })} rows={2} className="text-sm" />
                              </div>
                              <div>
                                <label className="text-xs font-medium text-zinc-700 mb-1 block">System Prompt (EN)</label>
                                <Textarea value={aiForm.systemPromptEn || ''} onChange={e => setAiForm({ ...aiForm, systemPromptEn: e.target.value })} rows={6} className="text-sm font-mono" />
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                  <label className="text-xs font-medium text-zinc-700 mb-1 block">Welcome (EN)</label>
                                  <Input value={aiForm.welcomeMessageEn || ''} onChange={e => setAiForm({ ...aiForm, welcomeMessageEn: e.target.value })} className="text-sm" />
                                </div>
                                <div>
                                  <label className="text-xs font-medium text-zinc-700 mb-1 block">Fallback (EN)</label>
                                  <Input value={aiForm.fallbackMessageEn || ''} onChange={e => setAiForm({ ...aiForm, fallbackMessageEn: e.target.value })} className="text-sm" />
                                </div>
                              </div>
                            </>
                          )}
                          {aiLangTab === 'pt' && (
                            <>
                              <div>
                                <label className="text-xs font-medium text-zinc-700 mb-1 block">Informações da Empresa (PT)</label>
                                <Textarea value={aiForm.companyInfoPt || ''} onChange={e => setAiForm({ ...aiForm, companyInfoPt: e.target.value })} rows={2} className="text-sm" />
                              </div>
                              <div>
                                <label className="text-xs font-medium text-zinc-700 mb-1 block">System Prompt (PT)</label>
                                <Textarea value={aiForm.systemPromptPt || ''} onChange={e => setAiForm({ ...aiForm, systemPromptPt: e.target.value })} rows={6} className="text-sm font-mono" />
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                  <label className="text-xs font-medium text-zinc-700 mb-1 block">Boas-vindas (PT)</label>
                                  <Input value={aiForm.welcomeMessagePt || ''} onChange={e => setAiForm({ ...aiForm, welcomeMessagePt: e.target.value })} className="text-sm" />
                                </div>
                                <div>
                                  <label className="text-xs font-medium text-zinc-700 mb-1 block">Fallback (PT)</label>
                                  <Input value={aiForm.fallbackMessagePt || ''} onChange={e => setAiForm({ ...aiForm, fallbackMessagePt: e.target.value })} className="text-sm" />
                                </div>
                              </div>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Temperature & Tokens */}
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-xs font-medium text-zinc-700 mb-1 block">Temperatura: {aiForm.temperature}</label>
                          <input type="range" min="0" max="1" step="0.1" value={aiForm.temperature} onChange={e => setAiForm({ ...aiForm, temperature: parseFloat(e.target.value) })} className="w-full" />
                        </div>
                        <div>
                          <label className="text-xs font-medium text-zinc-700 mb-1 block">Max Tokens</label>
                          <Input type="number" value={aiForm.maxTokens} onChange={e => setAiForm({ ...aiForm, maxTokens: parseInt(e.target.value) || 1000 })} className="text-sm" />
                        </div>
                      </div>

                      <Button onClick={handleSaveAIConfig} disabled={loading || !aiForm.systemPrompt} className="w-full bg-zinc-900 hover:bg-zinc-800 py-5 text-xs tracking-widest">
                        <Save className="w-4 h-4 mr-2" />{loading ? t.admin.saving : t.admin.saveAIConfig}
                      </Button>
                    </div>
                  )}

                  {activeTab === 'requests' && (
                    <div className="space-y-5">
                      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                        <div>
                          <h2 className="text-2xl font-light text-zinc-900">Solicitudes de publicación</h2>
                          <p className="mt-2 text-sm text-zinc-500">Revisa lo que llega desde Telegram y otros flujos antes de publicarlo o incorporarlo al sitio.</p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {[
                            { value: 'pending', label: `Pendientes ${requestSummary.pending}` },
                            { value: 'approved', label: `Aprobadas ${requestSummary.approved}` },
                            { value: 'rejected', label: `Rechazadas ${requestSummary.rejected}` },
                            { value: 'all', label: `Todas ${requestSummary.total}` },
                          ].map((item) => (
                            <button
                              key={item.value}
                              type="button"
                              onClick={() => setRequestFilter(item.value as typeof requestFilter)}
                              className={`rounded-full px-3 py-1.5 text-xs transition-colors ${
                                requestFilter === item.value ? 'bg-zinc-900 text-white' : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                              }`}
                            >
                              {item.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        <button type="button" onClick={() => setRequestFilter('pending')} className="rounded-2xl border border-zinc-200 bg-white p-5 text-left transition-colors hover:border-zinc-400 hover:bg-zinc-50">
                          <p className="text-[11px] uppercase tracking-[0.18em] text-zinc-500">Pendientes</p>
                          <p className="mt-3 text-3xl font-light text-zinc-900">{requestSummary.pending}</p>
                        </button>
                        <button type="button" onClick={() => setRequestFilter('approved')} className="rounded-2xl border border-zinc-200 bg-white p-5 text-left transition-colors hover:border-zinc-400 hover:bg-zinc-50">
                          <p className="text-[11px] uppercase tracking-[0.18em] text-zinc-500">Aprobadas</p>
                          <p className="mt-3 text-3xl font-light text-zinc-900">{requestSummary.approved}</p>
                        </button>
                        <button type="button" onClick={() => setRequestFilter('rejected')} className="rounded-2xl border border-zinc-200 bg-white p-5 text-left transition-colors hover:border-zinc-400 hover:bg-zinc-50">
                          <p className="text-[11px] uppercase tracking-[0.18em] text-zinc-500">Rechazadas</p>
                          <p className="mt-3 text-3xl font-light text-zinc-900">{requestSummary.rejected}</p>
                        </button>
                        <button type="button" onClick={() => setRequestFilter('all')} className="rounded-2xl border border-zinc-200 bg-white p-5 text-left transition-colors hover:border-zinc-400 hover:bg-zinc-50">
                          <p className="text-[11px] uppercase tracking-[0.18em] text-zinc-500">Total</p>
                          <p className="mt-3 text-3xl font-light text-zinc-900">{requestSummary.total}</p>
                        </button>
                      </div>

                      <div className="grid gap-3">
                        {filteredReviews.map((review) => (
                          <div key={review.id} className="rounded-2xl border border-zinc-200 bg-white p-4">
                            <div className="flex flex-col gap-4 xl:flex-row xl:justify-between">
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h4 className="text-sm font-medium text-zinc-900">{review.title}</h4>
                                  <span className={`rounded-full px-2 py-0.5 text-[11px] ${
                                    review.status === 'pending'
                                      ? 'bg-amber-100 text-amber-700'
                                      : review.status === 'approved'
                                        ? 'bg-emerald-100 text-emerald-700'
                                        : 'bg-rose-100 text-rose-700'
                                  }`}>
                                    {review.status}
                                  </span>
                                  <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] text-zinc-600">{review.entityType}</span>
                                </div>
                                <p className="mt-2 text-sm text-zinc-600">{review.summary || 'Sin resumen'}</p>
                                {review.details ? <p className="mt-2 whitespace-pre-wrap text-xs text-zinc-500">{review.details}</p> : null}
                                <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-zinc-400">
                                  <span>{review.source}</span>
                                  <span>•</span>
                                  <span>{new Date(review.createdAt).toLocaleString()}</span>
                                  {review.requestedById ? <><span>•</span><span>{review.requestedById}</span></> : null}
                                </div>
                                {review.previewAssets?.length ? (
                                  <div className="mt-3">
                                    <MediaPreviewGrid items={review.previewAssets} />
                                  </div>
                                ) : null}
                              </div>
                              <div className="flex flex-wrap gap-2 xl:max-w-[320px] xl:justify-end">
                                <Button type="button" variant="outline" className="text-xs" onClick={() => handleLoadReviewDraft(review)}>
                                  <Pencil className="mr-1 h-4 w-4" />
                                  Editar borrador
                                </Button>
                                {review.status === 'pending' ? (
                                  <>
                                    <Button variant="outline" onClick={() => void handleReviewAction(review.id, 'reject')} disabled={automationActionId === review.id} className="text-xs">
                                      {automationActionId === review.id ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <XCircle className="mr-1 h-4 w-4" />}
                                      Rechazar
                                    </Button>
                                    <Button onClick={() => void handleReviewAction(review.id, 'approve')} disabled={automationActionId === review.id} className="bg-zinc-900 text-xs hover:bg-zinc-800">
                                      {automationActionId === review.id ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Check className="mr-1 h-4 w-4" />}
                                      Aprobar
                                    </Button>
                                  </>
                                ) : null}
                              </div>
                            </div>
                          </div>
                        ))}
                        {filteredReviews.length === 0 ? <p className="py-8 text-center text-sm text-zinc-500">No hay solicitudes en este filtro.</p> : null}
                      </div>
                    </div>
                  )}

                  {activeTab === 'telegram' && (
                    <div className="space-y-5">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <h2 className="text-2xl font-light text-zinc-900">Telegram</h2>
                          <p className="mt-2 text-sm text-zinc-500">Configura el bot, usuarios autorizados y el webhook para recibir material desde terreno.</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex rounded-full border border-zinc-200 bg-white p-1">
                            <button type="button" onClick={() => setTelegramView('config')} className={`rounded-full px-3 py-1 text-xs ${telegramView === 'config' ? 'bg-zinc-900 text-white' : 'text-zinc-600'}`}>
                              Config
                            </button>
                            <button type="button" onClick={() => setTelegramView('logs')} className={`rounded-full px-3 py-1 text-xs ${telegramView === 'logs' ? 'bg-zinc-900 text-white' : 'text-zinc-600'}`}>
                              Logs
                            </button>
                          </div>
                          <Button variant="outline" onClick={() => void handleSyncTelegramWebhook()} disabled={automationActionId === 'telegram-sync'} className="text-xs sm:text-sm">
                            {automationActionId === 'telegram-sync' ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <RefreshCw className="w-4 h-4 mr-1" />}
                            Sincronizar webhook
                          </Button>
                          <Button onClick={() => void handleSaveTelegramConfig()} disabled={loading} className="bg-zinc-900 hover:bg-zinc-800 text-xs sm:text-sm">
                            <Save className="w-4 h-4 mr-1" />{loading ? t.admin.saving : 'Guardar Telegram'}
                          </Button>
                        </div>
                      </div>

                      {telegramView === 'config' && (
                        <div className="rounded-2xl border border-zinc-200 bg-white p-4 space-y-4">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <h3 className="text-sm font-medium text-zinc-900">Bot de Telegram</h3>
                            <p className="text-xs text-zinc-500 mt-1">Recibe fotos, videos y flujos guiados. Los registros caen en Solicitudes para revisión o edición previa.</p>
                          </div>
                          <button onClick={() => setTelegramForm({ ...telegramForm, enabled: !telegramForm.enabled })} className={`w-11 h-6 rounded-full transition-colors ${telegramForm.enabled ? 'bg-green-500' : 'bg-zinc-300'}`}>
                            <div className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${telegramForm.enabled ? 'translate-x-5' : 'translate-x-0.5'}`} />
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="text-xs font-medium text-zinc-700 mb-1 block">Bot token</label>
                            <Input type="password" value={telegramForm.botToken} onChange={e => setTelegramForm({ ...telegramForm, botToken: e.target.value })} className="text-sm" />
                          </div>
                          <div>
                            <label className="text-xs font-medium text-zinc-700 mb-1 block">Bot username</label>
                            <Input value={telegramForm.botUsername} onChange={e => setTelegramForm({ ...telegramForm, botUsername: e.target.value })} placeholder="ssa_bot" className="text-sm" />
                          </div>
                          <div>
                            <label className="text-xs font-medium text-zinc-700 mb-1 block">Webhook URL publica</label>
                            <Input value={telegramForm.webhookUrl} onChange={e => setTelegramForm({ ...telegramForm, webhookUrl: e.target.value })} placeholder="https://tu-dominio.com/api/telegram/webhook" className="text-sm" />
                          </div>
                          <div>
                            <label className="text-xs font-medium text-zinc-700 mb-1 block">Webhook secret</label>
                            <Input value={telegramForm.webhookSecret} onChange={e => setTelegramForm({ ...telegramForm, webhookSecret: e.target.value })} placeholder="token-secreto-opcional" className="text-sm" />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="text-xs font-medium text-zinc-700 mb-1 block">User IDs autorizados</label>
                            <Textarea value={telegramForm.allowedUserIds} onChange={e => setTelegramForm({ ...telegramForm, allowedUserIds: e.target.value })} rows={3} placeholder={'Uno por linea o separado por comas\n123456789'} className="text-sm" />
                          </div>
                          <div>
                            <label className="text-xs font-medium text-zinc-700 mb-1 block">Chat IDs autorizados</label>
                            <Textarea value={telegramForm.allowedChatIds} onChange={e => setTelegramForm({ ...telegramForm, allowedChatIds: e.target.value })} rows={3} placeholder={'Opcional\n-1001234567890'} className="text-sm" />
                          </div>
                        </div>

                        <div>
                          <label className="text-xs font-medium text-zinc-700 mb-1 block">Aprobadores del grupo (User IDs)</label>
                          <Textarea value={telegramForm.approverUserIds} onChange={e => setTelegramForm({ ...telegramForm, approverUserIds: e.target.value })} rows={2} placeholder={'Quienes pueden pulsar Publicar o Descartar en el grupo\n123456789'} className="text-sm" />
                          <p className="mt-1 text-xs text-zinc-500">Si lo dejas vacío, cualquier usuario autorizado del grupo puede publicar. Escribe /id en el grupo para ver los IDs.</p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="text-xs font-medium text-zinc-700 mb-1 block">Categoria por defecto</label>
                            <Input value={telegramForm.defaultProjectCategory} onChange={e => setTelegramForm({ ...telegramForm, defaultProjectCategory: e.target.value })} className="text-sm" />
                          </div>
                          <div>
                            <label className="text-xs font-medium text-zinc-700 mb-1 block">Estado por defecto</label>
                            <Input value={telegramForm.defaultProjectStatus} onChange={e => setTelegramForm({ ...telegramForm, defaultProjectStatus: e.target.value })} className="text-sm" />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <label className="inline-flex items-center gap-2 text-sm text-zinc-700">
                            <input type="checkbox" checked={telegramForm.autoCreateReviews} onChange={e => setTelegramForm({ ...telegramForm, autoCreateReviews: e.target.checked })} className="h-4 w-4 rounded border-zinc-300" />
                            Crear solicitud pendiente por cada envio
                          </label>
                          <label className="inline-flex items-center gap-2 text-sm text-zinc-700">
                            <input type="checkbox" checked={telegramForm.autoApproveKnownUsers} onChange={e => setTelegramForm({ ...telegramForm, autoApproveKnownUsers: e.target.checked })} className="h-4 w-4 rounded border-zinc-300" />
                            Autoaprobar usuarios conocidos
                          </label>
                        </div>

                        <div className="rounded-lg border border-dashed border-zinc-200 bg-zinc-50 px-4 py-3 text-xs text-zinc-600">
                          Endpoint esperado: <span className="font-mono">/api/telegram/webhook</span>. Para máxima calidad de imagen, envía el archivo como documento. Las publicaciones llegan al tab <span className="font-medium">Solicitudes</span>.
                        </div>
                        </div>
                      )}
                    </div>
                  )}

                  {(activeTab === 'logs' || (activeTab === 'telegram' && telegramView === 'logs')) && (
                    <div className="space-y-5">
                      <div>
                        <h2 className="text-2xl font-light text-zinc-900">Logs de automatización</h2>
                        <p className="mt-2 text-sm text-zinc-500">Auditoría separada de webhooks, aprobaciones, rechazos y eventos automáticos.</p>
                      </div>
                      <div className="rounded-2xl border border-zinc-200 bg-white p-4 space-y-4">
                        <div className="grid gap-3">
                          {automationLogs.map(log => (
                            <div key={log.id} className="rounded-xl border border-zinc-200 p-3">
                              <div className="flex flex-wrap items-center gap-2 text-[11px] text-zinc-400">
                                <span className="font-medium text-zinc-700">{log.eventType}</span>
                                <span>•</span>
                                <span>{log.status}</span>
                                <span>•</span>
                                <span>{new Date(log.createdAt).toLocaleString()}</span>
                                {log.actorId ? <><span>•</span><span>{log.actorId}</span></> : null}
                              </div>
                              <p className="mt-2 text-sm text-zinc-700">{log.summary}</p>
                              {log.entityType || log.entityId ? <p className="mt-1 text-xs text-zinc-500">{[log.entityType, log.entityId].filter(Boolean).join(': ')}</p> : null}
                            </div>
                          ))}
                          {automationLogs.length === 0 ? <p className="text-center text-zinc-500 py-6 text-sm">Todavía no hay eventos automáticos.</p> : null}
                        </div>
                      </div>
                    </div>
                  )}

                  {activeTab === 'automation' && (
                    <div className="space-y-5">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <h2 className="text-base font-light">Automatizacion</h2>
                          <p className="text-xs text-zinc-500 mt-1">Conecta Telegram, genera revisiones pendientes y conserva un log completo de lo que entra y lo que se aprueba.</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button variant="outline" onClick={() => void handleSyncTelegramWebhook()} disabled={automationActionId === 'telegram-sync'} className="text-xs sm:text-sm">
                            {automationActionId === 'telegram-sync' ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <RefreshCw className="w-4 h-4 mr-1" />}
                            Sincronizar webhook
                          </Button>
                          <Button onClick={() => void handleSaveTelegramConfig()} disabled={loading} className="bg-zinc-900 hover:bg-zinc-800 text-xs sm:text-sm">
                            <Save className="w-4 h-4 mr-1" />{loading ? t.admin.saving : 'Guardar Telegram'}
                          </Button>
                        </div>
                      </div>

                      <div className="rounded-2xl border border-zinc-200 p-4 space-y-4">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <h3 className="text-sm font-medium text-zinc-900">Bot de Telegram</h3>
                            <p className="text-xs text-zinc-500 mt-1">Recibe fotos y videos desde usuarios autorizados, los guarda y crea una revision antes de convertirlos en proyectos.</p>
                          </div>
                          <button onClick={() => setTelegramForm({ ...telegramForm, enabled: !telegramForm.enabled })} className={`w-11 h-6 rounded-full transition-colors ${telegramForm.enabled ? 'bg-green-500' : 'bg-zinc-300'}`}>
                            <div className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${telegramForm.enabled ? 'translate-x-5' : 'translate-x-0.5'}`} />
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="text-xs font-medium text-zinc-700 mb-1 block">Bot token</label>
                            <Input type="password" value={telegramForm.botToken} onChange={e => setTelegramForm({ ...telegramForm, botToken: e.target.value })} className="text-sm" />
                          </div>
                          <div>
                            <label className="text-xs font-medium text-zinc-700 mb-1 block">Bot username</label>
                            <Input value={telegramForm.botUsername} onChange={e => setTelegramForm({ ...telegramForm, botUsername: e.target.value })} placeholder="ssa_bot" className="text-sm" />
                          </div>
                          <div>
                            <label className="text-xs font-medium text-zinc-700 mb-1 block">Webhook URL publica</label>
                            <Input value={telegramForm.webhookUrl} onChange={e => setTelegramForm({ ...telegramForm, webhookUrl: e.target.value })} placeholder="https://tu-dominio.com/api/telegram/webhook" className="text-sm" />
                          </div>
                          <div>
                            <label className="text-xs font-medium text-zinc-700 mb-1 block">Webhook secret</label>
                            <Input value={telegramForm.webhookSecret} onChange={e => setTelegramForm({ ...telegramForm, webhookSecret: e.target.value })} placeholder="token-secreto-opcional" className="text-sm" />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="text-xs font-medium text-zinc-700 mb-1 block">User IDs autorizados</label>
                            <Textarea value={telegramForm.allowedUserIds} onChange={e => setTelegramForm({ ...telegramForm, allowedUserIds: e.target.value })} rows={3} placeholder={'Uno por linea o separado por comas\n123456789'} className="text-sm" />
                          </div>
                          <div>
                            <label className="text-xs font-medium text-zinc-700 mb-1 block">Chat IDs autorizados</label>
                            <Textarea value={telegramForm.allowedChatIds} onChange={e => setTelegramForm({ ...telegramForm, allowedChatIds: e.target.value })} rows={3} placeholder={'Opcional\n-1001234567890'} className="text-sm" />
                          </div>
                        </div>

                        <div>
                          <label className="text-xs font-medium text-zinc-700 mb-1 block">Aprobadores del grupo (User IDs)</label>
                          <Textarea value={telegramForm.approverUserIds} onChange={e => setTelegramForm({ ...telegramForm, approverUserIds: e.target.value })} rows={2} placeholder={'Quienes pueden pulsar Publicar o Descartar en el grupo\n123456789'} className="text-sm" />
                          <p className="mt-1 text-xs text-zinc-500">Si lo dejas vacío, cualquier usuario autorizado del grupo puede publicar. Escribe /id en el grupo para ver los IDs.</p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="text-xs font-medium text-zinc-700 mb-1 block">Categoria por defecto</label>
                            <Input value={telegramForm.defaultProjectCategory} onChange={e => setTelegramForm({ ...telegramForm, defaultProjectCategory: e.target.value })} className="text-sm" />
                          </div>
                          <div>
                            <label className="text-xs font-medium text-zinc-700 mb-1 block">Estado por defecto</label>
                            <Input value={telegramForm.defaultProjectStatus} onChange={e => setTelegramForm({ ...telegramForm, defaultProjectStatus: e.target.value })} className="text-sm" />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <label className="inline-flex items-center gap-2 text-sm text-zinc-700">
                            <input type="checkbox" checked={telegramForm.autoCreateReviews} onChange={e => setTelegramForm({ ...telegramForm, autoCreateReviews: e.target.checked })} className="h-4 w-4 rounded border-zinc-300" />
                            Crear revision pendiente por cada envio
                          </label>
                          <label className="inline-flex items-center gap-2 text-sm text-zinc-700">
                            <input type="checkbox" checked={telegramForm.autoApproveKnownUsers} onChange={e => setTelegramForm({ ...telegramForm, autoApproveKnownUsers: e.target.checked })} className="h-4 w-4 rounded border-zinc-300" />
                            Autoaprobar usuarios conocidos
                          </label>
                        </div>

                        <div className="rounded-lg border border-dashed border-zinc-200 bg-zinc-50 px-4 py-3 text-xs text-zinc-600">
                          Endpoint esperado: <span className="font-mono">/api/telegram/webhook</span>. Usa user ID o chat ID, no contraseña de Telegram. Para imagenes en maxima calidad, envialas al bot como archivo/documento.
                        </div>
                      </div>

                      <div className="rounded-2xl border border-zinc-200 p-4 space-y-4">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <h3 className="text-sm font-medium text-zinc-900">Revisiones pendientes</h3>
                            <p className="text-xs text-zinc-500 mt-1">Cada envio puede aprobarse para crear un borrador de proyecto o rechazarse.</p>
                          </div>
                          <span className="text-xs px-2 py-1 rounded-full bg-zinc-100 text-zinc-700">{pendingReviews.length} pendientes</span>
                        </div>

                        <div className="grid gap-3">
                          {reviews.map(review => (
                            <div key={review.id} className="rounded-xl border border-zinc-200 p-4">
                              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <h4 className="text-sm font-medium text-zinc-900">{review.title}</h4>
                                    <span className={`text-[11px] px-2 py-0.5 rounded-full ${review.status === 'pending' ? 'bg-amber-100 text-amber-700' : review.status === 'approved' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{review.status}</span>
                                  </div>
                                  <p className="text-xs text-zinc-500 mt-1">{review.summary || 'Sin resumen'}</p>
                                  <div className="mt-2 text-[11px] text-zinc-400 flex flex-wrap gap-2">
                                    <span>{review.source}</span>
                                    <span>•</span>
                                    <span>{new Date(review.createdAt).toLocaleString()}</span>
                                    {review.requestedById ? <><span>•</span><span>{review.requestedById}</span></> : null}
                                  </div>
                                  {review.details ? <p className="mt-3 text-xs text-zinc-600 whitespace-pre-wrap">{review.details}</p> : null}
                                  {review.previewAssets?.length ? (
                                    <div className="mt-3">
                                      <MediaPreviewGrid items={review.previewAssets} />
                                    </div>
                                  ) : null}
                                </div>
                                {review.status === 'pending' ? (
                                  <div className="flex items-center gap-2">
                                    <Button variant="outline" onClick={() => void handleReviewAction(review.id, 'reject')} disabled={automationActionId === review.id} className="text-xs">
                                      {automationActionId === review.id ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <XCircle className="w-4 h-4 mr-1" />}
                                      Rechazar
                                    </Button>
                                    <Button onClick={() => void handleReviewAction(review.id, 'approve')} disabled={automationActionId === review.id} className="bg-zinc-900 hover:bg-zinc-800 text-xs">
                                      {automationActionId === review.id ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Check className="w-4 h-4 mr-1" />}
                                      Aprobar
                                    </Button>
                                  </div>
                                ) : null}
                              </div>
                            </div>
                          ))}
                          {reviews.length === 0 && <p className="text-center text-zinc-500 py-6 text-sm">Aun no hay revisiones registradas.</p>}
                        </div>
                      </div>

                      <div className="rounded-2xl border border-zinc-200 p-4 space-y-4">
                        <div>
                          <h3 className="text-sm font-medium text-zinc-900">Log de automatizacion</h3>
                          <p className="text-xs text-zinc-500 mt-1">Registra que llego, quien lo envio, cuando se aprobo y cualquier error del webhook.</p>
                        </div>
                        <div className="grid gap-3">
                          {automationLogs.map(log => (
                            <div key={log.id} className="rounded-xl border border-zinc-200 p-3">
                              <div className="flex flex-wrap items-center gap-2 text-[11px] text-zinc-400">
                                <span className="font-medium text-zinc-700">{log.eventType}</span>
                                <span>•</span>
                                <span>{log.status}</span>
                                <span>•</span>
                                <span>{new Date(log.createdAt).toLocaleString()}</span>
                                {log.actorId ? <><span>•</span><span>{log.actorId}</span></> : null}
                              </div>
                              <p className="mt-2 text-sm text-zinc-700">{log.summary}</p>
                              {log.entityType || log.entityId ? (
                                <p className="mt-1 text-xs text-zinc-500">{[log.entityType, log.entityId].filter(Boolean).join(': ')}</p>
                              ) : null}
                            </div>
                          ))}
                          {automationLogs.length === 0 && <p className="text-center text-zinc-500 py-6 text-sm">Todavia no hay eventos automáticos.</p>}
                        </div>
                      </div>
                    </div>
                  )}

                  {activeTab === 'users' && (
                    <div className="space-y-5">
                      <div>
                        <h2 className="text-base font-light">Usuarios del panel</h2>
                        <p className="text-xs text-zinc-500 mt-1">Crea usuarios editores o administradores. La cuenta raíz sigue siendo `admin` con la contraseña configurada en Easypanel.</p>
                      </div>

                      <div className="rounded-2xl border border-zinc-200 p-4 space-y-4">
                        <div className="flex items-center justify-between gap-3">
                          <h3 className="text-sm font-medium text-zinc-900">{editingUser ? 'Editar usuario' : 'Nuevo usuario'}</h3>
                          {editingUser && (
                            <Button
                              variant="outline"
                              className="text-xs"
                              onClick={() => {
                                setEditingUser(null)
                                setUserForm(emptyUserForm)
                              }}
                            >
                              Cancelar edición
                            </Button>
                          )}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="text-xs font-medium text-zinc-700 mb-1 block">Usuario</label>
                            <Input value={userForm.username} onChange={e => setUserForm({ ...userForm, username: e.target.value })} className="text-sm" />
                          </div>
                          <div>
                            <label className="text-xs font-medium text-zinc-700 mb-1 block">Nombre visible</label>
                            <Input value={userForm.displayName} onChange={e => setUserForm({ ...userForm, displayName: e.target.value })} className="text-sm" />
                          </div>
                          <div>
                            <label className="text-xs font-medium text-zinc-700 mb-1 block">Contraseña</label>
                            <Input type="password" value={userForm.password} onChange={e => setUserForm({ ...userForm, password: e.target.value })} className="text-sm" />
                            {editingUser && <p className="text-[11px] text-zinc-500 mt-1">Déjala vacía si no quieres cambiarla.</p>}
                          </div>
                          <div>
                            <label className="text-xs font-medium text-zinc-700 mb-1 block">Rol</label>
                            <select value={userForm.role} onChange={e => setUserForm({ ...userForm, role: e.target.value as 'admin' | 'editor' })} className="w-full h-9 px-3 border rounded-md text-sm">
                              <option value="editor">Editor</option>
                              <option value="admin">Administrador</option>
                            </select>
                          </div>
                          <div>
                            <label className="text-xs font-medium text-zinc-700 mb-1 block">Telegram chat ID</label>
                            <Input value={userForm.telegramChatId} onChange={e => setUserForm({ ...userForm, telegramChatId: e.target.value })} className="text-sm" placeholder="123456789 o -100..." />
                          </div>
                          <div>
                            <label className="text-xs font-medium text-zinc-700 mb-1 block">Teléfono / WhatsApp</label>
                            <Input value={userForm.contactPhone} onChange={e => setUserForm({ ...userForm, contactPhone: e.target.value })} className="text-sm" placeholder="+591 ..." />
                          </div>
                          <div>
                            <label className="text-xs font-medium text-zinc-700 mb-1 block">Capacidad de carga</label>
                            <Input type="number" min="1" value={userForm.workloadCapacity} onChange={e => setUserForm({ ...userForm, workloadCapacity: e.target.value })} className="text-sm" />
                          </div>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                          <label className="flex items-center gap-2 text-sm text-zinc-700">
                            <input type="checkbox" checked={userForm.active} onChange={e => setUserForm({ ...userForm, active: e.target.checked })} />
                            Usuario activo
                          </label>
                          <label className="flex items-center gap-2 text-sm text-zinc-700">
                            <input type="checkbox" checked={userForm.receiveLeadAlerts} onChange={e => setUserForm({ ...userForm, receiveLeadAlerts: e.target.checked })} />
                            Recibir asignaciones CRM
                          </label>
                        </div>
                        <Button onClick={handleSaveUser} disabled={loading || !userForm.username.trim() || (!editingUser && userForm.password.trim().length < 6)} className="bg-zinc-900 hover:bg-zinc-800 text-sm">
                          <Save className="w-4 h-4 mr-1" />
                          {loading ? t.admin.saving : editingUser ? 'Actualizar usuario' : 'Crear usuario'}
                        </Button>
                      </div>

                      <div className="grid gap-3">
                        {users.map(user => (
                          <div key={user.id} className="border rounded-lg p-3 sm:p-4 hover:border-zinc-300">
                            <div className="flex justify-between gap-3">
                              <div className="min-w-0">
                                <div className="flex items-center flex-wrap gap-2">
                                  <h3 className="font-medium text-sm truncate">{user.displayName || user.username}</h3>
                                  <span className={`text-xs px-2 py-0.5 rounded ${user.role === 'admin' ? 'bg-zinc-900 text-white' : 'bg-blue-100 text-blue-700'}`}>{user.role}</span>
                                  {!user.active && <span className="text-xs px-2 py-0.5 rounded bg-red-100 text-red-700">inactivo</span>}
                                  {!user.receiveLeadAlerts && <span className="text-xs px-2 py-0.5 rounded bg-zinc-100 text-zinc-600">sin CRM</span>}
                                </div>
                                <p className="text-xs text-zinc-500 mt-1">@{user.username}</p>
                                <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-zinc-500">
                                  <span>Capacidad {user.workloadCapacity}</span>
                                  {user.telegramChatId ? <><span>•</span><span>Telegram listo</span></> : null}
                                  {user.contactPhone ? <><span>•</span><span>{user.contactPhone}</span></> : null}
                                  {userWorkloadStats.find((item) => item.username === user.username) ? <><span>•</span><span>Carga {userWorkloadStats.find((item) => item.username === user.username)?.load || 0}</span></> : null}
                                </div>
                              </div>
                              <div className="flex gap-1">
                                <button
                                  onClick={() => {
                                    setEditingUser(user)
                                    setUserForm({
                                      username: user.username,
                                      displayName: user.displayName || '',
                                      password: '',
                                      role: user.role,
                                      active: user.active,
                                      telegramChatId: user.telegramChatId || '',
                                      contactPhone: user.contactPhone || '',
                                      workloadCapacity: String(user.workloadCapacity || 10),
                                      receiveLeadAlerts: user.receiveLeadAlerts,
                                    })
                                  }}
                                  className="p-1.5 hover:bg-zinc-100 rounded"
                                >
                                  <Pencil className="w-4 h-4 text-zinc-500" />
                                </button>
                                <button onClick={() => void handleDeleteUser(user.id)} className="p-1.5 hover:bg-red-50 rounded">
                                  <Trash2 className="w-4 h-4 text-red-500" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                        {users.length === 0 && <p className="text-center text-zinc-500 py-6 text-sm">No hay usuarios adicionales creados.</p>}
                      </div>
                    </div>
                  )}

                  {activeTab === 'migration' && <MigrationSection />}
                        </div>
                      </ScrollArea>
                  </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Project Dialog */}
      <Dialog open={showProjectDialog} onOpenChange={setShowProjectDialog}>
        <DialogContent hideOverlay showCloseButton={false} className="inset-0 left-0 top-0 h-[100dvh] w-[100vw] max-w-none translate-x-0 translate-y-0 rounded-none border-0 p-0 shadow-none data-[state=open]:zoom-in-100 data-[state=closed]:zoom-out-100 sm:max-w-none">
          <div className="flex h-full flex-col bg-white">
            <DialogHeader className="border-b border-zinc-200 px-5 py-4 sm:px-6">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <DialogTitle>{editingProject ? t.admin.editProject : t.admin.newProject}</DialogTitle>
                <div className="flex flex-wrap gap-2">
                  {[
                    { key: 'overview', label: '1. Ficha' },
                    { key: 'media', label: '2. Medios' },
                    { key: 'seo', label: '3. SEO y enlaces' },
                    { key: 'publish', label: '4. Publicacion' },
                  ].map((step) => (
                    <button
                      key={step.key}
                      type="button"
                      onClick={() => setProjectEditorStep(step.key as typeof projectEditorStep)}
                      className={`rounded-full px-3 py-1.5 text-xs transition-colors ${
                        projectEditorStep === step.key ? 'bg-zinc-900 text-white' : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                      }`}
                    >
                      {step.label}
                    </button>
                  ))}
                </div>
              </div>
            </DialogHeader>
          <div className="max-h-[calc(100dvh-144px)] overflow-x-hidden overflow-y-auto px-5 py-4 pr-4 sm:px-6">
            <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-medium text-sky-950">Asistencia editorial con IA</p>
                  <p className="mt-1 text-xs text-sky-800">
                    Usa los datos actuales del proyecto para sugerir mejor titulo, descripcion corta, descripcion completa y categoria.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => void handleAssistProjectWithAi()}
                  disabled={projectAiLoading}
                  className="border-sky-200 bg-white text-sky-900 hover:bg-sky-100"
                >
                  {projectAiLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Bot className="mr-2 h-4 w-4" />}
                  Asistir con IA
                </Button>
              </div>
            </div>
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-sm font-medium text-zinc-950">Panel editorial del proyecto</p>
                  <p className="mt-1 text-xs text-zinc-600">
                    Controla texto, medios, referencias y salida editorial antes de publicar.
                  </p>
                </div>
                <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium ${projectPublishValidation.ready ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                  {projectPublishValidation.ready ? <CheckCircle2 className="h-3.5 w-3.5" /> : <AlertTriangle className="h-3.5 w-3.5" />}
                  {projectPublishValidation.ready ? 'Listo para publicar' : 'Faltan minimos'}
                </span>
              </div>
              <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-lg border border-zinc-200 bg-white px-3 py-2">
                  <p className="text-[11px] uppercase tracking-[0.14em] text-zinc-500">Desktop</p>
                  <p className="mt-1 text-sm font-medium text-zinc-900">{projectMediaSummary.hasDesktop ? 'Portada lista' : 'Sin portada'}</p>
                </div>
                <div className="rounded-lg border border-zinc-200 bg-white px-3 py-2">
                  <p className="text-[11px] uppercase tracking-[0.14em] text-zinc-500">Mobile</p>
                  <p className="mt-1 text-sm font-medium text-zinc-900">{projectMediaSummary.hasMobile ? 'Variante lista' : 'Sin variante'}</p>
                </div>
                <div className="rounded-lg border border-zinc-200 bg-white px-3 py-2">
                  <p className="text-[11px] uppercase tracking-[0.14em] text-zinc-500">Galeria</p>
                  <p className="mt-1 text-sm font-medium text-zinc-900">{projectMediaSummary.galleryCount} desktop / {projectMediaSummary.galleryMobileCount} mobile</p>
                </div>
                <div className="rounded-lg border border-zinc-200 bg-white px-3 py-2">
                  <p className="text-[11px] uppercase tracking-[0.14em] text-zinc-500">Video</p>
                  <p className="mt-1 text-sm font-medium text-zinc-900">{projectMediaSummary.hasVideo ? 'Incluido' : 'No incluido'}</p>
                </div>
              </div>
              {projectPublishValidation.blockers.length > 0 ? (
                <div className="space-y-2">
                  {projectPublishValidation.blockers.map((blocker) => (
                    <div key={blocker} className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                      {blocker}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
                  La ficha cumple los minimos para publicar.
                </div>
              )}
              {projectPublishValidation.warnings.length > 0 ? (
                <div className="grid gap-2 sm:grid-cols-2">
                  {projectPublishValidation.warnings.map((warning) => (
                    <div key={warning} className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-700">
                      {warning}
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
            {projectEditorStep === 'overview' && (
              <>
            <div className="flex items-center gap-2 text-sm font-medium text-zinc-900">
              <Sparkles className="h-4 w-4 text-sky-700" />
              Ficha editorial
            </div>
            <div>
              <label className="text-xs font-medium text-zinc-700 mb-1 block">Título *</label>
              <Input value={projectForm.title} onChange={e => setProjectForm({ ...projectForm, title: e.target.value })} className="text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-zinc-700 mb-1 block">Categoría</label>
                <select value={projectForm.category} onChange={e => setProjectForm({ ...projectForm, category: e.target.value })} className="w-full h-9 px-3 border rounded-md text-sm">
                  <option value="residencial">Residencial</option>
                  <option value="comercial">Comercial</option>
                  <option value="industrial">Industrial</option>
                  <option value="renovacion">Renovación</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-700 mb-1 block">Año</label>
                <Input value={projectForm.year} onChange={e => setProjectForm({ ...projectForm, year: e.target.value })} type="number" className="text-sm" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-zinc-700 mb-1 block">Ubicación</label>
                <Input value={projectForm.location} onChange={e => setProjectForm({ ...projectForm, location: e.target.value })} className="text-sm" />
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-700 mb-1 block">Área</label>
                <Input value={projectForm.area} onChange={e => setProjectForm({ ...projectForm, area: e.target.value })} placeholder="320 m²" className="text-sm" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-zinc-700 mb-1 block">Cliente</label>
                <Input value={projectForm.client} onChange={e => setProjectForm({ ...projectForm, client: e.target.value })} className="text-sm" />
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-700 mb-1 block">Estado</label>
                <select value={projectForm.status} onChange={e => setProjectForm({ ...projectForm, status: e.target.value })} className="w-full h-9 px-3 border rounded-md text-sm">
                  <option value="completed">Completado</option>
                  <option value="in-progress">En ejecucion</option>
                  <option value="concept">Concepto</option>
                </select>
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-zinc-700 mb-1 block">Descripción</label>
              <Textarea value={projectForm.description} onChange={e => setProjectForm({ ...projectForm, description: e.target.value })} rows={2} className="text-sm" />
            </div>
            <div>
              <label className="text-xs font-medium text-zinc-700 mb-1 block">Descripcion completa</label>
              <Textarea value={projectForm.fullDescription} onChange={e => setProjectForm({ ...projectForm, fullDescription: e.target.value })} rows={5} className="text-sm" />
            </div>
            <div className="space-y-3 rounded-xl border border-zinc-200 p-4">
              <div>
                <label className="text-xs font-medium text-zinc-700 mb-1 block">Categoria personalizada</label>
                <Input value={projectForm.category} onChange={e => setProjectForm({ ...projectForm, category: e.target.value })} className="text-sm" />
              </div>
              {projectCategoryOptions.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {projectCategoryOptions.map((category) => (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setProjectForm({ ...projectForm, category })}
                      className={`rounded-full border px-3 py-1.5 text-xs transition-colors ${
                        projectForm.category === category
                          ? 'border-zinc-900 bg-zinc-900 text-white'
                          : 'border-zinc-200 text-zinc-600 hover:border-zinc-400 hover:text-zinc-900'
                      }`}
                    >
                      {formatCategoryLabel(category)}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
              </>
            )}
            {projectEditorStep === 'seo' && (
              <>
            <div className="rounded-xl border border-zinc-200 p-4 space-y-4">
              <div>
                <p className="text-sm font-medium text-zinc-900">Referencias y difusion</p>
                <p className="mt-1 text-xs text-zinc-500">Añade links de respaldo, publicacion externa o redes relacionadas al proyecto.</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="text-xs font-medium text-zinc-700 mb-1 block">Link de referencia</label>
                  <Input value={projectForm.referenceUrl} onChange={e => setProjectForm({ ...projectForm, referenceUrl: e.target.value })} placeholder="https://..." className="text-sm" />
                </div>
                <div>
                  <label className="text-xs font-medium text-zinc-700 mb-1 block">Instagram</label>
                  <Input value={projectForm.instagramUrl} onChange={e => setProjectForm({ ...projectForm, instagramUrl: e.target.value })} placeholder="https://instagram.com/..." className="text-sm" />
                </div>
                <div>
                  <label className="text-xs font-medium text-zinc-700 mb-1 block">Facebook</label>
                  <Input value={projectForm.facebookUrl} onChange={e => setProjectForm({ ...projectForm, facebookUrl: e.target.value })} placeholder="https://facebook.com/..." className="text-sm" />
                </div>
                <div>
                  <label className="text-xs font-medium text-zinc-700 mb-1 block">LinkedIn</label>
                  <Input value={projectForm.linkedinUrl} onChange={e => setProjectForm({ ...projectForm, linkedinUrl: e.target.value })} placeholder="https://linkedin.com/..." className="text-sm" />
                </div>
                <div>
                  <label className="text-xs font-medium text-zinc-700 mb-1 block">YouTube o video externo</label>
                  <Input value={projectForm.youtubeUrl} onChange={e => setProjectForm({ ...projectForm, youtubeUrl: e.target.value })} placeholder="https://youtube.com/..." className="text-sm" />
                </div>
              </div>
              {projectReferenceLinks.length > 0 ? (
                <div className="grid gap-2 sm:grid-cols-2">
                  {projectReferenceLinks.map((item) => {
                    const Icon = item.icon

                    return (
                      <div key={item.key} className="flex items-center gap-3 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-zinc-700">
                          <Icon className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-zinc-800">{item.label}</p>
                          <p className="truncate text-[11px] text-zinc-500">{item.url}</p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <p className="text-xs text-zinc-500">Aun no hay links asociados a este proyecto.</p>
              )}
            </div>
            <div className="rounded-xl border border-zinc-200 p-4 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-zinc-900">SEO e imagen principal</p>
                  <p className="mt-1 text-xs text-zinc-500">Optimiza titulo SEO, descripcion, keywords y metadatos editoriales de la imagen principal.</p>
                </div>
                <Button type="button" variant="outline" onClick={() => void handleAssistProjectWithAi()} disabled={projectAiLoading} className="text-xs">
                  {projectAiLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                  Completar con IA
                </Button>
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-700 mb-1 block">Titulo SEO</label>
                <Input value={projectForm.seoTitle} onChange={e => setProjectForm({ ...projectForm, seoTitle: e.target.value })} className="text-sm" />
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-700 mb-1 block">Descripcion SEO</label>
                <Textarea value={projectForm.seoDescription} onChange={e => setProjectForm({ ...projectForm, seoDescription: e.target.value })} rows={3} className="text-sm" />
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-700 mb-1 block">Keywords</label>
                <Input value={projectForm.seoKeywords} onChange={e => setProjectForm({ ...projectForm, seoKeywords: e.target.value })} placeholder="ingenieria, construccion, arquitectura" className="text-sm" />
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-700 mb-1 block">Etiquetas / hashtags</label>
                <Textarea
                  value={projectForm.projectTags}
                  onChange={e => setProjectForm({ ...projectForm, projectTags: e.target.value })}
                  rows={2}
                  placeholder="#construccion, #arquitectura, instalaciones, obra-civil"
                  className="text-sm"
                />
                {projectTagPreview.length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {projectTagPreview.map((tag) => (
                      <span key={tag} className="rounded-full border border-zinc-200 px-2.5 py-1 text-[11px] font-mono text-zinc-600">
                        {formatTagLabel(tag)}
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-medium text-zinc-700 mb-1 block">Alt de imagen principal</label>
                  <Textarea value={projectForm.mainImageAlt} onChange={e => setProjectForm({ ...projectForm, mainImageAlt: e.target.value })} rows={3} className="text-sm" />
                </div>
                <div>
                  <label className="text-xs font-medium text-zinc-700 mb-1 block">Caption editorial</label>
                  <Textarea value={projectForm.mainImageCaption} onChange={e => setProjectForm({ ...projectForm, mainImageCaption: e.target.value })} rows={3} className="text-sm" />
                </div>
              </div>
              <p className="text-xs text-zinc-500">
                La pagina publica del proyecto usa la imagen principal como tarjeta social al compartir el enlace <span className="font-mono">/proyectos/id-del-proyecto</span>.
              </p>
              <p className="text-xs text-zinc-500">
                Las etiquetas visibles tambien se incorporan a la ficha publica y ayudan a relacionar la obra con buscadores, IA y filtros internos.
              </p>
            </div>
              </>
            )}
            {projectEditorStep === 'media' && (
              <>
            <div className="flex items-center gap-2 text-sm font-medium text-zinc-900">
              <ImageIcon className="h-4 w-4 text-sky-700" />
              Medios y formatos
            </div>
            <div className="rounded-xl border border-dashed border-zinc-300 bg-zinc-50/70 px-4 py-3 text-xs text-zinc-500">
              Puedes trabajar de dos maneras: pegar un enlace externo y usarlo directamente, o pulsar <span className="font-medium text-zinc-700">Guardar URL local</span> para descargarlo al servidor antes de publicar.
            </div>
            <div className="rounded-xl border border-zinc-200 p-4 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <label className="text-xs font-medium text-zinc-700 flex items-center gap-1"><ImageIcon className="w-3 h-3" /> Imagen principal</label>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="h-8 px-3 text-xs"
                    onClick={() => void handleProjectRemoteImport('mainImage')}
                    disabled={uploadingField === 'import-mainImage' || !isRemoteHttpUrl(projectForm.mainImage)}
                  >
                    {uploadingField === 'import-mainImage' ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Link2 className="mr-1 h-4 w-4" />}
                    Guardar URL local
                  </Button>
                  <label className="inline-flex items-center gap-2 text-xs text-zinc-600 cursor-pointer">
                    {uploadingField === 'mainImage' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                    Subir imagen
                    <input type="file" accept="image/*" className="hidden" onChange={e => void handleProjectUpload(e.target.files, 'mainImage')} />
                  </label>
                </div>
              </div>
              <Input value={projectForm.mainImage} onChange={e => setProjectForm({ ...projectForm, mainImage: e.target.value })} placeholder="/api/media/archivo.jpg o https://..." className="text-sm" />
              <MediaPreviewGrid
                items={projectForm.mainImage ? [{ url: projectForm.mainImage, label: 'Imagen principal' }] : []}
                emptyLabel="Aun no hay imagen principal."
                onRemove={() => setProjectForm((current) => ({ ...current, mainImage: '' }))}
              />
            </div>
            <div className="rounded-xl border border-zinc-200 p-4 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <label className="text-xs font-medium text-zinc-700 flex items-center gap-1"><ImageIcon className="w-3 h-3" /> Imagen principal mobile</label>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="h-8 px-3 text-xs"
                    onClick={() => void handleProjectRemoteImport('mainImageMobile')}
                    disabled={uploadingField === 'import-mainImageMobile' || !isRemoteHttpUrl(projectForm.mainImageMobile)}
                  >
                    {uploadingField === 'import-mainImageMobile' ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Link2 className="mr-1 h-4 w-4" />}
                    Guardar URL local
                  </Button>
                  <label className="inline-flex items-center gap-2 text-xs text-zinc-600 cursor-pointer">
                    {uploadingField === 'mainImageMobile' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                    Subir imagen
                    <input type="file" accept="image/*" className="hidden" onChange={e => void handleProjectUpload(e.target.files, 'mainImageMobile')} />
                  </label>
                </div>
              </div>
              <Input value={projectForm.mainImageMobile} onChange={e => setProjectForm({ ...projectForm, mainImageMobile: e.target.value })} placeholder="/api/media/archivo-mobile.jpg o https://..." className="text-sm" />
              <MediaPreviewGrid
                items={projectForm.mainImageMobile ? [{ url: projectForm.mainImageMobile, label: 'Imagen principal mobile' }] : []}
                emptyLabel="Sin imagen mobile especifica."
                onRemove={() => setProjectForm((current) => ({ ...current, mainImageMobile: '' }))}
              />
            </div>
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 space-y-3">
              <div>
                <p className="text-sm font-medium text-zinc-900">Vista previa de portada</p>
                <p className="mt-1 text-xs text-zinc-500">Comprueba rapidamente la dupla desktop/mobile antes de generar variantes o publicar.</p>
              </div>
              <MediaPreviewGrid
                items={[
                  ...(projectForm.mainImage ? [{ url: projectForm.mainImage, label: 'Desktop' }] : []),
                  ...(projectForm.mainImageMobile ? [{ url: projectForm.mainImageMobile, label: 'Mobile' }] : []),
                ]}
                emptyLabel="Sube al menos una imagen principal para activar esta vista."
              />
            </div>
            <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-4 space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-medium text-sky-950">Optimizar imagen para desktop y mobile</p>
                  <p className="mt-1 text-xs text-sky-800">
                    Genera variantes listas para publicar a partir de la imagen principal actual. La configuracion IA de imagen queda guardada en el panel para la siguiente capa generativa.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => void handlePrepareProjectImage()}
                  disabled={projectImageAssistLoading || !projectForm.mainImage.trim()}
                  className="border-sky-200 bg-white text-sky-900 hover:bg-sky-100"
                >
                  {projectImageAssistLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ImageIcon className="mr-2 h-4 w-4" />}
                  {projectImageAssistLoading ? 'Preparando...' : 'Preparar variantes'}
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {(['enhanced', 'editorial', 'monochrome', 'original'] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setProjectImageTreatment(option)}
                    className={`rounded-full border px-3 py-1.5 text-xs transition-colors ${
                      projectImageTreatment === option
                        ? 'border-sky-600 bg-sky-600 text-white'
                        : 'border-sky-200 bg-white text-sky-900 hover:bg-sky-100'
                    }`}
                  >
                    {option === 'enhanced' ? 'Mejorada' : option === 'editorial' ? 'Editorial' : option === 'monochrome' ? 'Monocromo' : 'Original'}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                {([
                  { key: 'cover', label: 'Recorte editorial' },
                  { key: 'contain', label: 'Encuadre completo' },
                ] as const).map((option) => (
                  <button
                    key={option.key}
                    type="button"
                    onClick={() => setProjectImageFitMode(option.key)}
                    className={`rounded-full border px-3 py-1.5 text-xs transition-colors ${
                      projectImageFitMode === option.key
                        ? 'border-zinc-900 bg-zinc-900 text-white'
                        : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
              <p className="text-xs text-zinc-500">
                `Recorte editorial` llena el formato con corte inteligente. `Encuadre completo` conserva la imagen vertical completa y extiende el fondo para mobile sin tocar el archivo original.
              </p>
              {projectImageVariants ? (
                <div className="space-y-4">
                  <MediaPreviewGrid
                    items={[
                      { url: projectImageVariants.desktop.url, label: `Desktop ${projectImageVariants.desktop.width}x${projectImageVariants.desktop.height}` },
                      { url: projectImageVariants.mobile.url, label: `Mobile ${projectImageVariants.mobile.width}x${projectImageVariants.mobile.height}` },
                    ]}
                  />
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      className="text-xs"
                      onClick={() => setProjectForm((current) => ({ ...current, mainImage: projectImageVariants.desktop.url, mainImageMobile: projectImageVariants.mobile.url }))}
                    >
                      Aplicar a proyecto
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      className="text-xs"
                      onClick={() => setProjectForm((current) => ({ ...current, mainImage: projectImageVariants.desktop.url }))}
                    >
                      Solo desktop
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      className="text-xs"
                      onClick={() => setProjectForm((current) => ({ ...current, mainImageMobile: projectImageVariants.mobile.url }))}
                    >
                      Solo mobile
                    </Button>
                  </div>
                </div>
              ) : null}
            </div>
            <div className="rounded-xl border border-zinc-200 p-4 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <label className="text-xs font-medium text-zinc-700 flex items-center gap-1"><ImageIcon className="w-3 h-3" /> Galeria</label>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="h-8 px-3 text-xs"
                    onClick={() => void handleProjectRemoteImport('gallery')}
                    disabled={uploadingField === 'import-gallery' || !parseUrlList(projectForm.gallery).some(isRemoteHttpUrl)}
                  >
                    {uploadingField === 'import-gallery' ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Link2 className="mr-1 h-4 w-4" />}
                    Guardar URLs local
                  </Button>
                  <label className="inline-flex items-center gap-2 text-xs text-zinc-600 cursor-pointer">
                    {uploadingField === 'gallery' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                    Subir varias imagenes
                    <input type="file" accept="image/*" multiple className="hidden" onChange={e => void handleProjectUpload(e.target.files, 'gallery')} />
                  </label>
                </div>
              </div>
              <Textarea value={projectForm.gallery} onChange={e => setProjectForm({ ...projectForm, gallery: e.target.value })} rows={4} placeholder="Una URL por linea" className="text-sm" />
              <MediaPreviewGrid
                items={parseUrlList(projectForm.gallery).map((url, index) => ({ url, label: `Galeria ${index + 1}` }))}
                emptyLabel="Aun no hay imagenes en la galeria."
                onRemove={(item) =>
                  setProjectForm((current) => ({
                    ...current,
                    gallery: removeUrlFromList(current.gallery, item.url),
                    galleryAnnotations: removeAnnotationFromList(current.galleryAnnotations, item.url),
                  }))
                }
              />
              <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 space-y-3">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-sm font-medium text-zinc-900">Etiquetas y filtros de galeria</p>
                    <p className="mt-1 text-xs text-zinc-500">
                      Edita cada imagen como ficha simple. La web usa esto para filtros, textos sutiles y SEO visual. Detectadas: {projectGalleryAnnotationCount}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    className="text-xs"
                    onClick={() => void handleAssistProjectMediaWithAi('desktop')}
                    disabled={projectMediaAiLoading === 'desktop' || projectGalleryAnnotationDrafts.length === 0}
                  >
                    {projectMediaAiLoading === 'desktop' ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                    Completar con IA
                  </Button>
                </div>
                <ProjectMediaAnnotationList
                  items={projectGalleryAnnotationDrafts}
                  categorySuggestions={projectMediaCategoryOptions}
                  categoryListId="project-gallery-desktop-categories"
                  emptyLabel="Agrega imagenes para activar la edicion guiada de la galeria."
                  onChange={(url, patch) => setProjectMediaAnnotationValue('desktop', url, patch)}
                  onRemove={(url) =>
                    setProjectForm((current) => ({
                      ...current,
                      gallery: removeUrlFromList(current.gallery, url),
                      galleryAnnotations: removeAnnotationFromList(current.galleryAnnotations, url),
                    }))
                  }
                />
                <details className="rounded-lg border border-dashed border-zinc-200 bg-white px-3 py-3">
                  <summary className="cursor-pointer text-xs font-medium text-zinc-700">Ver formato tecnico</summary>
                  <div className="mt-3 space-y-2">
                    <Textarea
                      value={projectForm.galleryAnnotations}
                      onChange={e => setProjectForm({ ...projectForm, galleryAnnotations: e.target.value })}
                      rows={4}
                      placeholder={'/api/media/foto-1.jpg | construccion | vaciado de losa | #obra-gruesa, #estructura\n/api/media/foto-2.jpg | arquitectura | acceso principal | #diseno, #fachada'}
                      className="text-sm font-mono"
                    />
                    <p className="text-xs text-zinc-500">
                      Formato avanzado: <span className="font-mono">url | categoria | texto corto | tags</span>.
                    </p>
                  </div>
                </details>
              </div>
            </div>
            <div className="rounded-xl border border-zinc-200 p-4 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <label className="text-xs font-medium text-zinc-700 flex items-center gap-1"><ImageIcon className="w-3 h-3" /> Galeria mobile</label>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="h-8 px-3 text-xs"
                    onClick={() => void handleProjectRemoteImport('galleryMobile')}
                    disabled={uploadingField === 'import-galleryMobile' || !parseUrlList(projectForm.galleryMobile).some(isRemoteHttpUrl)}
                  >
                    {uploadingField === 'import-galleryMobile' ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Link2 className="mr-1 h-4 w-4" />}
                    Guardar URLs local
                  </Button>
                  <label className="inline-flex items-center gap-2 text-xs text-zinc-600 cursor-pointer">
                    {uploadingField === 'galleryMobile' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                    Subir varias imagenes
                    <input type="file" accept="image/*" multiple className="hidden" onChange={e => void handleProjectUpload(e.target.files, 'galleryMobile')} />
                  </label>
                </div>
              </div>
              <Textarea value={projectForm.galleryMobile} onChange={e => setProjectForm({ ...projectForm, galleryMobile: e.target.value })} rows={4} placeholder="Opcional. Una URL por linea para movil" className="text-sm" />
              <MediaPreviewGrid
                items={parseUrlList(projectForm.galleryMobile).map((url, index) => ({ url, label: `Mobile ${index + 1}` }))}
                emptyLabel="Sin galeria mobile dedicada."
                onRemove={(item) =>
                  setProjectForm((current) => ({
                    ...current,
                    galleryMobile: removeUrlFromList(current.galleryMobile, item.url),
                    galleryMobileAnnotations: removeAnnotationFromList(current.galleryMobileAnnotations, item.url),
                  }))
                }
              />
              <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 space-y-3">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-sm font-medium text-zinc-900">Etiquetas mobile</p>
                    <p className="mt-1 text-xs text-zinc-500">
                      Usa esta version solo cuando mobile requiera textos o categorias diferentes. Detectadas: {projectGalleryMobileAnnotationCount}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    className="text-xs"
                    onClick={() => void handleAssistProjectMediaWithAi('mobile')}
                    disabled={projectMediaAiLoading === 'mobile' || projectGalleryMobileAnnotationDrafts.length === 0}
                  >
                    {projectMediaAiLoading === 'mobile' ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                    Completar con IA
                  </Button>
                </div>
                <ProjectMediaAnnotationList
                  items={projectGalleryMobileAnnotationDrafts}
                  categorySuggestions={projectMediaCategoryOptions}
                  categoryListId="project-gallery-mobile-categories"
                  emptyLabel="Agrega imagenes mobile para activar la edicion guiada."
                  onChange={(url, patch) => setProjectMediaAnnotationValue('mobile', url, patch)}
                  onRemove={(url) =>
                    setProjectForm((current) => ({
                      ...current,
                      galleryMobile: removeUrlFromList(current.galleryMobile, url),
                      galleryMobileAnnotations: removeAnnotationFromList(current.galleryMobileAnnotations, url),
                    }))
                  }
                />
                <details className="rounded-lg border border-dashed border-zinc-200 bg-white px-3 py-3">
                  <summary className="cursor-pointer text-xs font-medium text-zinc-700">Ver formato tecnico</summary>
                  <div className="mt-3 space-y-2">
                    <Textarea
                      value={projectForm.galleryMobileAnnotations}
                      onChange={e => setProjectForm({ ...projectForm, galleryMobileAnnotations: e.target.value })}
                      rows={4}
                      placeholder={'/api/media/foto-mobile-1.jpg | instalaciones | tablero general | #electricidad, #mantenimiento'}
                      className="text-sm font-mono"
                    />
                    <p className="text-xs text-zinc-500">
                      Formato avanzado: <span className="font-mono">url | categoria | texto corto | tags</span>.
                    </p>
                  </div>
                </details>
              </div>
            </div>
            <div className="rounded-xl border border-zinc-200 p-4 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <label className="text-xs font-medium text-zinc-700 flex items-center gap-1"><Video className="w-3 h-3" /> Video del proyecto</label>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="h-8 px-3 text-xs"
                    onClick={() => void handleProjectRemoteImport('videoUrl')}
                    disabled={uploadingField === 'import-videoUrl' || !isRemoteHttpUrl(projectForm.videoUrl)}
                  >
                    {uploadingField === 'import-videoUrl' ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Link2 className="mr-1 h-4 w-4" />}
                    Guardar URL local
                  </Button>
                  <label className="inline-flex items-center gap-2 text-xs text-zinc-600 cursor-pointer">
                    {uploadingField === 'videoUrl' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                    Subir video
                    <input type="file" accept="video/*" className="hidden" onChange={e => void handleProjectUpload(e.target.files, 'videoUrl')} />
                  </label>
                </div>
              </div>
              <Input value={projectForm.videoUrl} onChange={e => setProjectForm({ ...projectForm, videoUrl: e.target.value })} placeholder="/api/media/archivo.mp4 o https://..." className="text-sm" />
              <MediaPreviewGrid
                items={projectForm.videoUrl ? [{ url: projectForm.videoUrl, kind: 'video', label: 'Video principal' }] : []}
                emptyLabel="Aun no hay video."
                onRemove={() => setProjectForm((current) => ({ ...current, videoUrl: '' }))}
              />
            </div>
              </>
            )}
            {projectEditorStep === 'publish' && (
              <>
            <div className="rounded-xl border border-zinc-200 p-4 space-y-3">
              <div>
                <p className="text-sm font-medium text-zinc-900">Salida y visibilidad</p>
                <p className="mt-1 text-xs text-zinc-500">Decide si esta ficha se usa como destacado o como material para portada.</p>
              </div>
              <label className="flex items-center gap-2 text-sm text-zinc-700">
                <input type="checkbox" checked={projectForm.featured} onChange={e => setProjectForm({ ...projectForm, featured: e.target.checked })} />
                Mostrar como destacado
              </label>
              <label className="flex items-center gap-2 text-sm text-zinc-700">
                <input type="checkbox" checked={projectForm.showOnHomepage} onChange={e => setProjectForm({ ...projectForm, showOnHomepage: e.target.checked })} />
                Mostrar imagen en la portada principal
              </label>
              <p className="text-xs text-zinc-500">Cuando esta activo, la home usa automaticamente la imagen desktop en desktop y la mobile en mobile dentro del carrusel aleatorio.</p>
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" className="text-xs" onClick={() => handleAddCurrentProjectDraftToHero('desktop')} disabled={!projectForm.mainImage.trim()}>
                  Desktop a portada
                </Button>
                <Button type="button" variant="outline" className="text-xs" onClick={() => handleAddCurrentProjectDraftToHero('mobile')} disabled={!projectForm.mainImageMobile.trim() && !projectForm.mainImage.trim()}>
                  Mobile a portada
                </Button>
              </div>
              <div className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-600">
                Estado actual: <span className="font-medium text-zinc-800">{projectForm.published ? 'Publicado' : 'Borrador'}</span>
              </div>
            </div>
            <div className="rounded-xl border border-dashed border-zinc-200 px-4 py-3 text-xs text-zinc-500">
              Consejo editorial: usa al menos una portada limpia, una variante mobile y una galeria breve que explique el alcance del proyecto.
            </div>
              </>
            )}
            <p className="text-xs text-zinc-500">Puedes pegar URLs externas o subir archivos. Las subidas quedan guardadas en el volumen del servidor.</p>
          </div>
          <DialogFooter className="border-t border-zinc-200 px-5 py-4 sm:px-6">
            <Button variant="outline" onClick={() => setShowProjectDialog(false)} className="text-sm">{t.admin.cancel}</Button>
            <Button onClick={() => void handleSaveProject(false)} disabled={!projectForm.title || loading || Boolean(uploadingField)} variant="outline" className="text-sm"><Save className="w-4 h-4 mr-1" />{loading ? t.admin.saving : 'Guardar borrador'}</Button>
            <Button onClick={() => void handleSaveProject(true)} disabled={!projectForm.title || loading || Boolean(uploadingField) || !projectPublishValidation.ready} className="bg-zinc-900 hover:bg-zinc-800 text-sm"><Save className="w-4 h-4 mr-1" />{loading ? t.admin.saving : 'Validar y publicar'}</Button>
          </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      {/* Publication Dialog */}
      <Dialog open={showPublicationDialog} onOpenChange={setShowPublicationDialog}>
        <DialogContent hideOverlay showCloseButton={false} className="inset-0 left-0 top-0 h-[100dvh] w-[100vw] max-w-none translate-x-0 translate-y-0 rounded-none border-0 p-0 shadow-none data-[state=open]:zoom-in-100 data-[state=closed]:zoom-out-100 sm:max-w-none">
          <div className="flex h-full flex-col bg-white">
          <DialogHeader className="border-b border-zinc-200 px-5 py-4 sm:px-6">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <DialogTitle>{editingPublication ? 'Editar pagina' : 'Nueva pagina'}</DialogTitle>
              <p className="text-xs text-zinc-500">
                {publicationHrefPreview}
              </p>
            </div>
          </DialogHeader>
          <div className="max-h-[calc(100dvh-144px)] overflow-x-hidden overflow-y-auto px-5 py-4 pr-4 sm:px-6">
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 space-y-3">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-sm font-medium text-zinc-900">Estructura editorial y ruta publica</p>
                  <p className="mt-1 text-xs text-zinc-500">
                    La pagina se publicara en <span className="font-mono text-zinc-700">{publicationHrefPreview}</span>. Usa una portada clara, resumen corto, contenido estructurado y SEO orientado al servicio o a la empresa.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button type="button" variant="outline" className="text-xs" onClick={() => handleApplyPublicationBlueprint('studio')}>
                    Plantilla Nosotros
                  </Button>
                  <Button type="button" variant="outline" className="text-xs" onClick={() => handleApplyPublicationBlueprint('services')}>
                    Plantilla Servicios
                  </Button>
                  <Button type="button" variant="outline" className="text-xs" onClick={() => handleApplyPublicationBlueprint('contact')}>
                    Plantilla Contacto
                  </Button>
                  <Button type="button" variant="outline" className="text-xs" onClick={() => handleApplyPublicationBlueprint('quote')}>
                    Plantilla Cotizacion
                  </Button>
                  <Button type="button" className="bg-zinc-900 text-xs hover:bg-zinc-800" onClick={() => void handleAssistPublicationWithAi()} disabled={publicationAiLoading}>
                    {publicationAiLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                    Mejorar con IA
                  </Button>
                </div>
              </div>
              {publicationBlueprint ? (
                <div className="rounded-lg border border-zinc-200 bg-white px-3 py-3 text-xs leading-6 text-zinc-600">
                  <p className="font-medium text-zinc-800">
                    {publicationKind === 'studio'
                      ? 'Guia para Nosotros'
                      : publicationKind === 'services'
                        ? 'Guia para Servicios'
                        : publicationKind === 'quote'
                          ? 'Guia para Cotizacion'
                          : 'Guia para Contacto'}
                  </p>
                  <p className="mt-1">
                    {publicationKind === 'studio'
                      ? 'Formatos utiles: `Nombre | Cargo | /foto.jpg | descripcion | link` para staff, `Partner | link | descripcion | /logo.jpg` para aliados y `Titulo | https://... | nota` para referencias. Las fotos de grupo pueden ir en `## Fotos de grupo`, una URL por linea.'
                      : publicationKind === 'services'
                        ? 'Usa secciones `## Construccion`, `## Consultoria`, `## Ingenierias`, `## Supervision y fiscalizacion`, `## Proceso` y `## Referencias`. En `## Proceso` puedes usar `Paso | descripcion`.'
                        : publicationKind === 'quote'
                          ? 'Usa secciones `## Introduccion`, `## Alcance`, `## Proceso` y `## Referencias`. En referencias puedes usar `Titulo | https://... | nota`.'
                        : 'Usa secciones `## Introduccion`, `## Cobertura`, `## Nota del formulario` y `## Referencias`. Las referencias pueden ir como `Titulo | https://... | nota`.'}
                  </p>
                </div>
              ) : null}
            </div>
            <div>
              <label className="text-xs font-medium text-zinc-700 mb-1 block">Título *</label>
              <Input value={publicationForm.title} onChange={e => setPublicationForm({ ...publicationForm, title: e.target.value, slug: buildSlug(e.target.value) })} className="text-sm" />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-medium text-zinc-700 mb-1 block">Titulo EN</label>
                <Input value={publicationForm.titleEn} onChange={e => setPublicationForm({ ...publicationForm, titleEn: e.target.value })} className="text-sm" />
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-700 mb-1 block">Titulo PT</label>
                <Input value={publicationForm.titlePt} onChange={e => setPublicationForm({ ...publicationForm, titlePt: e.target.value })} className="text-sm" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-zinc-700 mb-1 block">Slug</label>
                <Input value={publicationForm.slug} onChange={e => setPublicationForm({ ...publicationForm, slug: buildSlug(e.target.value) })} className="text-sm" />
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-700 mb-1 block">Tipo</label>
                <select value={publicationForm.category} onChange={e => setPublicationForm({ ...publicationForm, category: e.target.value })} className="w-full h-9 px-3 border rounded-md text-sm">
                  <option value="informacion">Informacion</option>
                  <option value="noticias">Noticias</option>
                  <option value="servicio">Servicio</option>
                </select>
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-zinc-700 mb-1 block">Resumen</label>
              <Textarea value={publicationForm.excerpt} onChange={e => setPublicationForm({ ...publicationForm, excerpt: e.target.value })} rows={2} className="text-sm" />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-medium text-zinc-700 mb-1 block">Resumen EN</label>
                <Textarea value={publicationForm.excerptEn} onChange={e => setPublicationForm({ ...publicationForm, excerptEn: e.target.value })} rows={2} className="text-sm" />
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-700 mb-1 block">Resumen PT</label>
                <Textarea value={publicationForm.excerptPt} onChange={e => setPublicationForm({ ...publicationForm, excerptPt: e.target.value })} rows={2} className="text-sm" />
              </div>
            </div>
            <div className="rounded-xl border border-zinc-200 p-4 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <label className="text-xs font-medium text-zinc-700 mb-1 block">Imagen</label>
                <label className="inline-flex items-center gap-2 text-xs text-zinc-600 cursor-pointer">
                  {uploadingField === 'publicationImage' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                  Subir imagen
                  <input type="file" accept="image/*" className="hidden" onChange={e => void handlePublicationImageUpload(e.target.files)} />
                </label>
              </div>
              <Input value={publicationForm.image} onChange={e => setPublicationForm({ ...publicationForm, image: e.target.value })} className="text-sm" />
              <MediaPreviewGrid
                items={publicationForm.image ? [{ url: publicationForm.image, label: 'Imagen de pagina' }] : []}
                emptyLabel="Aun no hay imagen para esta pagina."
                onRemove={() => setPublicationForm((current) => ({ ...current, image: '' }))}
              />
              <p className="text-xs text-zinc-500">
                En `Nosotros` esta imagen puede ser la foto institucional o de grupo. En `Servicios` conviene una portada limpia alineada al servicio principal.
              </p>
            </div>
            <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-4 space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-medium text-sky-950">Preparar imagen publicada</p>
                  <p className="mt-1 text-xs text-sky-800">
                    Genera una version mas limpia y ligera para la pagina. La variante mobile queda lista para reutilizar en portada u otras publicaciones.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => void handlePreparePublicationImage()}
                  disabled={publicationImageAssistLoading || !publicationForm.image.trim()}
                  className="border-sky-200 bg-white text-sky-900 hover:bg-sky-100"
                >
                  {publicationImageAssistLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ImageIcon className="mr-2 h-4 w-4" />}
                  {publicationImageAssistLoading ? 'Preparando...' : 'Preparar variantes'}
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {(['enhanced', 'editorial', 'monochrome', 'original'] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setPublicationImageTreatment(option)}
                    className={`rounded-full border px-3 py-1.5 text-xs transition-colors ${
                      publicationImageTreatment === option
                        ? 'border-sky-600 bg-sky-600 text-white'
                        : 'border-sky-200 bg-white text-sky-900 hover:bg-sky-100'
                    }`}
                  >
                    {option === 'enhanced' ? 'Mejorada' : option === 'editorial' ? 'Editorial' : option === 'monochrome' ? 'Monocromo' : 'Original'}
                  </button>
                ))}
              </div>
              {publicationImageVariants ? (
                <div className="space-y-4">
                  <MediaPreviewGrid
                    items={[
                      { url: publicationImageVariants.desktop.url, label: `Desktop ${publicationImageVariants.desktop.width}x${publicationImageVariants.desktop.height}` },
                      { url: publicationImageVariants.mobile.url, label: `Mobile ${publicationImageVariants.mobile.width}x${publicationImageVariants.mobile.height}` },
                    ]}
                  />
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      className="text-xs"
                      onClick={() => setPublicationForm((current) => ({ ...current, image: publicationImageVariants.desktop.url }))}
                    >
                      Usar desktop en pagina
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      className="text-xs"
                      onClick={() => navigator.clipboard.writeText(publicationImageVariants.mobile.url).then(() => toast.success('URL mobile copiada'))}
                    >
                      Copiar URL mobile
                    </Button>
                  </div>
                </div>
              ) : null}
            </div>
            {publicationBlueprint ? (
              <div className="rounded-xl border border-zinc-200 p-4 space-y-4">
                <div>
                  <p className="text-sm font-medium text-zinc-900">Editor guiado por secciones</p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Edita la pagina por bloques. El contenido completo se reconstruye automaticamente sin obligarte a trabajar sobre un texto largo.
                  </p>
                </div>
                {publicationGuidedSections.map((section) => (
                  <div key={section.key} className="rounded-lg border border-zinc-200 bg-zinc-50/70 p-3">
                    <div className="mb-2">
                      <p className="text-xs font-medium text-zinc-800">{section.title}</p>
                      <p className="mt-1 text-[11px] leading-5 text-zinc-500">{section.help}</p>
                    </div>
                    {publicationKind === 'studio' && section.key === 'team' ? (
                      <EditorialItemListEditor
                        items={parseEditorialItemDrafts(section.body)}
                        titlePlaceholder="Especialidad o area"
                        descriptionPlaceholder="Describe el rol, alcance o capacidad tecnica."
                        addLabel="Agregar especialidad"
                        onChange={(items) =>
                          setPublicationForm((current) => ({
                            ...current,
                            content: updateGuidedPublicationSectionContent(current.content, publicationKind, section.key, serializeEditorialItemDrafts(items, false)),
                          }))
                        }
                      />
                    ) : publicationKind === 'studio' && (section.key === 'staff' || section.key === 'partners') ? (
                      <EditorialProfileListEditor
                        items={parseEditorialProfileDrafts(section.body)}
                        addLabel={section.key === 'staff' ? 'Agregar persona' : 'Agregar partner'}
                        titlePlaceholder={section.key === 'staff' ? 'Nombre y apellido' : 'Nombre del partner'}
                        subtitlePlaceholder={section.key === 'staff' ? 'Cargo o rol' : 'Especialidad'}
                        descriptionPlaceholder={section.key === 'staff' ? 'Perfil breve y rol dentro de la empresa.' : 'Describe el aporte o especialidad del partner.'}
                        imagePlaceholder={section.key === 'staff' ? '/api/media/staff-01.jpg' : '/api/media/partner-logo.jpg'}
                        hrefPlaceholder={section.key === 'staff' ? 'https://linkedin.com/...' : 'https://partner.com'}
                        onChange={(items) =>
                          setPublicationForm((current) => ({
                            ...current,
                            content: updateGuidedPublicationSectionContent(current.content, publicationKind, section.key, serializeEditorialProfileDrafts(items)),
                          }))
                        }
                      />
                    ) : publicationKind === 'studio' && section.key === 'group-photos' ? (
                      <EditorialMediaUrlListEditor
                        urls={parseEditorialMediaUrls(section.body)}
                        addLabel="Agregar foto"
                        placeholder="/api/media/equipo-01.jpg"
                        onChange={(urls) =>
                          setPublicationForm((current) => ({
                            ...current,
                            content: updateGuidedPublicationSectionContent(current.content, publicationKind, section.key, urls.filter(Boolean).join('\n')),
                          }))
                        }
                      />
                    ) : (publicationKind === 'studio' || publicationKind === 'services' || publicationKind === 'contact' || publicationKind === 'quote') && section.key === 'references' ? (
                      <EditorialItemListEditor
                        items={parseEditorialItemDrafts(section.body)}
                        allowHref
                        titlePlaceholder="Titulo de la referencia"
                        hrefPlaceholder="https://..."
                        descriptionPlaceholder="Nota corta o contexto de este enlace."
                        addLabel="Agregar referencia"
                        onChange={(items) =>
                          setPublicationForm((current) => ({
                            ...current,
                            content: updateGuidedPublicationSectionContent(current.content, publicationKind, section.key, serializeEditorialItemDrafts(items, true)),
                          }))
                        }
                      />
                    ) : publicationKind === 'services' && section.key === 'workflow' ? (
                      <EditorialItemListEditor
                        items={parseEditorialItemDrafts(section.body)}
                        titlePlaceholder="Paso"
                        descriptionPlaceholder="Describe brevemente esta etapa."
                        addLabel="Agregar paso"
                        onChange={(items) =>
                          setPublicationForm((current) => ({
                            ...current,
                            content: updateGuidedPublicationSectionContent(current.content, publicationKind, section.key, serializeEditorialItemDrafts(items, false)),
                          }))
                        }
                      />
                    ) : (
                      <Textarea
                        value={section.body}
                        onChange={(event) =>
                          setPublicationForm((current) => ({
                            ...current,
                            content:
                              publicationKind === 'generic'
                                ? current.content
                                : updateGuidedPublicationSectionContent(current.content, publicationKind, section.key, event.target.value),
                          }))
                        }
                        rows={section.rows || 4}
                        placeholder={section.placeholder}
                        className="text-sm"
                      />
                    )}
                  </div>
                ))}
                <div className="rounded-lg border border-dashed border-zinc-200 bg-white px-3 py-3">
                  <p className="text-xs font-medium text-zinc-800">Secciones adicionales</p>
                  <p className="mt-1 text-[11px] leading-5 text-zinc-500">
                    Si necesitas bloques especiales fuera de la estructura principal, puedes mantenerlos aqui en formato libre con sus encabezados.
                  </p>
                  <Textarea
                    value={publicationAdditionalContent}
                    onChange={(event) =>
                      setPublicationForm((current) => ({
                        ...current,
                        content:
                          publicationKind === 'generic'
                            ? current.content
                            : updateGuidedPublicationAdditionalContent(current.content, publicationKind, event.target.value),
                      }))
                    }
                    rows={5}
                    placeholder={'## Cobertura\nDescribe una seccion adicional aqui.\n\n## Otra seccion\nPuedes conservar bloques especiales sin perder la estructura guiada.'}
                    className="mt-3 text-sm"
                  />
                </div>
                <details className="rounded-lg border border-dashed border-zinc-200 bg-white px-3 py-3">
                  <summary className="cursor-pointer text-xs font-medium text-zinc-700">Ver contenido completo</summary>
                  <Textarea
                    value={publicationForm.content}
                    onChange={e => setPublicationForm({ ...publicationForm, content: e.target.value })}
                    rows={8}
                    className="mt-3 text-sm"
                  />
                </details>
              </div>
            ) : (
              <div>
                <label className="text-xs font-medium text-zinc-700 mb-1 block">Contenido</label>
                <Textarea value={publicationForm.content} onChange={e => setPublicationForm({ ...publicationForm, content: e.target.value })} rows={7} className="text-sm" />
              </div>
            )}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-medium text-zinc-700 mb-1 block">Contenido EN</label>
                <Textarea value={publicationForm.contentEn} onChange={e => setPublicationForm({ ...publicationForm, contentEn: e.target.value })} rows={7} className="text-sm" />
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-700 mb-1 block">Contenido PT</label>
                <Textarea value={publicationForm.contentPt} onChange={e => setPublicationForm({ ...publicationForm, contentPt: e.target.value })} rows={7} className="text-sm" />
              </div>
            </div>
            <div className="rounded-xl border border-dashed border-zinc-200 px-4 py-3 text-xs text-zinc-500">
              SEO practico: usa un titulo claro de hasta 60 caracteres, descripcion de 140 a 155 caracteres, keywords reales del servicio o de la empresa y una portada coherente con la URL publica. Para `Nosotros`, prioriza marca, trayectoria y equipo. Para `Servicios`, prioriza servicio + especialidad + ciudad o sector cuando aplique.
            </div>
            <div className="rounded-xl border border-zinc-200 p-4 space-y-3">
              <div>
                <h3 className="text-sm font-medium text-zinc-900">SEO de la pagina</h3>
                <p className="mt-1 text-xs text-zinc-500">Estos campos alimentan Google, redes sociales, buscadores y robots.</p>
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-700 mb-1 block">Titulo SEO</label>
                <Input value={publicationForm.seoTitle} onChange={e => setPublicationForm({ ...publicationForm, seoTitle: e.target.value })} className="text-sm" />
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-700 mb-1 block">Descripcion SEO</label>
                <Textarea value={publicationForm.seoDescription} onChange={e => setPublicationForm({ ...publicationForm, seoDescription: e.target.value })} rows={3} className="text-sm" />
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-700 mb-1 block">Palabras clave SEO</label>
                <Input value={publicationForm.seoKeywords} onChange={e => setPublicationForm({ ...publicationForm, seoKeywords: e.target.value })} className="text-sm" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex items-center gap-2 text-sm text-zinc-700">
                <input type="checkbox" checked={publicationForm.showInMenu} onChange={e => setPublicationForm({ ...publicationForm, showInMenu: e.target.checked })} />
                Mostrar en menu
              </label>
              <div className="text-xs text-zinc-500 flex items-center">
                Estado actual: <span className="ml-1 font-medium text-zinc-700">{publicationForm.published ? 'Publicado' : 'Borrador'}</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-zinc-700 mb-1 block">Orden en menu</label>
                <Input value={publicationForm.menuOrder} onChange={e => setPublicationForm({ ...publicationForm, menuOrder: e.target.value })} type="number" className="text-sm" />
              </div>
            </div>
          </div>
          <DialogFooter className="border-t border-zinc-200 px-5 py-4 sm:px-6">
            <Button variant="outline" onClick={() => setShowPublicationDialog(false)} className="text-sm">{t.admin.cancel}</Button>
            <Button onClick={() => void handleSavePublication(false)} disabled={!publicationForm.title || loading || Boolean(uploadingField)} variant="outline" className="text-sm"><Save className="w-4 h-4 mr-1" />{loading ? t.admin.saving : 'Guardar borrador'}</Button>
            <Button onClick={() => void handleSavePublication(true)} disabled={!publicationForm.title || loading || Boolean(uploadingField)} className="bg-zinc-900 hover:bg-zinc-800 text-sm"><Save className="w-4 h-4 mr-1" />{loading ? t.admin.saving : 'Guardar y publicar'}</Button>
          </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

type MigrationImportSummary = {
  exportedAt: string | null
  tables: Record<string, number>
  mediaFiles: number
}

type BackupListItem = {
  id: string
  status: 'generating' | 'ready' | 'error'
  createdAt: string
  size?: number
  mediaCount?: number
  includeAnalytics?: boolean
  error?: string
}

function MigrationSection() {
  const [generating, setGenerating] = useState(false)
  const [includeAnalytics, setIncludeAnalytics] = useState(true)
  const [backups, setBackups] = useState<BackupListItem[]>([])
  const [backupsLoaded, setBackupsLoaded] = useState(false)
  const [importFile, setImportFile] = useState<File | null>(null)
  const [importing, setImporting] = useState(false)
  const [importProgress, setImportProgress] = useState<number | null>(null)
  const [confirmImport, setConfirmImport] = useState(false)
  const [importSummary, setImportSummary] = useState<MigrationImportSummary | null>(null)

  const refreshBackups = useCallback(async () => {
    try {
      const response = await fetch('/api/admin/backup/list')
      const data = await response.json().catch(() => null)

      if (response.ok && Array.isArray(data?.backups)) {
        setBackups(data.backups as BackupListItem[])
      }
    } catch {
      // La lista se reintenta en el siguiente refresco
    } finally {
      setBackupsLoaded(true)
    }
  }, [])

  useEffect(() => {
    void refreshBackups()
  }, [refreshBackups])

  // Mientras haya un backup generándose, refresca la lista cada 4 segundos.
  useEffect(() => {
    if (!backups.some((backup) => backup.status === 'generating')) {
      return
    }

    const interval = window.setInterval(() => void refreshBackups(), 4000)
    return () => window.clearInterval(interval)
  }, [backups, refreshBackups])

  const handleGenerate = async () => {
    setGenerating(true)

    try {
      const response = await fetch('/api/admin/backup/prepare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ includeAnalytics }),
      })

      const data = await response.json().catch(() => null)

      if (!response.ok) {
        throw new Error(data?.error || 'Error al iniciar la generación del backup')
      }

      toast.success('Generación iniciada. El backup aparecerá en la lista como "Listo" en unos momentos.')
      await refreshBackups()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Error al iniciar la generación del backup')
    } finally {
      setGenerating(false)
    }
  }

  const handleDeleteBackup = async (id: string) => {
    try {
      const response = await fetch(`/api/admin/backup/file?id=${encodeURIComponent(id)}`, { method: 'DELETE' })

      if (!response.ok) {
        const data = await response.json().catch(() => null)
        throw new Error(data?.error || 'Error al eliminar el backup')
      }

      toast.success('Backup eliminado.')
      await refreshBackups()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Error al eliminar el backup')
    }
  }

  const formatSize = (size?: number) => {
    if (!size && size !== 0) {
      return '—'
    }

    return size >= 1024 * 1024
      ? `${(size / (1024 * 1024)).toFixed(1)} MB`
      : `${Math.max(1, Math.round(size / 1024))} KB`
  }

  const handleImport = async () => {
    if (!importFile) {
      return
    }

    setImporting(true)
    setImportSummary(null)
    setImportProgress(0)

    try {
      // Subida por fragmentos: peticiones cortas que atraviesan los límites
      // del proxy, con reintentos automáticos por fragmento.
      const startResponse = await fetch('/api/admin/backup/import/start', { method: 'POST' })
      const startData = await startResponse.json().catch(() => null)

      if (!startResponse.ok || !startData?.id) {
        throw new Error(startData?.error || 'No se pudo iniciar la subida del backup')
      }

      const uploadId = startData.id as string
      const chunkSize = 8 * 1024 * 1024

      for (let offset = 0; offset < importFile.size; offset += chunkSize) {
        const chunk = importFile.slice(offset, offset + chunkSize)
        let uploaded = false
        let lastError: Error | null = null

        for (let attempt = 0; attempt < 3 && !uploaded; attempt++) {
          try {
            const response = await fetch(
              `/api/admin/backup/import/chunk?id=${encodeURIComponent(uploadId)}&offset=${offset}`,
              { method: 'POST', body: chunk },
            )
            const data = await response.json().catch(() => null)

            if (!response.ok) {
              throw new Error(data?.error || 'Error subiendo un fragmento del backup')
            }

            uploaded = true
          } catch (error) {
            lastError = error instanceof Error ? error : new Error('Error subiendo un fragmento del backup')
            await new Promise((resolve) => window.setTimeout(resolve, 1500 * (attempt + 1)))
          }
        }

        if (!uploaded) {
          throw lastError ?? new Error('Error subiendo un fragmento del backup')
        }

        setImportProgress(Math.min(99, Math.round(((offset + chunkSize) / importFile.size) * 100)))
      }

      setImportProgress(100)

      const finishResponse = await fetch(
        `/api/admin/backup/import/finish?id=${encodeURIComponent(uploadId)}`,
        { method: 'POST' },
      )
      const finishData = await finishResponse.json().catch(() => null)

      if (!finishResponse.ok) {
        throw new Error(finishData?.error || 'Error al restaurar el backup')
      }

      setImportSummary(finishData as MigrationImportSummary)
      setImportFile(null)
      setConfirmImport(false)
      toast.success('Backup restaurado correctamente. Recarga la página para ver los datos.')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Error al importar el backup')
    } finally {
      setImporting(false)
      setImportProgress(null)
    }
  }

  const totalRestoredRows = importSummary
    ? Object.values(importSummary.tables).reduce((sum, count) => sum + count, 0)
    : 0

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-base font-light">Migración y backups</h2>
        <p className="text-xs text-zinc-500 mt-1">
          Exporta todo el contenido del portal (base de datos + imágenes y videos subidos) en un solo archivo, y restáuralo en otra instancia para migrar de servidor.
        </p>
      </div>

      <div className="rounded-2xl border border-zinc-200 p-4 space-y-4">
        <div className="flex items-start gap-3">
          <DatabaseBackup className="mt-0.5 h-5 w-5 text-zinc-500" />
          <div>
            <h3 className="text-sm font-medium text-zinc-900">Generar backup</h3>
            <p className="mt-1 text-xs text-zinc-500">
              Crea un archivo <code>.tar</code> con todas las tablas (proyectos, publicaciones, CRM, configuración, usuarios) y los archivos de la carpeta de medios. El backup se genera en el servidor y luego lo descargas desde la lista.
            </p>
          </div>
        </div>
        <label className="flex items-center gap-2 text-xs text-zinc-600">
          <input
            type="checkbox"
            checked={includeAnalytics}
            onChange={(event) => setIncludeAnalytics(event.target.checked)}
            className="h-3.5 w-3.5 rounded border-zinc-300"
          />
          Incluir datos de analítica (sesiones de visitantes, eventos y logs de automatización)
        </label>
        <Button onClick={() => void handleGenerate()} disabled={generating} className="bg-zinc-900 hover:bg-zinc-800 text-sm">
          {generating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}
          {generating ? 'Iniciando…' : 'Generar backup'}
        </Button>
      </div>

      <div className="rounded-2xl border border-zinc-200 p-4 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-sm font-medium text-zinc-900">Backups disponibles</h3>
          <button type="button" onClick={() => void refreshBackups()} className="rounded-full border border-zinc-200 px-3 py-1 text-[11px] text-zinc-600 hover:bg-zinc-50">
            <RefreshCw className="mr-1 inline h-3 w-3" />
            Actualizar
          </button>
        </div>
        <p className="text-xs text-zinc-500">Los backups se conservan 24 horas en el servidor. La descarga es reanudable si se corta la conexión.</p>
        {!backupsLoaded && <p className="py-4 text-center text-sm text-zinc-500">Cargando…</p>}
        {backupsLoaded && backups.length === 0 && (
          <p className="py-4 text-center text-sm text-zinc-500">No hay backups generados. Usa &quot;Generar backup&quot; para crear el primero.</p>
        )}
        <div className="space-y-2">
          {backups.map((backup) => (
            <div key={backup.id} className="flex flex-col gap-2 rounded-xl border border-zinc-200 bg-white p-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="text-sm text-zinc-900">
                  {new Date(backup.createdAt).toLocaleString()}
                  {backup.includeAnalytics === false && <span className="ml-2 text-[11px] text-zinc-400">sin analítica</span>}
                </p>
                <p className="mt-0.5 text-xs text-zinc-500">
                  {backup.status === 'generating' && (
                    <span className="inline-flex items-center gap-1 text-amber-600"><Loader2 className="h-3 w-3 animate-spin" /> Generando…</span>
                  )}
                  {backup.status === 'ready' && (
                    <span className="inline-flex items-center gap-1 text-emerald-600"><CheckCircle2 className="h-3 w-3" /> Listo · {formatSize(backup.size)}{typeof backup.mediaCount === 'number' ? ` · ${backup.mediaCount} archivos de medios` : ''}</span>
                  )}
                  {backup.status === 'error' && (
                    <span className="inline-flex items-center gap-1 text-red-600"><XCircle className="h-3 w-3" /> Error: {backup.error || 'desconocido'}</span>
                  )}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {backup.status === 'ready' && (
                  <a
                    href={`/api/admin/backup/file?id=${encodeURIComponent(backup.id)}`}
                    download={`ssa-portal-backup-${backup.id}.tar`}
                    className="inline-flex items-center rounded-full bg-zinc-900 px-3 py-1.5 text-xs text-white hover:bg-zinc-800"
                  >
                    <Upload className="mr-1 h-3.5 w-3.5 rotate-180" />
                    Descargar
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => void handleDeleteBackup(backup.id)}
                  disabled={backup.status === 'generating'}
                  className="inline-flex items-center rounded-full border border-zinc-200 px-3 py-1.5 text-xs text-zinc-600 hover:bg-zinc-50 disabled:opacity-40"
                >
                  <Trash2 className="mr-1 h-3.5 w-3.5" />
                  Eliminar
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4 space-y-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 text-amber-600" />
          <div>
            <h3 className="text-sm font-medium text-zinc-900">Restaurar backup</h3>
            <p className="mt-1 text-xs text-zinc-600">
              Sube un backup generado por otra instancia del portal. <strong>Esta acción reemplaza TODOS los datos actuales</strong> (incluidos los usuarios del panel) por los del backup. Los archivos de medios se agregan sin borrar los existentes.
            </p>
          </div>
        </div>
        <input
          type="file"
          accept=".tar,application/x-tar"
          onChange={(event) => {
            setImportFile(event.target.files?.[0] ?? null)
            setConfirmImport(false)
            setImportSummary(null)
          }}
          className="block w-full text-xs text-zinc-600 file:mr-3 file:rounded-full file:border-0 file:bg-zinc-900 file:px-4 file:py-2 file:text-xs file:text-white hover:file:bg-zinc-800"
        />
        {importFile && (
          <div className="space-y-3">
            <p className="text-xs text-zinc-600">
              Archivo seleccionado: <strong>{importFile.name}</strong> ({(importFile.size / (1024 * 1024)).toFixed(1)} MB)
            </p>
            <label className="flex items-center gap-2 text-xs text-zinc-700">
              <input
                type="checkbox"
                checked={confirmImport}
                onChange={(event) => setConfirmImport(event.target.checked)}
                className="h-3.5 w-3.5 rounded border-zinc-300"
              />
              Entiendo que se reemplazarán todos los datos actuales de esta instancia.
            </label>
            <Button
              onClick={() => void handleImport()}
              disabled={!confirmImport || importing}
              className="bg-amber-600 hover:bg-amber-700 text-sm"
            >
              {importing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}
              {importing
                ? importProgress !== null && importProgress < 100
                  ? `Subiendo… ${importProgress}%`
                  : 'Restaurando…'
                : 'Restaurar backup'}
            </Button>
          </div>
        )}
        {importSummary && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
            <p className="flex items-center gap-1.5 font-medium">
              <CheckCircle2 className="h-4 w-4" /> Restauración completada
            </p>
            <p className="mt-1">
              {totalRestoredRows} registros restaurados en {Object.keys(importSummary.tables).length} tablas · {importSummary.mediaFiles} archivos de medios
              {importSummary.exportedAt ? ` · backup del ${new Date(importSummary.exportedAt).toLocaleString()}` : ''}
            </p>
            <p className="mt-1 text-emerald-700">Recarga la página (o vuelve a iniciar sesión si cambiaron los usuarios).</p>
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-zinc-200 p-4 text-xs text-zinc-500 space-y-2">
        <p className="font-medium text-zinc-700">Cómo migrar de servidor</p>
        <ol className="list-decimal space-y-1 pl-4">
          <li>En el servidor actual: descarga el backup desde esta pestaña.</li>
          <li>En el servidor nuevo: despliega la aplicación (misma versión) y configura <code>ADMIN_PASSWORD</code>.</li>
          <li>Ingresa al panel del servidor nuevo y restaura el backup aquí.</li>
          <li>Verifica proyectos, imágenes y configuración; luego apunta el dominio al servidor nuevo.</li>
        </ol>
      </div>
    </div>
  )
}
