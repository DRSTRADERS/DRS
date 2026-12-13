'use client'

import { useState, useEffect, useCallback } from 'react'
import {
  Users,
  UserPlus,
  Mail,
  ShieldCheck,
  KeyRound,
  Check,
  AlertCircle,
  Loader2,
  PauseCircle,
  PlayCircle,
  Trash2,
  Edit3,
  Copy,
  Send,
  Lock,
  Sparkles,
  X,
  Eye,
  EyeOff,
} from 'lucide-react'
import {
  STAFF_PERMISSIONS_META,
  STAFF_ROLE_PRESETS,
  DEFAULT_WORKER_PERMISSIONS,
  type StaffPermission,
  type WorkerAccessEntry,
} from '@/lib/staffPermissions'

interface EnrichedWorker extends WorkerAccessEntry {
  userExists?: boolean
  dbRole?: string
  hasPassword?: boolean
}

const PERM_LABEL_MAP = Object.fromEntries(
  STAFF_PERMISSIONS_META.map((item) => [item.key, item.label])
) as Record<StaffPermission, string>

export default function AdminWorkersPage() {
  const [workers, setWorkers] = useState<EnrichedWorker[]>([])
  const [ownerEmails, setOwnerEmails] = useState<string[]>([])
  const [emailReady, setEmailReady] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)

  // Add Worker form state
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [designation, setDesignation] = useState('Order & Dispatch Staff')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [permissions, setPermissions] = useState<StaffPermission[]>([...DEFAULT_WORKER_PERMISSIONS])
  const [sendInviteEmail, setSendInviteEmail] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  // Edit modal state
  const [editingWorker, setEditingWorker] = useState<EnrichedWorker | null>(null)
  const [editName, setEditName] = useState('')
  const [editDesignation, setEditDesignation] = useState('')
  const [editPermissions, setEditPermissions] = useState<StaffPermission[]>([])
  const [editPassword, setEditPassword] = useState('')
  const [savingEdit, setSavingEdit] = useState(false)

  const [busyEmail, setBusyEmail] = useState<string | null>(null)
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null)

  const loadWorkers = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/workers', { cache: 'no-store' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to load worker access portal')
      setWorkers(data.workers || [])
      setOwnerEmails(data.ownerEmails || [])
      setEmailReady(Boolean(data.emailReady))
    } catch (err: any) {
      setError(err.message || 'Unable to load workers list')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadWorkers()
  }, [loadWorkers])

  const showToast = (msg: string) => {
    setStatusMessage(msg)
    setError(null)
    setTimeout(() => setStatusMessage(null), 4000)
  }

  const togglePermission = (
    list: StaffPermission[],
    setter: (next: StaffPermission[]) => void,
    perm: StaffPermission
  ) => {
    if (list.includes(perm)) {
      if (list.length === 1) return
      setter(list.filter((p) => p !== perm))
    } else {
      setter([...list, perm])
    }
  }

  const handleGrantAccess = async (e: React.FormEvent) => {
    e.preventDefault()
    if (submitting) return
    setError(null)
    setStatusMessage(null)

    const cleanEmail = email.trim().toLowerCase()
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid worker email address.')
      return
    }
    if (password.trim() && password.trim().length < 6) {
      setError('Optional password must be at least 6 characters (or leave blank for Google / Email OTP login).')
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch('/api/admin/workers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: cleanEmail,
          designation: designation.trim() || 'Store Worker',
          password: password.trim() || undefined,
          permissions,
          sendInviteEmail,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to grant worker access')

      setName('')
      setEmail('')
      setPassword('')
      setPermissions([...DEFAULT_WORKER_PERMISSIONS])
      await loadWorkers()
      showToast(
        data.emailSent
          ? `Granted admin access to ${cleanEmail} and sent portal invite email.`
          : `Granted admin access to ${cleanEmail}. They can now sign in at /admin/login.`
      )
    } catch (err: any) {
      setError(err.message || 'Unable to save worker access')
    } finally {
      setSubmitting(false)
    }
  }

  const handleToggleActive = async (worker: EnrichedWorker) => {
    setBusyEmail(worker.email)
    setError(null)
    try {
      const res = await fetch('/api/admin/workers', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: worker.email,
          isActive: !worker.isActive,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to update status')
      await loadWorkers()
      showToast(
        !worker.isActive
          ? `Activated admin access for ${worker.email}.`
          : `Paused admin access for ${worker.email}.`
      )
    } catch (err: any) {
      setError(err.message || 'Failed to toggle worker status')
    } finally {
      setBusyEmail(null)
    }
  }

  const openEditModal = (worker: EnrichedWorker) => {
    setEditingWorker(worker)
    setEditName(worker.name)
    setEditDesignation(worker.designation)
    setEditPermissions([...worker.permissions])
    setEditPassword('')
  }

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingWorker || savingEdit) return
    if (editPassword.trim() && editPassword.trim().length < 6) {
      setError('New password must be at least 6 characters long.')
      return
    }

    setSavingEdit(true)
    setError(null)
    try {
      const res = await fetch('/api/admin/workers', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: editingWorker.email,
          name: editName.trim(),
          designation: editDesignation.trim() || 'Store Worker',
          permissions: editPermissions,
          password: editPassword.trim() || undefined,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to update worker permissions')

      setEditingWorker(null)
      await loadWorkers()
      showToast(`Updated permissions for ${editingWorker.email}.`)
    } catch (err: any) {
      setError(err.message || 'Failed to update worker')
    } finally {
      setSavingEdit(false)
    }
  }

  const handleRevoke = async (worker: EnrichedWorker) => {
    if (!window.confirm(`Remove admin access for ${worker.name} (${worker.email})? They will be downgraded to a standard customer account immediately.`)) {
      return
    }
    setBusyEmail(worker.email)
    setError(null)
    try {
      const res = await fetch(`/api/admin/workers?email=${encodeURIComponent(worker.email)}`, {
        method: 'DELETE',
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to revoke access')
      await loadWorkers()
      showToast(`Revoked admin access for ${worker.email}.`)
    } catch (err: any) {
      setError(err.message || 'Failed to revoke worker access')
    } finally {
      setBusyEmail(null)
    }
  }

  const copyPortalInvite = async (worker: EnrichedWorker) => {
    const portalUrl = `${window.location.origin}/admin/login`
    const text = `DRS TRADERS Worker Admin Portal\nLogin Link: ${portalUrl}\nYour Authorized Email: ${worker.email}\nUse Google Sign-In, Email OTP, or your assigned password to access the console.`
    try {
      await navigator.clipboard.writeText(text)
      setCopiedEmail(worker.email)
      setTimeout(() => setCopiedEmail(null), 2500)
    } catch {}
  }

  const activeCount = workers.filter((w) => w.isActive).length
  const pausedCount = workers.length - activeCount

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-72 gap-3">
        <div className="w-12 h-12 rounded-2xl bg-purple-100 flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-purple-700" />
        </div>
        <p className="text-sm font-medium text-gray-500">Loading Worker Access Portal...</p>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-16">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-4 border border-white/80 shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">Total Workers</p>
          <p className="font-display text-2xl font-bold text-gray-900 mt-1">{workers.length}</p>
          <p className="text-[11px] text-gray-500 mt-0.5">Email-authorized staff</p>
        </div>
        <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-4 border border-emerald-100 shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">Active Access</p>
          <p className="font-display text-2xl font-bold text-emerald-700 mt-1">{activeCount}</p>
          <p className="text-[11px] text-emerald-600/80 mt-0.5">Can sign in now</p>
        </div>
        <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-4 border border-amber-100 shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-wider text-amber-600">Paused</p>
          <p className="font-display text-2xl font-bold text-amber-700 mt-1">{pausedCount}</p>
          <p className="text-[11px] text-amber-700/80 mt-0.5">Temporarily disabled</p>
        </div>
        <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-4 border border-purple-100 shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-wider text-purple-600">Owner Admins</p>
          <p className="font-display text-2xl font-bold text-purple-800 mt-1">{ownerEmails.length}</p>
          <p className="text-[11px] text-purple-600/80 mt-0.5">Full security control</p>
        </div>
      </div>

      {/* Feedback Alerts */}
      {error && (
        <div role="alert" className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm font-medium flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {statusMessage && (
        <div role="status" className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-medium flex items-center gap-2.5">
          <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Grant Worker Access Form */}
      <section className="bg-white/80 backdrop-blur-xl border border-white/80 rounded-3xl p-5 sm:p-7 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 text-[11px] font-bold uppercase tracking-wider">
                <UserPlus className="w-3 h-3" /> Grant Staff Access
              </span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-gray-900">
              Add Worker by Email
            </h2>
            <p className="text-xs text-gray-500 mt-1">
              Workers log in with their own email at <span className="font-mono font-semibold text-purple-700">/admin/login</span> via Google Sign-In, 6-digit Email OTP, or optional password.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {STAFF_ROLE_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setDesignation(preset.designation)
                  setPermissions([...preset.permissions])
                }}
                className="px-2.5 py-1.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200/80 text-[11px] font-semibold transition-colors"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleGrantAccess} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Worker Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Karthik S"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-gray-200 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Worker Email Address *
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  placeholder="worker@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-white border border-gray-200 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-500"
                />
                <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Designation / Role Label
              </label>
              <input
                type="text"
                placeholder="Order & Dispatch Staff"
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-gray-200 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Password <span className="text-gray-400 font-normal">(Optional)</span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Leave blank for OTP / Google"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-9 py-2.5 rounded-xl bg-white border border-gray-200 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-500"
                />
                <KeyRound className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="p-1 text-gray-400 hover:text-gray-700 absolute right-2 top-1/2 -translate-y-1/2"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          {/* Module Permissions Grid */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold uppercase tracking-wider text-gray-600">
                Allowed Admin Modules (Store Settings &amp; Worker Access stay Owner-Only)
              </label>
              <button
                type="button"
                onClick={() =>
                  setPermissions(STAFF_PERMISSIONS_META.map((item) => item.key))
                }
                className="text-xs font-semibold text-purple-700 hover:underline"
              >
                Select All Modules
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {STAFF_PERMISSIONS_META.map((perm) => {
                const checked = permissions.includes(perm.key)
                return (
                  <button
                    key={perm.key}
                    type="button"
                    onClick={() => togglePermission(permissions, setPermissions, perm.key)}
                    className={`text-left p-3 rounded-2xl border transition-all flex items-start gap-2.5 ${
                      checked
                        ? 'bg-purple-50/90 border-purple-300 shadow-sm'
                        : 'bg-white border-gray-200 hover:border-gray-300 opacity-75'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded mt-0.5 flex items-center justify-center flex-shrink-0 border ${
                        checked
                          ? 'bg-purple-700 border-purple-700 text-white'
                          : 'border-gray-300 bg-white'
                      }`}
                    >
                      {checked && <Check className="w-3 h-3" />}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-gray-900">{perm.label}</p>
                      <p className="text-[11px] text-gray-500 leading-snug mt-0.5">{perm.description}</p>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-gray-100">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-gray-600 cursor-pointer">
              <input
                type="checkbox"
                checked={sendInviteEmail}
                disabled={!emailReady}
                onChange={(e) => setSendInviteEmail(e.target.checked)}
                className="rounded border-gray-300 text-purple-700 focus:ring-purple-500"
              />
              <span>
                Email login invite to worker{' '}
                {!emailReady && <span className="text-gray-400">(Configure SMTP/Gmail in Store Settings to enable)</span>}
              </span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl saree-gradient text-white text-sm font-bold shadow-lg shadow-fuchsia-600/25 hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Granting Access...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Grant Worker Admin Access</span>
                </>
              )}
            </button>
          </div>
        </form>
      </section>

      {/* Active & Paused Workers Roster */}
      <section className="bg-white/80 backdrop-blur-xl border border-white/80 rounded-3xl p-5 sm:p-7 shadow-sm">
        <div className="flex items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="font-display text-xl font-bold text-gray-900 flex items-center gap-2">
              <Users className="w-5 h-5 text-purple-700" />
              <span>Authorized Workers ({workers.length})</span>
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Pausing or revoking a worker takes effect immediately across all Admin Console tabs and APIs.
            </p>
          </div>
        </div>

        {workers.length === 0 ? (
          <div className="text-center py-12 px-4 rounded-2xl bg-slate-50/80 border border-dashed border-gray-200">
            <Sparkles className="w-8 h-8 text-purple-400 mx-auto mb-2" />
            <p className="text-sm font-semibold text-gray-800">No worker accounts added yet</p>
            <p className="text-xs text-gray-500 mt-1 max-w-md mx-auto">
              Use the form above to add a staff member&apos;s email so they can log in and help manage orders, sarees, banners, or coupons.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {workers.map((worker) => {
              const isBusy = busyEmail === worker.email
              const isCopied = copiedEmail === worker.email
              return (
                <div
                  key={worker.email}
                  className={`p-4 sm:p-5 rounded-2xl border transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
                    worker.isActive
                      ? 'bg-white border-gray-200 shadow-sm'
                      : 'bg-gray-50/80 border-amber-200/70 opacity-85'
                  }`}
                >
                  <div className="space-y-2 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display font-bold text-base text-gray-900 truncate">
                        {worker.name}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-purple-100 text-purple-800">
                        {worker.designation}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold inline-flex items-center gap-1 ${
                          worker.isActive
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            worker.isActive ? 'bg-emerald-500' : 'bg-amber-500'
                          }`}
                        />
                        {worker.isActive ? 'Active' : 'Paused'}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-gray-600">
                      <span className="inline-flex items-center gap-1.5 font-mono text-gray-800 font-medium break-all">
                        <Mail className="w-3.5 h-3.5 text-purple-600 flex-shrink-0" />
                        {worker.email}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-medium">
                        {worker.hasPassword ? 'Password + OTP / Google' : 'Google SSO / Email OTP'}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {worker.permissions.map((perm) => (
                        <span
                          key={perm}
                          className="px-2 py-0.5 rounded-lg bg-purple-50 text-purple-800 border border-purple-200/60 text-[11px] font-semibold"
                        >
                          {PERM_LABEL_MAP[perm] || perm}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => copyPortalInvite(worker)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors"
                      title="Copy worker portal login details"
                    >
                      {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{isCopied ? 'Copied!' : 'Copy Invite'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => openEditModal(worker)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-800 text-xs font-semibold border border-purple-200 transition-colors"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleToggleActive(worker)}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                        worker.isActive
                          ? 'bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-200'
                          : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-200'
                      }`}
                    >
                      {isBusy ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : worker.isActive ? (
                        <PauseCircle className="w-3.5 h-3.5" />
                      ) : (
                        <PlayCircle className="w-3.5 h-3.5" />
                      )}
                      <span>{worker.isActive ? 'Pause' : 'Activate'}</span>
                    </button>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleRevoke(worker)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold border border-rose-200 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Revoke</span>
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* Owner Admin Info Card */}
      <section className="bg-gradient-to-br from-[#1b0b24] to-[#2e1042] text-white rounded-3xl p-5 sm:p-6 shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-amber-300 text-xs font-bold uppercase tracking-wider mb-1">
              <Lock className="w-3.5 h-3.5" />
              <span>Owner / Super-Admin Accounts (Protected)</span>
            </div>
            <p className="text-xs text-purple-200/80">
              Only Owner Admins can open Store Settings, change payment/API keys, or manage Worker Access.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {ownerEmails.map((em) => (
              <span
                key={em}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 border border-white/15 text-xs font-mono text-white"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                {em}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Edit Worker Modal */}
      {editingWorker && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-purple-100 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div>
                <h3 className="font-display text-lg font-bold text-gray-900">
                  Edit Worker Permissions
                </h3>
                <p className="text-xs text-purple-700 font-mono mt-0.5">{editingWorker.email}</p>
              </div>
              <button
                type="button"
                onClick={() => setEditingWorker(null)}
                className="p-2 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4 mt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Worker Name</label>
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Designation</label>
                  <input
                    type="text"
                    value={editDesignation}
                    onChange={(e) => setEditDesignation(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Set / Reset Password <span className="text-gray-400 font-normal">(optional)</span>
                </label>
                <input
                  type="password"
                  placeholder="Leave blank to keep existing login method"
                  value={editPassword}
                  onChange={(e) => setEditPassword(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                  Allowed Modules
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {STAFF_PERMISSIONS_META.map((perm) => {
                    const checked = editPermissions.includes(perm.key)
                    return (
                      <button
                        key={perm.key}
                        type="button"
                        onClick={() => togglePermission(editPermissions, setEditPermissions, perm.key)}
                        className={`text-left p-2.5 rounded-xl border flex items-center gap-2 text-xs font-semibold ${
                          checked
                            ? 'bg-purple-50 border-purple-300 text-purple-900'
                            : 'bg-white border-gray-200 text-gray-600'
                        }`}
                      >
                        <div
                          className={`w-4 h-4 rounded flex items-center justify-center border ${
                            checked
                              ? 'bg-purple-700 border-purple-700 text-white'
                              : 'border-gray-300'
                          }`}
                        >
                          {checked && <Check className="w-3 h-3" />}
                        </div>
                        <span>{perm.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setEditingWorker(null)}
                  className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl saree-gradient text-white text-xs font-bold shadow"
                >
                  {savingEdit ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
