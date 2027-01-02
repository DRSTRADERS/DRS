'use client'

import { createContext, useCallback, useContext, useEffect, useState } from 'react'

export type AdminThemeMode = 'light' | 'dark'

interface AdminThemeContextValue {
  theme: AdminThemeMode
  setTheme: (mode: AdminThemeMode) => void
  toggleTheme: () => void
  isCommandOpen: boolean
  openCommandPalette: () => void
  closeCommandPalette: () => void
  mounted: boolean
}

const STORAGE_KEY = 'drs-admin-v6-theme'

const AdminThemeContext = createContext<AdminThemeContextValue>({
  theme: 'light',
  setTheme: () => {},
  toggleTheme: () => {},
  isCommandOpen: false,
  openCommandPalette: () => {},
  closeCommandPalette: () => {},
  mounted: false,
})

export function AdminThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<AdminThemeMode>('light')
  const [isCommandOpen, setIsCommandOpen] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY)
      if (saved === 'dark' || saved === 'light') {
        setThemeState(saved)
      }
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }, [])

  const setTheme = useCallback((mode: AdminThemeMode) => {
    setThemeState(mode)
    try {
      window.localStorage.setItem(STORAGE_KEY, mode)
    } catch {
      // Ignore storage errors
    }
  }, [])

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark')
  }, [theme, setTheme])

  const openCommandPalette = useCallback(() => setIsCommandOpen(true), [])
  const closeCommandPalette = useCallback(() => setIsCommandOpen(false), [])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setIsCommandOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <AdminThemeContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
        isCommandOpen,
        openCommandPalette,
        closeCommandPalette,
        mounted,
      }}
    >
      {children}
    </AdminThemeContext.Provider>
  )
}

export function useAdminTheme() {
  return useContext(AdminThemeContext)
}
