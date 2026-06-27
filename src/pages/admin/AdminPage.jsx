// pages/admin/AdminPage.jsx
import { useState, useCallback } from 'react'
import { api } from '../../services/api'
import TabConteudo from './components/TabConteudo'
import TabAnalise from './components/TabAnalise'

export default function AdminPage({ user, onLogout }) {
  const [aba, setAba] = useState('conteudo')
  const [analise, setAnalise] = useState(null)
  const [loadingAnalise, setLoadingAnalise] = useState(false)

  const initials = (user.name || user.email || 'A')
    .split(' ')
    .slice(0, 2)
    .map(n => n[0])
    .join('')
    .toUpperCase()

  const fetchAnalise = useCallback(async () => {
    setLoadingAnalise(true)
    try {
      setAnalise(await api.get('/admin/analise'))
    } catch {
      console.error('Erro ao carregar análise')
    } finally {
      setLoadingAnalise(false)
    }
  }, [])

  const handleAnaClick = () => {
    setAba('analise')
    if (!analise) fetchAnalise()
  }

  return (
    <div
      className="min-h-screen bg-gray-50"
      style={{ fontFamily: "'DM Sans', sans-serif" }}
    >
      {/* Header — desktop: tudo em uma linha | mobile: logo+sair em cima, tabs embaixo */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-50">
        {/* Desktop: linha única com tudo */}
        <div className="hidden sm:flex px-6 h-14 items-center justify-between">
          <div
            className="text-lg font-bold text-red-600"
            style={{ fontFamily: "'Sora', sans-serif" }}
          >
            AdaptIA{' '}
            <span className="text-xs font-medium text-gray-400">Admin</span>
          </div>

          <div className="flex items-center gap-3">
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                background: '#dc2626',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
                fontSize: 12,
                fontWeight: 700
              }}
            >
              {initials}
            </div>
            <div>
              <div className="text-[13px] font-medium text-gray-800">
                {user.name || user.email}
              </div>
              <div className="text-[11px] text-red-600 font-semibold">
                Administrador
              </div>
            </div>
            <div className="flex gap-1.5 mr-2">
              <button
                onClick={() => setAba('conteudo')}
                className="py-1.5 px-3 rounded-lg text-xs font-semibold cursor-pointer border"
                style={{
                  background: aba === 'conteudo' ? '#eff6ff' : '#fff',
                  color: aba === 'conteudo' ? '#1a6cf6' : '#64748b',
                  borderColor: aba === 'conteudo' ? '#1a6cf6' : '#e2e8f0'
                }}
              >
                📋 Conteúdo
              </button>
              <button
                onClick={handleAnaClick}
                className="py-1.5 px-3 rounded-lg text-xs font-semibold cursor-pointer border"
                style={{
                  background: aba === 'analise' ? '#fef3c7' : '#fff',
                  color: aba === 'analise' ? '#b45309' : '#64748b',
                  borderColor: aba === 'analise' ? '#f59e0b' : '#e2e8f0'
                }}
              >
                📊 Análise
              </button>
            </div>
            <button
              onClick={onLogout}
              className="ml-2 py-1.5 px-3.5 border border-gray-200 rounded-lg bg-white text-xs text-gray-600 cursor-pointer"
            >
              Sair
            </button>
          </div>
        </div>

        {/* Mobile: logo+sair em cima, tabs embaixo */}
        <div className="sm:hidden">
          <div className="px-4 h-14 flex items-center justify-between gap-2">
            <div
              className="text-lg font-bold text-red-600 shrink-0"
              style={{ fontFamily: "'Sora', sans-serif" }}
            >
              AdaptIA{' '}
              <span className="text-xs font-medium text-gray-400">Admin</span>
            </div>
            <div className="flex items-center gap-2">
              <div
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: '50%',
                  background: '#dc2626',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#fff',
                  fontSize: 11,
                  fontWeight: 700
                }}
              >
                {initials}
              </div>
              <button
                onClick={onLogout}
                className="py-1.5 px-3 border border-gray-200 rounded-lg bg-white text-xs text-gray-600 cursor-pointer"
              >
                Sair
              </button>
            </div>
          </div>
          <div className="flex border-t border-gray-100">
            <button
              onClick={() => setAba('conteudo')}
              className="flex-1 py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
              style={{
                background: aba === 'conteudo' ? '#eff6ff' : '#fff',
                color: aba === 'conteudo' ? '#1a6cf6' : '#64748b',
                borderBottom:
                  aba === 'conteudo'
                    ? '2px solid #1a6cf6'
                    : '2px solid transparent'
              }}
            >
              📋 Conteúdo
            </button>
            <button
              onClick={handleAnaClick}
              className="flex-1 py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
              style={{
                background: aba === 'analise' ? '#fef3c7' : '#fff',
                color: aba === 'analise' ? '#b45309' : '#64748b',
                borderBottom:
                  aba === 'analise'
                    ? '2px solid #f59e0b'
                    : '2px solid transparent'
              }}
            >
              📊 Análise
            </button>
          </div>
        </div>
      </div>

      {/* Corpo */}
      {aba === 'analise' ? (
        <TabAnalise
          dados={analise}
          loading={loadingAnalise}
          onRefresh={fetchAnalise}
        />
      ) : (
        <TabConteudo />
      )}
    </div>
  )
}
