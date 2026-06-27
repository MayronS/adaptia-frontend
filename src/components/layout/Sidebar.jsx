// components/layout/Sidebar.jsx
import { useState } from 'react'
import { useTheme } from '../../hooks/useTheme'
import { Sun, Moon } from 'lucide-react'
import { useIsMobile } from '../../hooks/useIsMobile'
import { FEEDBACK_URL } from '../../constants/colors'

export default function Sidebar({
  navItems,
  activeTab,
  onNavClick,
  user,
  initials,
  loadingBadge,
  onAlterarSenha,
  onPalavraChave,
  userInfo,
  onLogout
}) {
  const isMobile = useIsMobile()
  const [menuAberto, setMenuAberto] = useState(false)
  const { dark, toggleTheme } = useTheme()

  const NavButton = ({ item, onClose }) => (
    <button
      key={item.id}
      onClick={() => {
        onNavClick(item)
        onClose?.()
      }}
      className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-[10px] border-none text-sm cursor-pointer mb-0.5 text-left transition-all"
      style={{
        background: activeTab === item.id ? '#e8f0fe' : 'transparent',
        color: activeTab === item.id ? '#1a6cf6' : '#64748b',
        fontWeight: activeTab === item.id ? 600 : 400
      }}
    >
      <span>{item.icon}</span>
      <span className="flex-1">{item.label}</span>
      {item.newBadge && (
        <span className="text-[9px] font-bold py-[1px] px-1.5 rounded-full bg-blue-600 text-white">
          NOVO
        </span>
      )}
      {item.badge !== undefined && (
        <span
          className="text-[10px] font-bold min-w-[18px] h-[18px] flex items-center justify-center rounded-full px-[5px]"
          style={{
            background: activeTab === item.id ? '#1a6cf6' : '#e2e8f0',
            color: activeTab === item.id ? '#fff' : '#64748b'
          }}
        >
          {loadingBadge ? '…' : item.badge}
        </span>
      )}
    </button>
  )

  const UserFooter = ({ compact = false }) => (
    <div
      className={
        compact
          ? 'p-4 border-t border-gray-100'
          : 'px-3 py-4 border-t border-gray-100'
      }
    >
      <div className="flex items-center gap-2.5 px-3 py-2">
        <div className="w-[34px] h-[34px] rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold">
          {initials}
        </div>
        <div>
          <div className="text-[13px] font-medium text-gray-800">
            {user.name}
          </div>
          <div className="text-[11px] text-gray-400 capitalize">
            {user.perfil || 'aluno'}
          </div>
        </div>
      </div>
      <button
        onClick={onAlterarSenha}
        className="mt-2.5 w-full py-2 border border-gray-200 rounded-lg bg-white text-xs text-gray-500 cursor-pointer"
      >
        🔑 Alterar senha
      </button>
      <button
        onClick={onPalavraChave}
        className="mt-1.5 w-full py-2 border border-gray-200 rounded-lg bg-white text-xs text-gray-500 cursor-pointer"
      >
        🗝️{' '}
        {userInfo?.tem_palavra_chave
          ? 'Editar palavra-chave'
          : 'Criar palavra-chave'}
      </button>
      <a
        href={FEEDBACK_URL}
        target="_blank"
        rel="noopener noreferrer"
        style={{
          marginTop: 6,
          display: 'block',
          width: '100%',
          padding: '8px',
          border: '1px solid #bfdbfe',
          borderRadius: 8,
          background: '#eff6ff',
          fontSize: 12,
          color: '#1a6cf6',
          fontWeight: 600,
          cursor: 'pointer',
          textAlign: 'center',
          textDecoration: 'none',
          boxSizing: 'border-box'
        }}
      >
        💬 Enviar feedback
      </a>
      {onLogout && (
        <button
          onClick={onLogout}
          style={{
            marginTop: 6,
            width: '100%',
            padding: '8px',
            border: '1px solid #e2e8f0',
            borderRadius: 8,
            background: '#fff',
            fontSize: 12,
            color: '#64748b',
            cursor: 'pointer'
          }}
        >
          Sair
        </button>
      )}
    </div>
  )

  if (isMobile) {
    return (
      <>
        {/* Mobile Header */}
        <div className="sticky top-0 z-[100] bg-white border-b border-gray-200 h-[52px] flex items-center justify-between px-4">
          <button
            onClick={() => setMenuAberto(true)}
            className="bg-transparent border-none cursor-pointer flex flex-col gap-[5px] p-1"
          >
            {[0, 1, 2].map(i => (
              <span
                key={i}
                className="hamburger-bar block w-[22px] h-[2px] bg-gray-800 rounded-sm"
              />
            ))}
          </button>
          <button
            onClick={() => onNavClick({ id: 'home' })}
            className="bg-transparent border-none cursor-pointer text-lg font-bold text-blue-600"
            style={{ fontFamily: "'Sora', sans-serif" }}
          >
            AdaptIA
          </button>
          <div className="flex items-center gap-2">
            <div className="w-[34px] h-[34px] rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold">
              {initials}
            </div>
            {onLogout && (
              <button
                onClick={onLogout}
                className="py-[5px] px-[10px] border border-gray-200 rounded-lg bg-white text-xs text-gray-500 cursor-pointer"
              >
                Sair
              </button>
            )}
          </div>
        </div>

        {/* Drawer */}
        {menuAberto && (
          <div
            onClick={() => setMenuAberto(false)}
            className="fixed inset-0 bg-black/40 z-[150]"
          />
        )}
        <div
          className="fixed top-0 left-0 bottom-0 z-[200] w-[260px] bg-white flex flex-col"
          style={{
            boxShadow: '4px 0 24px rgba(0,0,0,.15)',
            transform: menuAberto ? 'translateX(0)' : 'translateX(-100%)',
            transition: 'transform .25s ease'
          }}
        >
          <div className="px-5 pt-5 pb-4 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div
                className="text-xl font-bold text-blue-600"
                style={{ fontFamily: "'Sora', sans-serif" }}
              >
                AdaptIA
              </div>
              <button
                onClick={toggleTheme}
                title={dark ? 'Modo claro' : 'Modo escuro'}
                style={{
                  background: dark ? '#334155' : '#f1f5f9',
                  border: 'none',
                  borderRadius: 8,
                  width: 28,
                  height: 28,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  fontSize: 14,
                  transition: 'background 0.2s'
                }}
              >
                {dark ? <Sun size={15} /> : <Moon size={15} />}
              </button>
            </div>
            <button
              onClick={() => setMenuAberto(false)}
              className="bg-transparent border-none text-[22px] cursor-pointer text-gray-400"
            >
              ×
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-3">
            {navItems.map(item => (
              <NavButton
                key={item.id}
                item={item}
                onClose={() => setMenuAberto(false)}
              />
            ))}
          </div>
          <UserFooter compact />
        </div>
      </>
    )
  }

  // Desktop Sidebar
  return (
    <div className="w-[220px] bg-white border-r border-gray-200 flex flex-col py-6 sticky top-0 h-screen">
      <div className="px-5 pb-6 border-b border-gray-100 flex items-center justify-between">
        <button
          onClick={() => onNavClick({ id: 'home' })}
          className="bg-transparent border-none cursor-pointer font-bold text-xl text-blue-600 p-0"
          style={{ fontFamily: "'Sora', sans-serif" }}
        >
          AdaptIA
        </button>
        <button
          onClick={toggleTheme}
          title={dark ? 'Modo claro' : 'Modo escuro'}
          style={{
            background: dark ? '#334155' : '#f1f5f9',
            border: 'none',
            borderRadius: 8,
            width: 30,
            height: 30,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            fontSize: 15,
            transition: 'background 0.2s'
          }}
        >
          {dark ? <Sun size={15} /> : <Moon size={15} />}
        </button>
      </div>
      <div className="px-3 py-4 flex-1">
        {navItems.map(item => (
          <NavButton key={item.id} item={item} />
        ))}
      </div>
      <UserFooter />
    </div>
  )
}
