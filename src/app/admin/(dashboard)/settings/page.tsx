'use client'
import { useState, useEffect } from 'react'
import { Loader2, Save } from 'lucide-react'

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    fetch('/api/settings').then(r => r.json()).then(d => { setSettings(d.settings); setLoading(false) })
  }, [])

  const save = async () => {
    setSaving(true)
    await fetch('/api/settings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(settings) })
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
    setSaving(false)
  }

  const S = (key: string) => ({
    value: settings[key] || '',
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setSettings(prev => ({ ...prev, [key]: e.target.value }))
  })

  if (loading) return <div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-brand-600" /></div>

  return (
    <div className="max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Settings</h1>
        <button onClick={save} disabled={saving} className="btn-primary flex items-center gap-2">
          {saving ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : <><Save className="w-4 h-4" /> {saved ? 'Saved!' : 'Save Changes'}</>}
        </button>
      </div>

      <div className="space-y-6">
        <div className="card p-6 space-y-4">
          <h2 className="font-semibold">Contact & Business</h2>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-xs text-gray-500 mb-1 block">Phone/WhatsApp</label><input {...S('phone')} className="input-field" /></div>
            <div><label className="text-xs text-gray-500 mb-1 block">Email</label><input {...S('email')} className="input-field" /></div>
            <div><label className="text-xs text-gray-500 mb-1 block">Instagram</label><input {...S('instagram')} className="input-field" /></div>
            <div><label className="text-xs text-gray-500 mb-1 block">YouTube Channel URL / ID</label><input {...S('youtube')} className="input-field" placeholder="https://www.youtube.com/channel/..." /></div>
            <div><label className="text-xs text-gray-500 mb-1 block">GST Number</label><input {...S('gst_number')} className="input-field" /></div>
          </div>
        </div>

        <div className="card p-6 space-y-4">
          <h2 className="font-semibold">Shipping</h2>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-xs text-gray-500 mb-1 block">Standard Shipping Days</label><input {...S('shipping_standard_days')} className="input-field" /></div>
            <div><label className="text-xs text-gray-500 mb-1 block">Express Shipping Days</label><input {...S('shipping_express_days')} className="input-field" /></div>
            <div><label className="text-xs text-gray-500 mb-1 block">Standard Fee (₹)</label><input type="number" {...S('shipping_standard_fee')} className="input-field" /></div>
            <div><label className="text-xs text-gray-500 mb-1 block">Express Fee (₹)</label><input type="number" {...S('shipping_express_fee')} className="input-field" /></div>
            <div><label className="text-xs text-gray-500 mb-1 block">Free Shipping Above (₹)</label><input type="number" {...S('shipping_free_above')} className="input-field" /></div>
            <div><label className="text-xs text-gray-500 mb-1 block">COD Enabled</label>
              <select {...S('cod_enabled')} className="input-field">
                <option value="true">Yes</option>
                <option value="false">No</option>
              </select>
            </div>
          </div>
        </div>

        <div className="card p-6 space-y-4">
          <h2 className="font-semibold">Razorpay</h2>
          <div><label className="text-xs text-gray-500 mb-1 block">Mode</label>
            <select {...S('razorpay_mode')} className="input-field">
              <option value="test">Test Mode</option>
              <option value="live">Live Mode</option>
            </select>
          </div>
          <p className="text-xs text-gray-500">Razorpay API keys are stored in .env file for security. Restart the server after changing keys.</p>
        </div>

        <div className="card p-6 space-y-4">
          <h2 className="font-semibold">WhatsApp Notifications</h2>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-xs text-gray-500 mb-1 block">Enable Notifications</label>
              <select {...S('whatsapp_notifications_enabled')} className="input-field">
                <option value="true">Enabled</option>
                <option value="false">Disabled</option>
              </select>
            </div>
            <div><label className="text-xs text-gray-500 mb-1 block">Owner WhatsApp Number</label><input {...S('whatsapp_owner_number')} className="input-field" placeholder="916374966736" /></div>
          </div>
          <p className="text-xs text-gray-500">WhatsApp API credentials (ACCESS_TOKEN, PHONE_NUMBER_ID) are stored in .env for security.</p>
        </div>
      </div>
    </div>
  )
}
