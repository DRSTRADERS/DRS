'use client'

import { useState, useEffect, useCallback } from 'react'
import {
  Tag,
  Percent,
  IndianRupee,
  Plus,
  Trash2,
  Edit3,
  CheckCircle2,
  PauseCircle,
  Loader2,
  AlertCircle,
  Calendar,
  Users,
  X,
} from 'lucide-react'
import { formatPrice } from '@/lib/utils'

interface Coupon {
  id: string
  code: string
  type: 'percentage' | 'fixed' | string
  value: number
  minOrder: number
  maxUses: number | null
  usedCount: number
  isActive: boolean
  expiresAt: string | null
  createdAt: string
}

const PERCENT_PRESETS = [5, 10, 15, 20, 25, 30, 50]

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  // Form state (create or edit)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [code, setCode] = useState('')
  const [type, setType] = useState<'percentage' | 'fixed'>('percentage')
  const [value, setValue] = useState('10')
  const [minOrder, setMinOrder] = useState('0')
  const [maxUses, setMaxUses] = useState('')
  const [expiresAt, setExpiresAt] = useState('')
  const [isActive, setIsActive] = useState(true)

  const fetchCoupons = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/coupons')
      const data = await res.json().catch(() => ({}))
      if (res.ok && Array.isArray(data.coupons)) {
        setCoupons(data.coupons)
      } else {
        setError(data.error || 'Failed to load coupons')
      }
    } catch {
      setError('Network error while loading coupons')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchCoupons()
  }, [fetchCoupons])

  const resetForm = () => {
    setEditingId(null)
    setCode('')
    setType('percentage')
    setValue('10')
    setMinOrder('0')
    setMaxUses('')
    setExpiresAt('')
    setIsActive(true)
  }

  const startEdit = (coupon: Coupon) => {
    setError('')
    setSuccessMsg('')
    setEditingId(coupon.id)
    setCode(coupon.code)
    setType(coupon.type === 'fixed' ? 'fixed' : 'percentage')
    setValue(String(coupon.value))
    setMinOrder(String(coupon.minOrder || 0))
    setMaxUses(coupon.maxUses ? String(coupon.maxUses) : '')
    setExpiresAt(coupon.expiresAt ? coupon.expiresAt.slice(0, 10) : '')
    setIsActive(Boolean(coupon.isActive))
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccessMsg('')

    const cleanCode = code.trim().toUpperCase()
    const numVal = Number(value)
    if (!/^[A-Z0-9_-]{2,30}$/.test(cleanCode)) {
      setError('Coupon code must be 2–30 letters/numbers (e.g., SILK20).')
      return
    }
    if (!Number.isFinite(numVal) || numVal <= 0) {
      setError('Please enter a valid positive discount amount.')
      return
    }
    if (type === 'percentage' && numVal > 100) {
      setError('Percentage discount cannot exceed 100%.')
      return
    }

    setSaving(true)
    try {
      const payload = {
        code: cleanCode,
        type,
        value: numVal,
        minOrder: minOrder ? Number(minOrder) : 0,
        maxUses: maxUses ? Number(maxUses) : null,
        expiresAt: expiresAt ? `${expiresAt}T23:59:59+05:30` : null,
        isActive,
      }

      const url = editingId ? `/api/admin/coupons/${editingId}` : '/api/admin/coupons'
      const method = editingId ? 'PATCH' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data.error || 'Could not save coupon.')
        setSaving(false)
        return
      }

      setSuccessMsg(
        editingId
          ? `Updated coupon "${cleanCode}" (${type === 'percentage' ? `${numVal}% OFF` : `₹${numVal} OFF`}).`
          : `Created coupon "${cleanCode}" (${type === 'percentage' ? `${numVal}% OFF` : `₹${numVal} OFF`}).`
      )
      resetForm()
      await fetchCoupons()
    } catch {
      setError('Failed to save coupon. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const handleToggleActive = async (coupon: Coupon) => {
    setError('')
    try {
      const res = await fetch(`/api/admin/coupons/${coupon.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !coupon.isActive }),
      })
      if (res.ok) {
        setCoupons((prev) =>
          prev.map((c) => (c.id === coupon.id ? { ...c, isActive: !c.isActive } : c))
        )
      }
    } catch {
      setError('Failed to update coupon status')
    }
  }

  const handleDelete = async (coupon: Coupon) => {
    setError('')
    setSuccessMsg('')
    try {
      const res = await fetch(`/api/admin/coupons/${coupon.id}`, {
        method: 'DELETE',
      })
      if (res.ok) {
        setCoupons((prev) => prev.filter((c) => c.id !== coupon.id))
        if (editingId === coupon.id) resetForm()
        setSuccessMsg(`Deleted coupon "${coupon.code}".`)
      } else {
        setError('Could not delete coupon.')
      }
    } catch {
      setError('Failed to delete coupon.')
    }
  }

  const activeCount = coupons.filter((c) => c.isActive).length
  const totalUses = coupons.reduce((sum, c) => sum + (c.usedCount || 0), 0)

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-purple-100 text-purple-800 border border-purple-200 mb-2">
            <Tag className="w-3.5 h-3.5 text-fuchsia-600" />
            <span>Seller Discount Engine</span>
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-gray-900">
            Coupon &amp; Percentage Manager
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Create promo codes, set percentage discounts, and manage minimum order rules for your customers.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-white px-4 py-2.5 rounded-2xl border border-purple-100 shadow-xs text-center">
            <p className="text-[11px] uppercase tracking-wider text-gray-400 font-semibold">Active</p>
            <p className="text-lg font-extrabold text-purple-700">{activeCount}</p>
          </div>
          <div className="bg-white px-4 py-2.5 rounded-2xl border border-amber-100 shadow-xs text-center">
            <p className="text-[11px] uppercase tracking-wider text-gray-400 font-semibold">Redemptions</p>
            <p className="text-lg font-extrabold text-amber-700">{totalUses}</p>
          </div>
        </div>
      </div>

      {/* Create / Edit Coupon Card */}
      <section className="bg-white rounded-3xl border border-purple-100 shadow-sm p-5 sm:p-7">
        <div className="flex items-center justify-between gap-3 mb-5">
          <h2 id="coupon-form-heading" className="font-serif text-lg sm:text-xl font-bold text-gray-900 flex items-center gap-2">
            {editingId ? <Edit3 className="w-5 h-5 text-purple-600" /> : <Plus className="w-5 h-5 text-purple-600" />}
            <span>{editingId ? `Edit Coupon (${code})` : 'Create New Coupon Code'}</span>
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-stone-100 hover:bg-stone-200 text-stone-700"
            >
              <X className="w-3.5 h-3.5" />
              <span>Cancel Edit</span>
            </button>
          )}
        </div>

        {error && (
          <div role="alert" className="mb-4 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div role="status" className="mb-4 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} aria-labelledby="coupon-form-heading" className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Coupon Code */}
            <div>
              <label htmlFor="admin-coupon-code" className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                Coupon Code *
              </label>
              <input
                id="admin-coupon-code"
                name="code"
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, ''))}
                autoCorrect="off"
                autoCapitalize="characters"
                spellCheck={false}
                placeholder="e.g. SILK20"
                className="w-full px-4 py-3 border border-stone-200 rounded-2xl text-base sm:text-sm font-bold tracking-wider uppercase focus:outline-none focus:ring-2 focus:ring-purple-500/25 focus:border-purple-500"
              />
            </div>

            {/* Discount Type Selector */}
            <fieldset>
              <legend className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                Discount Type *
              </legend>
              <div className="grid grid-cols-2 gap-2">
                <label
                  className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-2xl border text-xs sm:text-sm font-semibold cursor-pointer transition-all ${
                    type === 'percentage'
                      ? 'bg-purple-50 border-purple-500 text-purple-900 shadow-2xs'
                      : 'bg-white border-stone-200 text-stone-600 hover:border-stone-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="discountType"
                    value="percentage"
                    checked={type === 'percentage'}
                    onChange={() => setType('percentage')}
                    className="sr-only"
                  />
                  <Percent className="w-4 h-4 text-purple-600" aria-hidden="true" />
                  <span>Percentage (%)</span>
                </label>

                <label
                  className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-2xl border text-xs sm:text-sm font-semibold cursor-pointer transition-all ${
                    type === 'fixed'
                      ? 'bg-amber-50 border-amber-500 text-amber-900 shadow-2xs'
                      : 'bg-white border-stone-200 text-stone-600 hover:border-stone-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="discountType"
                    value="fixed"
                    checked={type === 'fixed'}
                    onChange={() => setType('fixed')}
                    className="sr-only"
                  />
                  <IndianRupee className="w-4 h-4 text-amber-600" aria-hidden="true" />
                  <span>Flat ₹ Off</span>
                </label>
              </div>
            </fieldset>

            {/* Discount Value */}
            <div>
              <label htmlFor="admin-coupon-value" className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                {type === 'percentage' ? 'Discount Percentage (1–100%) *' : 'Discount Amount (₹) *'}
              </label>
              <div className="relative">
                <input
                  id="admin-coupon-value"
                  name="value"
                  type="text"
                  inputMode="decimal"
                  required
                  value={value}
                  onChange={(e) => setValue(e.target.value.replace(/[^0-9.]/g, ''))}
                  placeholder={type === 'percentage' ? '15' : '250'}
                  className="w-full px-4 py-3 pr-10 border border-stone-200 rounded-2xl text-base sm:text-sm font-bold focus:outline-none focus:ring-2 focus:ring-purple-500/25 focus:border-purple-500"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-400 pointer-events-none">
                  {type === 'percentage' ? '%' : '₹'}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Percentage Presets */}
          {type === 'percentage' && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-gray-500 mr-1">Quick Percentage:</span>
              {PERCENT_PRESETS.map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => setValue(String(pct))}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all border ${
                    value === String(pct)
                      ? 'saree-gradient text-white border-transparent shadow-sm'
                      : 'bg-purple-50/70 text-purple-800 border-purple-200 hover:bg-purple-100'
                  }`}
                >
                  {pct}% OFF
                </button>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Min Order */}
            <div>
              <label htmlFor="admin-coupon-minorder" className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                Minimum Order (₹)
              </label>
              <input
                id="admin-coupon-minorder"
                name="minOrder"
                type="text"
                inputMode="numeric"
                value={minOrder}
                onChange={(e) => setMinOrder(e.target.value.replace(/[^0-9]/g, ''))}
                placeholder="0"
                className="w-full px-4 py-3 border border-stone-200 rounded-2xl text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/25 focus:border-purple-500"
              />
            </div>

            {/* Max Uses */}
            <div>
              <label htmlFor="admin-coupon-maxuses" className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                Usage Limit (Optional)
              </label>
              <input
                id="admin-coupon-maxuses"
                name="maxUses"
                type="text"
                inputMode="numeric"
                value={maxUses}
                onChange={(e) => setMaxUses(e.target.value.replace(/[^0-9]/g, ''))}
                placeholder="Unlimited"
                className="w-full px-4 py-3 border border-stone-200 rounded-2xl text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/25 focus:border-purple-500"
              />
            </div>

            {/* Expiry Date */}
            <div>
              <label htmlFor="admin-coupon-expiry" className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                Expiry Date (Optional)
              </label>
              <input
                id="admin-coupon-expiry"
                name="expiresAt"
                type="date"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                className="w-full px-4 py-3 border border-stone-200 rounded-2xl text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/25 focus:border-purple-500"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-stone-100">
            <label className="inline-flex items-center gap-2.5 text-sm font-semibold text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="w-4 h-4 rounded border-stone-300 text-purple-600 focus:ring-purple-500"
              />
              <span>Coupon is active immediately for customers</span>
            </label>

            <button
              type="submit"
              disabled={saving}
              className="btn-saree px-6 py-3 text-sm font-bold shadow-md disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : editingId ? (
                <span>Update Coupon</span>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>Save Coupon Code</span>
                </>
              )}
            </button>
          </div>
        </form>
      </section>

      {/* Coupons List */}
      <section className="bg-white rounded-3xl border border-purple-100 shadow-sm overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-stone-100 flex items-center justify-between">
          <h2 id="coupons-table-title" className="font-serif text-lg font-bold text-gray-900">
            All Store Coupons ({coupons.length})
          </h2>
        </div>

        {loading ? (
          <div className="p-8 flex items-center justify-center gap-2 text-sm text-gray-500">
            <Loader2 className="w-5 h-5 animate-spin text-purple-600" />
            <span>Loading coupons...</span>
          </div>
        ) : coupons.length === 0 ? (
          <div className="p-10 text-center text-sm text-gray-500">
            No coupon codes created yet. Use the form above to add your first percentage discount code.
          </div>
        ) : (
          <>
            {/* Mobile Stacked Cards */}
            <div className="md:hidden divide-y divide-stone-100">
              {coupons.map((coupon) => {
                const isExpired = Boolean(coupon.expiresAt && new Date(coupon.expiresAt) < new Date())
                return (
                  <div key={coupon.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="inline-block px-3 py-1 rounded-lg bg-purple-50 border border-purple-200 font-mono font-extrabold text-sm text-purple-900 tracking-wider">
                          {coupon.code}
                        </span>
                        <p className="mt-1.5 text-base font-extrabold text-stone-900">
                          {coupon.type === 'percentage' ? `${coupon.value}% OFF` : `${formatPrice(coupon.value)} OFF`}
                        </p>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase ${
                          !coupon.isActive
                            ? 'bg-stone-100 text-stone-600'
                            : isExpired
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {!coupon.isActive ? 'Paused' : isExpired ? 'Expired' : 'Active'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs text-stone-600 bg-stone-50 rounded-xl p-2.5">
                      <div>
                        <span className="text-stone-400">Min Order:</span>{' '}
                        <strong className="text-stone-800">{coupon.minOrder > 0 ? formatPrice(coupon.minOrder) : 'None'}</strong>
                      </div>
                      <div>
                        <span className="text-stone-400">Used:</span>{' '}
                        <strong className="text-stone-800">
                          {coupon.usedCount}
                          {coupon.maxUses ? ` / ${coupon.maxUses}` : ''}
                        </strong>
                      </div>
                      {coupon.expiresAt && (
                        <div className="col-span-2">
                          <span className="text-stone-400">Expires:</span>{' '}
                          <strong className="text-stone-800">{new Date(coupon.expiresAt).toLocaleDateString('en-IN')}</strong>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => startEdit(coupon)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-800 text-xs font-bold"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit %</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleActive(coupon)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold"
                      >
                        {coupon.isActive ? <PauseCircle className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                        <span>{coupon.isActive ? 'Pause' : 'Activate'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(coupon)}
                        aria-label={`Delete coupon ${coupon.code}`}
                        className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Tablet / Desktop Responsive Table */}
            <div
              tabIndex={0}
              role="region"
              aria-labelledby="coupons-table-title"
              className="hidden md:block overflow-x-auto"
            >
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-stone-50/90 border-b border-stone-200 text-[11px] uppercase tracking-wider text-stone-500">
                    <th className="py-3.5 px-5 font-bold">Code</th>
                    <th className="py-3.5 px-4 font-bold">Discount</th>
                    <th className="py-3.5 px-4 font-bold">Min Order</th>
                    <th className="py-3.5 px-4 font-bold">Usage</th>
                    <th className="py-3.5 px-4 font-bold">Expiry</th>
                    <th className="py-3.5 px-4 font-bold">Status</th>
                    <th className="py-3.5 px-5 font-bold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-sm">
                  {coupons.map((coupon) => {
                    const isExpired = Boolean(coupon.expiresAt && new Date(coupon.expiresAt) < new Date())
                    return (
                      <tr key={coupon.id} className="hover:bg-purple-50/30 transition-colors">
                        <td className="py-3.5 px-5">
                          <span className="inline-block px-3 py-1 rounded-lg bg-purple-50 border border-purple-200 font-mono font-bold text-purple-900">
                            {coupon.code}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-bold text-stone-900">
                          {coupon.type === 'percentage' ? (
                            <span className="inline-flex items-center gap-1 text-purple-700">
                              <Percent className="w-3.5 h-3.5" />
                              {coupon.value}% OFF
                            </span>
                          ) : (
                            <span className="text-amber-700">{formatPrice(coupon.value)} OFF</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-stone-600">
                          {coupon.minOrder > 0 ? formatPrice(coupon.minOrder) : 'No minimum'}
                        </td>
                        <td className="py-3.5 px-4 text-stone-600">
                          <span className="inline-flex items-center gap-1">
                            <Users className="w-3.5 h-3.5 text-stone-400" />
                            {coupon.usedCount}
                            {coupon.maxUses ? ` / ${coupon.maxUses}` : ' (∞)'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-stone-600">
                          {coupon.expiresAt ? (
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5 text-stone-400" />
                              {new Date(coupon.expiresAt).toLocaleDateString('en-IN')}
                            </span>
                          ) : (
                            'No expiry'
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-bold ${
                              !coupon.isActive
                                ? 'bg-stone-100 text-stone-600'
                                : isExpired
                                ? 'bg-rose-100 text-rose-700'
                                : 'bg-emerald-100 text-emerald-700'
                            }`}
                          >
                            {!coupon.isActive ? 'Paused' : isExpired ? 'Expired' : 'Active'}
                          </span>
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => startEdit(coupon)}
                              className="px-3 py-1.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-800 text-xs font-bold"
                            >
                              Edit %
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleActive(coupon)}
                              className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold"
                            >
                              {coupon.isActive ? 'Pause' : 'Enable'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(coupon)}
                              aria-label={`Delete coupon ${coupon.code}`}
                              className="p-2 rounded-xl text-rose-500 hover:bg-rose-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </div>
  )
}
