'use client'
import { useEffect, useState } from 'react'

export interface PublicStoreSettings {
  phone: string
  whatsappNumber: string
  email: string
  instagram: string
  youtube: string
  gstNumber: string
  shippingStandardDays: string
  shippingExpressDays: string
  shippingStandardFee: number
  shippingExpressFee: number
  shippingFreeAbove: number
  codEnabled: boolean
  razorpayMode: 'test' | 'live'
}

export const DEFAULT_PUBLIC_SETTINGS: PublicStoreSettings = {
  phone: '6374966736',
  whatsappNumber: '916374966736',
  email: 'drstraders07@gmail.com',
  instagram: '@drs_traders',
  youtube: 'https://www.youtube.com/channel/UChvSGREGzy5vEmlvnyPoWmg',
  gstNumber: '33HVZPM3036F1Z7',
  shippingStandardDays: '5-7',
  shippingExpressDays: '2-3',
  shippingStandardFee: 79,
  shippingExpressFee: 149,
  shippingFreeAbove: 999,
  codEnabled: true,
  razorpayMode: 'test',
}

let inflightFetch: Promise<PublicStoreSettings> | null = null

function fetchPublicSettingsOnce(): Promise<PublicStoreSettings> {
  if (!inflightFetch) {
    inflightFetch = fetch('/api/settings/public', { cache: 'no-store' })
      .then(async (res) => {
        if (!res.ok) return DEFAULT_PUBLIC_SETTINGS
        const data = await res.json().catch(() => ({}))
        return data.settings ? { ...DEFAULT_PUBLIC_SETTINGS, ...data.settings } : DEFAULT_PUBLIC_SETTINGS
      })
      .catch(() => DEFAULT_PUBLIC_SETTINGS)
      .finally(() => {
        inflightFetch = null
      })
  }
  return inflightFetch
}

export function usePublicSettings() {
  const [settings, setSettings] = useState<PublicStoreSettings>(DEFAULT_PUBLIC_SETTINGS)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    let cancelled = false
    fetchPublicSettingsOnce().then((next) => {
      if (!cancelled) {
        setSettings(next)
        setLoaded(true)
      }
    })
    return () => {
      cancelled = true
    }
  }, [])

  return { settings, loaded }
}

export function formatIndianPhoneDisplay(phone: string): string {
  const digits = phone.replace(/[^0-9]/g, '')
  if (digits.length === 10) return `+91 ${digits}`
  if (digits.length === 12 && digits.startsWith('91')) return `+91 ${digits.slice(2)}`
  return phone.startsWith('+') ? phone : `+91 ${digits || '6374966736'}`
}

export function instagramHref(handleOrUrl: string): string {
  const trimmed = handleOrUrl.trim()
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) return trimmed
  const handle = trimmed.replace(/^@/, '')
  return `https://instagram.com/${handle || 'drs_traders'}`
}
