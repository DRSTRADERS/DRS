'use client'
import { useState } from 'react'
import { 
  MessageSquare, 
  Phone, 
  Mail, 
  Send, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  Sparkles,
  RefreshCw
} from 'lucide-react'

export default function CommunicationsTester() {
  const [activeTab, setActiveTab] = useState<'whatsapp' | 'sms' | 'email'>('whatsapp')
  const [phone, setPhone] = useState('916374966736')
  const [email, setEmail] = useState('drstraders07@gmail.com')
  const [message, setMessage] = useState('Hello from DRS TRADERS! Testing our real-time notification engine.')
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState<{ type: 'idle' | 'success' | 'error'; message: string; details?: any }>({
    type: 'idle',
    message: '',
  })

  const sendTestWhatsApp = async () => {
    setLoading(true)
    setStatus({ type: 'idle', message: '' })
    try {
      const res = await fetch('/api/whatsapp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: phone,
          body: message,
          template: 'custom',
        }),
      })
      const data = await res.json()
      if (res.ok && data.success) {
        setStatus({
          type: 'success',
          message: data.simulated
            ? `WhatsApp verified in Smart Simulation Mode! Logged to database for +${phone}. To send real live messages, enter your Meta Access Token in Store Settings.`
            : `WhatsApp message dispatched live via Meta Cloud API to +${phone}!`,
          details: data,
        })
      } else {
        setStatus({
          type: 'error',
          message: data.error || 'Failed to dispatch WhatsApp message. Check environment variables.',
          details: data,
        })
      }
    } catch (err: any) {
      setStatus({ type: 'error', message: err.message || 'Network error' })
    } finally {
      setLoading(false)
    }
  }

  const sendTestSms = async () => {
    setLoading(true)
    setStatus({ type: 'idle', message: '' })
    try {
      const res = await fetch('/api/sms/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: phone,
          message,
          type: 'custom',
        }),
      })
      const data = await res.json()
      if (res.ok && data.success) {
        setStatus({
          type: 'success',
          message: data.simulated
            ? `SMS verified in Smart Simulation Mode! Message formatted for ${phone}. To dispatch live Indian SMS, paste your Fast2SMS API Key in Store Settings.`
            : `SMS dispatched successfully via ${data.provider || 'Gateway'} to ${phone}!`,
          details: data,
        })
      } else {
        setStatus({
          type: 'error',
          message: data.error || 'Failed to dispatch SMS. Verify FAST2SMS_API_KEY or Twilio credentials.',
          details: data,
        })
      }
    } catch (err: any) {
      setStatus({ type: 'error', message: err.message || 'Network error' })
    } finally {
      setLoading(false)
    }
  }

  const sendTestEmail = async () => {
    setLoading(true)
    setStatus({ type: 'idle', message: '' })
    try {
      const res = await fetch('/api/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: email,
          subject: 'DRS TRADERS - Communications Engine Test',
          html: `<div style="font-family: sans-serif; padding: 20px; background: #faf5ff; border: 1px solid #e9d5ff; border-radius: 12px;">
            <h2 style="color: #701a75; margin-top: 0;">DRS TRADERS Email Test</h2>
            <p>${message}</p>
            <p style="color: #6b7280; font-size: 12px; margin-top: 20px;">Sent from DRS TRADERS Admin Console at ${new Date().toLocaleString('en-IN')}</p>
          </div>`,
          type: 'custom',
        }),
      })
      const data = await res.json()
      if (res.ok && data.success) {
        setStatus({
          type: 'success',
          message: data.simulated
            ? `Email template verified in Smart Simulation Mode! Prepared for ${email}. To deliver live emails, enter your Gmail App Password or SMTP in Store Settings.`
            : `Test email dispatched successfully to ${email}!`,
          details: data,
        })
      } else {
        setStatus({
          type: 'error',
          message: data.error || 'Failed to send email. Check SMTP_USER / GMAIL_USER in settings.',
          details: data,
        })
      }
    } catch (err: any) {
      setStatus({ type: 'error', message: err.message || 'Network error' })
    } finally {
      setLoading(false)
    }
  }

  const handleSend = () => {
    if (activeTab === 'whatsapp') sendTestWhatsApp()
    else if (activeTab === 'sms') sendTestSms()
    else sendTestEmail()
  }

  return (
    <div className="rounded-3xl bg-white/85 backdrop-blur-xl border border-white/80 p-6 sm:p-7 shadow-sm shadow-purple-950/5 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-gray-100">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <h3 className="font-display font-bold text-lg text-gray-900">
              Interactive Dispatch & API Console
            </h3>
          </div>
          <p className="text-xs text-gray-500">
            Verify real-time delivery across WhatsApp, SMS, and Email gateways with a single click.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center p-1 bg-gray-100/80 rounded-2xl border border-gray-200/50">
          <button
            onClick={() => { setActiveTab('whatsapp'); setStatus({ type: 'idle', message: '' }) }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'whatsapp'
                ? 'bg-emerald-500 text-white shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>WhatsApp</span>
          </button>

          <button
            onClick={() => { setActiveTab('sms'); setStatus({ type: 'idle', message: '' }) }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'sms'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Phone className="w-3.5 h-3.5" />
            <span>SMS</span>
          </button>

          <button
            onClick={() => { setActiveTab('email'); setStatus({ type: 'idle', message: '' }) }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'email'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Email</span>
          </button>
        </div>
      </div>

      {/* Inputs */}
      <div className="space-y-4">
        {activeTab !== 'email' ? (
          <div>
            <label className="text-xs font-bold text-gray-700 mb-1.5 block">
              Recipient Phone Number (with Country Code)
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. 916374966736"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 bg-white"
            />
          </div>
        ) : (
          <div>
            <label className="text-xs font-bold text-gray-700 mb-1.5 block">
              Recipient Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="drstraders07@gmail.com"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 bg-white"
            />
          </div>
        )}

        <div>
          <label className="text-xs font-bold text-gray-700 mb-1.5 block">
            Test Message Payload
          </label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={2}
            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 bg-white resize-none"
          />
        </div>

        {/* Status Alerts */}
        {status.type === 'success' && (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-emerald-900 animate-fadeIn">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold leading-relaxed">{status.message}</p>
                {status.details?.messageId && (
                  <p className="text-[11px] text-emerald-700 font-mono mt-0.5">
                    Transmission ID: {status.details.messageId}
                  </p>
                )}
              </div>
            </div>
            <a
              href="/admin/settings"
              className="flex-shrink-0 px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-bold text-[11px] hover:bg-emerald-700 transition-colors shadow-sm"
            >
              Configure Live Keys →
            </a>
          </div>
        )}

        {status.type === 'error' && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-rose-900 animate-fadeIn">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">{status.message}</p>
                <p className="text-[11px] text-rose-700 mt-0.5">
                  You can paste your API keys directly into Store Settings without touching environment variables.
                </p>
              </div>
            </div>
            <a
              href="/admin/settings"
              className="flex-shrink-0 px-3 py-1.5 rounded-xl bg-rose-600 text-white font-bold text-[11px] hover:bg-rose-700 transition-colors shadow-sm"
            >
              Open Settings →
            </a>
          </div>
        )}

        {/* Action Button */}
        <button
          onClick={handleSend}
          disabled={loading}
          className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl text-white text-xs font-bold shadow-md transition-all ${
            activeTab === 'whatsapp'
              ? 'bg-emerald-500 hover:bg-emerald-600 shadow-emerald-500/25'
              : activeTab === 'sms'
              ? 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-600/25'
              : 'bg-purple-600 hover:bg-purple-700 shadow-purple-600/25'
          } hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50`}
        >
          {loading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Transmitting...</span>
            </>
          ) : (
            <>
              <Send className="w-3.5 h-3.5" />
              <span>
                Send Test {activeTab === 'whatsapp' ? 'WhatsApp' : activeTab === 'sms' ? 'SMS' : 'Email'}
              </span>
            </>
          )}
        </button>
      </div>
    </div>
  )
}
