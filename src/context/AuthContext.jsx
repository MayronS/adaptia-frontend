import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback
} from 'react'
import { loginApi, logoutApi, getStoredUser } from '../services/authService'
import { api } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // Restaura sessão ao recarregar a página
  useEffect(() => {
    const stored = getStoredUser()
    if (stored) setUser(stored)
    setLoading(false)
  }, [])

  // Escuta logout forçado (token expirado)
  useEffect(() => {
    const handle = () => setUser(null)
    window.addEventListener('adaptia:logout', handle)
    return () => window.removeEventListener('adaptia:logout', handle)
  }, [])

  const login = useCallback(async (email, password, perfil = null) => {
    const userData = await loginApi(email, password, perfil)

    const perfilAtivo = userData.perfil || userData.role

    if (perfilAtivo === 'admin') {
      userData.name = email.replace('/admin', '')
      userData.initials = userData.name.slice(0, 2).toUpperCase()
      localStorage.setItem('adaptia_user', JSON.stringify(userData))
      setUser(userData)
      return userData
    }

    // Busca o nome real do usuário via /auth/me
    try {
      const me = await api.get('/auth/me')
      const nome = me?.nome || email.split('@')[0]
      userData.name = nome
      userData.initials = nome
        .split(' ')
        .slice(0, 2)
        .map(n => n[0])
        .join('')
        .toUpperCase()
      localStorage.setItem('adaptia_user', JSON.stringify(userData))
    } catch (_) {
      userData.name = email.split('@')[0]
      userData.initials = userData.name.slice(0, 2).toUpperCase()
      localStorage.setItem('adaptia_user', JSON.stringify(userData))
    }

    setUser(userData)
    return userData
  }, [])

  const logout = useCallback(() => {
    logoutApi()
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, setUser, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth deve ser usado dentro de <AuthProvider>')
  return ctx
}
