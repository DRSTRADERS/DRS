'use client'
import { useState, useEffect } from 'react'
import { 
  Loader2, 
  Save, 
  Store, 
  Truck, 
  CreditCard, 
  MessageSquare, 
  Check, 
  Phone, 
  Mail, 
  Instagram, 
  Youtube, 
  FileText,
  ShieldCheck,
  Sparkles,
  Search,
  Globe,
  ExternalLink,
  Copy,
  KeyRound,
  Smartphone,
  AlertCircle
} from 'lucide-react'

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Record<string, string>>({})
  const [envStatus, setEnvStatus] = useState<{
    emailConfigured?: boolean
    smsConfigured?: boolean
    whatsappConfigured?: boolean
    googleConfigured?: boolean
  }>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [copiedUri, setCopiedUri] = useState(false)

  const copyRedirectUri = async () => {
    try {
      await navigator.clipboard.writeText('https://www.drstraders.in/api/auth/callback/google')
      setCopiedUri(true)
      setTimeout(() => setCopiedUri(false), 2500)
    } catch {}
  }

  const scrollToSetup = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  useEffect(() => {
    fetch('/api/settings', { cache: 'no-store' })
      .then(r => r.json())
      .then(d => {
        setSettings(d.settings || {})
        setEnvStatus(d.envStatus || {})
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const save = async () => {
    setSaving(true)
    setSaveError(null)
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      })
      const data = await res.json().catch(() => null)
      if (res.ok) {
        setSaved(true)
        setTimeout(() => setSaved(false), 3000)
      } else {
        setSaveError(data?.error || 'Failed to save store settings. Please try again.')
      }
    } catch (e: any) {
      console.error(e)
      setSaveError(e?.message || 'Network error while saving settings.')
    } finally {
      setSaving(false)
    }
  }

  const S = (key: string) => ({
    value: settings[key] || '',
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setSettings(prev => ({ ...prev, [key]: e.target.value })),
  })

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-80 gap-3">
        <div className="w-12 h-12 rounded-2xl bg-purple-100 flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-purple-700" />
        </div>
        <p className="text-sm font-medium text-gray-500">Loading store settings...</p>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-16">
      {/* Top Header & Save Dock */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white/70 backdrop-blur-xl border border-white/80 rounded-3xl p-6 shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-purple-700 bg-purple-100/70 px-2.5 py-0.5 rounded-full">
              System & Operations
            </span>
            <span className="text-xs text-gray-500 font-medium">· Global Configuration</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-gray-900">
            Store Settings
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            Manage your store contact information, shipping rates, payment gateways, and automated notifications.
          </p>
          {saveError && (
            <div className="mt-3 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{saveError}</span>
            </div>
          )}
        </div>

        <button
          onClick={save}
          disabled={saving}
          className={`flex items-center justify-center gap-2 px-6 py-3 rounded-2xl font-bold text-sm text-white shadow-lg transition-all duration-300 ${
            saved
              ? 'bg-emerald-600 shadow-emerald-600/30'
              : 'saree-gradient shadow-fuchsia-600/25 hover:shadow-xl hover:shadow-fuchsia-600/35 hover:-translate-y-0.5 active:translate-y-0'
          }`}
        >
          {saving ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Saving Changes...</span>
            </>
          ) : saved ? (
            <>
              <Check className="w-4 h-4" />
              <span>Settings Saved!</span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>Save Changes</span>
            </>
          )}
        </button>
      </div>

      {/* Beginner 1-Click Guided Setup Checklist (OTP & Google Login) */}
      <div className="rounded-3xl bg-gradient-to-br from-[#2a0a38] via-[#1c092d] to-[#08241b] text-white p-6 sm:p-7 shadow-xl border border-amber-300/25 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/35 text-amber-200 text-[11px] font-bold uppercase tracking-wider mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Beginner Quick-Setup Checklist</span>
            </div>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
              Activate Live SMS OTP, WhatsApp OTP &amp; Google Sign-In in 2 Minutes
            </h3>
            <p className="text-xs text-stone-300 mt-1 max-w-2xl leading-relaxed">
              Your website code is already 100% wired up. Just paste your private API key below and click <strong className="text-amber-300">Save Changes</strong> — works immediately with no coding or server restart required.
            </p>
          </div>
          <button
            type="button"
            onClick={copyRedirectUri}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-semibold text-white transition-all flex-shrink-0 cursor-pointer"
          >
            {copiedUri ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5 text-amber-300" />}
            <span>{copiedUri ? 'Copied Redirect URI!' : 'Copy Google Redirect URI'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {[
            {
              id: 'email-setup',
              title: 'Email OTP & Invoices',
              ready: Boolean(settings.gmail_app_password?.trim() || envStatus.emailConfigured),
              hint: 'Free & unlimited via Gmail 16-letter App Password',
              link: 'https://myaccount.google.com/apppasswords',
              linkLabel: 'Get App Password ↗',
              icon: Mail,
            },
            {
              id: 'sms-setup',
              title: 'SMS OTP (India)',
              ready: Boolean(settings.fast2sms_api_key?.trim() || envStatus.smsConfigured),
              hint: 'Fast2SMS Authorization API Key (+91 OTP)',
              link: 'https://www.fast2sms.com/dashboard/dev-api',
              linkLabel: 'Open Fast2SMS ↗',
              icon: Smartphone,
            },
            {
              id: 'whatsapp-setup',
              title: 'WhatsApp OTP',
              ready: Boolean(
                (settings.whatsapp_access_token?.trim() && settings.whatsapp_phone_number_id?.trim()) ||
                  envStatus.whatsappConfigured
              ),
              hint: 'Meta WhatsApp Cloud Phone ID & System Token',
              link: 'https://developers.facebook.com/apps/',
              linkLabel: 'Meta Developers ↗',
              icon: MessageSquare,
            },
            {
              id: 'google-setup',
              title: 'Google One-Tap Login',
              ready: Boolean(
                (settings.google_client_id?.trim() && settings.google_client_secret?.trim()) ||
                  envStatus.googleConfigured
              ),
              hint: 'Google Cloud OAuth Client ID & Secret',
              link: 'https://console.cloud.google.com/apis/credentials',
              linkLabel: 'Google Console ↗',
              icon: KeyRound,
            },
          ].map(item => {
            const Icon = item.icon
            return (
              <div
                key={item.id}
                className="rounded-2xl bg-white/[0.07] border border-white/15 p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <Icon className="w-4 h-4 text-amber-300" />
                      <span className="text-xs font-bold text-white">{item.title}</span>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        item.ready
                          ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/40'
                          : 'bg-amber-500/20 text-amber-200 border border-amber-400/35'
                      }`}
                    >
                      {item.ready ? '✓ Active' : 'Pending Key'}
                    </span>
                  </div>
                  <p className="text-[11px] text-stone-300 leading-relaxed">{item.hint}</p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
                  <a
                    href={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] font-semibold text-amber-300 hover:text-amber-200 underline"
                  >
                    {item.linkLabel}
                  </a>
                  <button
                    type="button"
                    onClick={() => scrollToSetup(item.id)}
                    className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-semibold text-white transition-colors cursor-pointer"
                  >
                    Paste Key ↓
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
        {/* Section 1: Contact & Business */}
        <div className="rounded-3xl bg-white/85 backdrop-blur-xl border border-white/80 p-6 sm:p-7 shadow-sm shadow-purple-950/5 space-y-5">
          <div className="flex items-center gap-3 pb-3 border-b border-gray-100">
            <div className="w-10 h-10 rounded-2xl bg-purple-100/70 text-purple-700 flex items-center justify-center flex-shrink-0">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-bold text-lg text-gray-900">Business Profile & Contact</h3>
              <p className="text-xs text-gray-500">Public contact details displayed on website & invoices</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-gray-700 mb-1.5 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-purple-600" />
                Phone / WhatsApp Number
              </label>
              <input
                {...S('phone')}
                placeholder="e.g. 6374966736"
                className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/20 focus:border-fuchsia-500 text-sm transition-all bg-white"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 mb-1.5 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-purple-600" />
                Official Support Email
              </label>
              <input
                {...S('email')}
                type="email"
                placeholder="e.g. drstraders07@gmail.com"
                className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/20 focus:border-fuchsia-500 text-sm transition-all bg-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-gray-700 mb-1.5 flex items-center gap-1.5">
                  <Instagram className="w-3.5 h-3.5 text-pink-600" />
                  Instagram Handle
                </label>
                <input
                  {...S('instagram')}
                  placeholder="@drs_traders"
                  className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/20 focus:border-fuchsia-500 text-sm transition-all bg-white"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 mb-1.5 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-blue-600" />
                  GSTIN / Tax ID
                </label>
                <input
                  {...S('gst_number')}
                  placeholder="33HVZPM3036F1Z7"
                  className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/20 focus:border-fuchsia-500 text-sm transition-all bg-white uppercase font-mono"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 mb-1.5 flex items-center gap-1.5">
                <Youtube className="w-3.5 h-3.5 text-rose-600" />
                YouTube Channel URL / Video ID
              </label>
              <input
                {...S('youtube')}
                placeholder="https://www.youtube.com/channel/..."
                className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/20 focus:border-fuchsia-500 text-sm transition-all bg-white"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Shipping & Delivery Logistics */}
        <div className="rounded-3xl bg-white/85 backdrop-blur-xl border border-white/80 p-6 sm:p-7 shadow-sm shadow-purple-950/5 space-y-5">
          <div className="flex items-center gap-3 pb-3 border-b border-gray-100">
            <div className="w-10 h-10 rounded-2xl bg-amber-100/70 text-amber-700 flex items-center justify-center flex-shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-bold text-lg text-gray-900">Shipping & Fulfillment Rates</h3>
              <p className="text-xs text-gray-500">Delivery timelines and automated checkout fees</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-gray-700 mb-1.5 block">Standard Delivery Days</label>
                <input
                  {...S('shipping_standard_days')}
                  placeholder="e.g. 5-7"
                  className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-sm transition-all bg-white"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 mb-1.5 block">Express Delivery Days</label>
                <input
                  {...S('shipping_express_days')}
                  placeholder="e.g. 2-3"
                  className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-sm transition-all bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-gray-700 mb-1.5 block">Standard Fee (₹)</label>
                <input
                  type="number"
                  {...S('shipping_standard_fee')}
                  placeholder="79"
                  className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-sm transition-all bg-white font-mono"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 mb-1.5 block">Express Fee (₹)</label>
                <input
                  type="number"
                  {...S('shipping_express_fee')}
                  placeholder="149"
                  className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-sm transition-all bg-white font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-gray-700 mb-1.5 block">Free Shipping Above (₹)</label>
                <input
                  type="number"
                  {...S('shipping_free_above')}
                  placeholder="999"
                  className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-sm transition-all bg-white font-mono"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 mb-1.5 block">Cash on Delivery (COD)</label>
                <select
                  {...S('cod_enabled')}
                  className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-sm transition-all bg-white font-semibold"
                >
                  <option value="true">Enabled (Accept COD)</option>
                  <option value="false">Disabled (Prepaid Only)</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: Razorpay Payment Gateway */}
        <div className="rounded-3xl bg-white/85 backdrop-blur-xl border border-white/80 p-6 sm:p-7 shadow-sm shadow-purple-950/5 space-y-5">
          <div className="flex items-center gap-3 pb-3 border-b border-gray-100">
            <div className="w-10 h-10 rounded-2xl bg-blue-100/70 text-blue-700 flex items-center justify-center flex-shrink-0">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-bold text-lg text-gray-900">Payment Gateway (Razorpay)</h3>
              <p className="text-xs text-gray-500">Secure UPI, Cards, NetBanking processing</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-gray-700 mb-1.5 block">Gateway Operating Mode</label>
              <select
                {...S('razorpay_mode')}
                className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm transition-all bg-white font-semibold"
              >
                <option value="test">Test Mode (Sandbox / Testing)</option>
                <option value="live">Live Mode (Real Customer Payments)</option>
              </select>
            </div>

            <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-100 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-xs text-blue-900 leading-relaxed">
                <strong>Secure Credential Architecture:</strong> Razorpay API Key ID and Key Secret are secured in environment variables for PCI compliance. Mode toggle switches client runtime behavior.
              </div>
            </div>
          </div>
        </div>

        {/* Section 4: WhatsApp Automation Engine */}
        <div id="whatsapp-setup" className="rounded-3xl bg-white/85 backdrop-blur-xl border border-white/80 p-6 sm:p-7 shadow-sm shadow-purple-950/5 space-y-5 scroll-mt-24">
          <div className="flex items-center gap-3 pb-3 border-b border-gray-100">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100/70 text-emerald-700 flex items-center justify-center flex-shrink-0">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-bold text-lg text-gray-900">WhatsApp Automation Engine</h3>
              <p className="text-xs text-gray-500">Instant order confirmation & dispatch alerts via Meta Cloud API</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-gray-700 mb-1.5 block">Automated Dispatch Engine</label>
              <select
                {...S('whatsapp_notifications_enabled')}
                className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-sm transition-all bg-white font-semibold"
              >
                <option value="true">Enabled (Dispatch alerts automatically)</option>
                <option value="false">Disabled (Manual only)</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 mb-1.5 block">Owner Alert Number (With Country Code)</label>
              <input
                {...S('whatsapp_owner_number')}
                placeholder="e.g. 916374966736"
                className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-sm transition-all bg-white font-mono"
              />
              <p className="text-[11px] text-gray-400 mt-1">
                New customer orders will immediately ping this WhatsApp number.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="text-xs font-bold text-gray-700 mb-1.5 block">Meta Phone Number ID</label>
                <input
                  {...S('whatsapp_phone_number_id')}
                  placeholder="e.g. 104859385920194"
                  className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-sm transition-all bg-white font-mono"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 mb-1.5 block">Meta System Access Token</label>
                <input
                  type="password"
                  {...S('whatsapp_access_token')}
                  placeholder="EAA..."
                  className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-sm transition-all bg-white font-mono"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Section 5: SMS Notifications Gateway */}
        <div id="sms-setup" className="rounded-3xl bg-white/85 backdrop-blur-xl border border-white/80 p-6 sm:p-7 shadow-sm shadow-purple-950/5 space-y-5 scroll-mt-24">
          <div className="flex items-center gap-3 pb-3 border-b border-gray-100">
            <div className="w-10 h-10 rounded-2xl bg-indigo-100/70 text-indigo-700 flex items-center justify-center flex-shrink-0">
              <Phone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-bold text-lg text-gray-900">SMS Notifications Gateway</h3>
              <p className="text-xs text-gray-500">Order verification OTP & transit SMS (Fast2SMS / Twilio)</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-gray-700 mb-1.5 block">SMS Notifications Status</label>
              <select
                {...S('sms_notifications_enabled')}
                className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm transition-all bg-white font-semibold"
              >
                <option value="true">Enabled (Dispatch SMS for orders and OTPs)</option>
                <option value="false">Disabled</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 mb-1.5 block">Fast2SMS Authorization API Key</label>
              <input
                type="password"
                {...S('fast2sms_api_key')}
                placeholder="Enter Fast2SMS API Key"
                className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm transition-all bg-white font-mono"
              />
              <p className="text-[11px] text-gray-400 mt-1">
                Get this from Fast2SMS Dev API console. Used for high-speed Indian SMS delivery.
              </p>
            </div>
          </div>
        </div>

        {/* Section 6: Email Notifications & Receipts */}
        <div id="email-setup" className="rounded-3xl bg-white/85 backdrop-blur-xl border border-white/80 p-6 sm:p-7 shadow-sm shadow-purple-950/5 space-y-5 scroll-mt-24">
          <div className="flex items-center gap-3 pb-3 border-b border-gray-100">
            <div className="w-10 h-10 rounded-2xl bg-purple-100/70 text-purple-700 flex items-center justify-center flex-shrink-0">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-bold text-lg text-gray-900">Email Notifications & Invoices</h3>
              <p className="text-xs text-gray-500">HTML receipts, shipping alerts & owner order pings (Gmail App Password or SMTP)</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-gray-700 mb-1.5 block">Email Notifications Status</label>
              <select
                {...S('email_notifications_enabled')}
                className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 text-sm transition-all bg-white font-semibold"
              >
                <option value="true">Enabled (Send HTML receipts & order alerts)</option>
                <option value="false">Disabled</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 mb-1.5 block">Store Owner Notification Email</label>
              <input
                type="email"
                {...S('owner_email')}
                placeholder="drstraders07@gmail.com"
                className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 text-sm transition-all bg-white font-mono"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="text-xs font-bold text-gray-700 mb-1.5 block">Sender Gmail / Email Address</label>
                <input
                  type="email"
                  {...S('gmail_user')}
                  placeholder="drstraders07@gmail.com"
                  className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 text-sm transition-all bg-white font-mono"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 mb-1.5 block">Google App Password (16 Letters)</label>
                <input
                  type="password"
                  {...S('gmail_app_password')}
                  placeholder="xxxx xxxx xxxx xxxx"
                  className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 text-sm transition-all bg-white font-mono"
                />
                <p className="text-[11px] text-gray-500 mt-1.5 leading-relaxed">
                  1. Enable 2-Step Verification on your Google Account. 2. Open{' '}
                  <a
                    href="https://myaccount.google.com/apppasswords"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-purple-700 font-bold underline hover:text-purple-900"
                  >
                    Google App Passwords ↗
                  </a>{' '}
                  to create a 16-letter password and paste it above (free, unlimited OTP &amp; order emails).
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Google One-Click Sign-In (OAuth) */}
        <div id="google-setup" className="rounded-3xl bg-white/85 backdrop-blur-xl border border-white/80 p-6 shadow-sm shadow-purple-950/5 space-y-4 scroll-mt-24">
          <div className="flex items-center gap-3 pb-3 border-b border-gray-100">
            <div className="w-10 h-10 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0">
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
            </div>
            <div>
              <h3 className="font-display font-bold text-lg text-gray-900">Google One-Click Sign-In (OAuth)</h3>
              <p className="text-xs text-gray-500">Allow customers and staff to log in with their Google accounts</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="p-3 bg-blue-50 border border-blue-100 rounded-2xl text-xs text-blue-800 leading-relaxed">
              <span className="font-bold">Authorized Redirect URI for Google Cloud Console:</span><br />
              <code className="bg-white/80 px-2 py-0.5 rounded text-[11px] font-mono mt-1 inline-block text-blue-900 select-all">
                https://www.drstraders.in/api/auth/callback/google
              </code>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-gray-700 mb-1.5 block">Google OAuth Client ID</label>
                <input
                  {...S('google_client_id')}
                  placeholder="e.g. 123456789-abcdefg.apps.googleusercontent.com"
                  className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm transition-all bg-white font-mono"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 mb-1.5 block">Google OAuth Client Secret</label>
                <input
                  type="password"
                  {...S('google_client_secret')}
                  placeholder="GOCSPX-xxxxxxxxxxxxxxxx"
                  className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm transition-all bg-white font-mono"
                />
              </div>
            </div>
          </div>
        </div>

        {/* SEO & Google Search Console Integration */}
        <div className="rounded-3xl bg-white/85 backdrop-blur-xl border border-white/80 p-6 shadow-sm shadow-purple-950/5 space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-gray-100">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center flex-shrink-0">
              <Search className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-bold text-lg text-gray-900">SEO & Google Search Console</h3>
              <p className="text-xs text-gray-500">Configure indexing, meta verification tokens, and Google Analytics</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="p-4 bg-emerald-50/70 border border-emerald-200/60 rounded-2xl space-y-2 text-xs text-emerald-950">
              <p className="font-bold flex items-center gap-1.5 text-emerald-900">
                <Globe className="w-4 h-4 text-emerald-600" />
                Live XML Sitemap & Robots Configuration
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 font-mono text-[11px]">
                <a
                  href="https://www.drstraders.in/sitemap.xml"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-2 rounded-xl bg-white/90 border border-emerald-200 text-emerald-800 hover:text-emerald-950 hover:bg-white transition-colors"
                >
                  <span>/sitemap.xml</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <a
                  href="https://www.drstraders.in/robots.txt"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-2 rounded-xl bg-white/90 border border-emerald-200 text-emerald-800 hover:text-emerald-950 hover:bg-white transition-colors"
                >
                  <span>/robots.txt</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-gray-700 mb-1.5 block">
                  Google Search Console Verification Token / Tag
                </label>
                <input
                  {...S('google_site_verification')}
                  placeholder="e.g. google-site-verification=abc123xyz or token"
                  className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-sm transition-all bg-white font-mono"
                />
                <p className="text-[11px] text-gray-400 mt-1">
                  Provided by Google Search Console under Settings &gt; Ownership Verification &gt; HTML Tag.
                </p>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 mb-1.5 block">
                  Google Analytics Measurement ID
                </label>
                <input
                  {...S('ga_measurement_id')}
                  placeholder="e.g. G-XXXXXXXXXX"
                  className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-sm transition-all bg-white font-mono"
                />
                <p className="text-[11px] text-gray-400 mt-1">
                  Found in Google Analytics 4 under Admin &gt; Data Streams.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
