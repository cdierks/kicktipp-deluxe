'use client'

import { useServerInsertedHTML } from 'next/navigation'
import { createContext, useContext, useLayoutEffect, useRef, useState } from 'react'

type Theme = 'light' | 'dark' | 'system'
type ThemeState = {
  theme: Theme
  resolvedTheme: 'light' | 'dark'
  setTheme: (value: string) => void
}

const ThemeContext = createContext<ThemeState | null>(null)

export function useTheme() {
  const value = useContext(ThemeContext)
  if (!value) throw new Error('useTheme requires ThemeProvider')
  return value
}

function normalize(value: string | null): Theme {
  return value === 'dark' || value === 'light' ? value : 'system'
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // Set the theme before first paint without rendering a script on the client.
  const inserted = useRef(false)
  useServerInsertedHTML(() => {
    if (inserted.current) return null
    inserted.current = true
    return <script dangerouslySetInnerHTML={{ __html: `
      (() => {
        let theme
        try { theme = localStorage.getItem('theme') } catch {}
        if (theme !== 'light' && theme !== 'dark') {
          theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
        }
        document.documentElement.classList.add(theme)
        document.documentElement.style.colorScheme = theme
      })()
    ` }} />
  })

  const [theme, updateTheme] = useState<Theme>('system')
  const [dark, setDark] = useState(false)
  const resolvedTheme = theme === 'system' ? (dark ? 'dark' : 'light') : theme

  useLayoutEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const syncSystem = () => setDark(media.matches)
    const syncStorage = () => {
      try {
        updateTheme(normalize(localStorage.getItem('theme')))
      } catch {
        // Storage may be disabled.
      }
    }
    syncSystem()
    syncStorage()
    media.addEventListener('change', syncSystem)
    window.addEventListener('storage', syncStorage)
    return () => {
      media.removeEventListener('change', syncSystem)
      window.removeEventListener('storage', syncStorage)
    }
  }, [])

  useLayoutEffect(() => {
    const root = document.documentElement
    root.classList.remove('light', 'dark')
    root.classList.add(resolvedTheme)
    root.style.colorScheme = resolvedTheme
  }, [resolvedTheme])

  function setTheme(value: string) {
    const next = normalize(value)
    updateTheme(next)
    try {
      localStorage.setItem('theme', next)
    } catch {
      // Keep the selection in memory.
    }
  }

  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}
