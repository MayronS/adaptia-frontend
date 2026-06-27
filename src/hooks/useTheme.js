import { useState, useEffect } from 'react'

export function useTheme() {
  const [dark, setDark] = useState(() => {
    return localStorage.getItem('adaptia_theme') === 'dark'
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light')
    localStorage.setItem('adaptia_theme', dark ? 'dark' : 'light')
  }, [dark])

  // Aplica o tema salvo na primeira renderização
  useEffect(() => {
    const saved = localStorage.getItem('adaptia_theme')
    if (saved === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark')
    }
  }, [])

  const toggleTheme = () => setDark(d => !d)

  return { dark, toggleTheme }
}
