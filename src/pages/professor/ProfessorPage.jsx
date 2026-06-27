// pages/professor/ProfessorPage.jsx
import { useState } from 'react'
import { useIsMobile } from '../../hooks/useIsMobile'
import { useProfessorData } from './hooks/useProfessorData'
import { Toast } from '../../components/ui/index'
import Sidebar from '../../components/layout/Sidebar'
import ModalAlterarSenha from '../../components/modals/ModalAlterarSenha'
import ModalPalavraChave from '../../components/modals/ModalPalavraChave'
import TabHome from './components/TabHome'
import TabTurma from './components/TabTurma'
import TabConvites from './components/TabConvites'
import TabTurmas from './components/TabTurmas'
import TabMaterias from './components/TabMaterias'

export default function ProfessorPage({ user, onLogout }) {
  const [tab, setTab] = useState('home')
  const [modalSenha, setModalSenha] = useState(false)
  const [modalPalavraChave, setModalPalavraChave] = useState(false)
  const isMobile = useIsMobile()

  const { dash, loadingDash, userInfo, setUserInfo, toast } =
    useProfessorData(user)

  const initials = (user.name || user.email || 'P')
    .split(' ')
    .slice(0, 2)
    .map(n => n[0])
    .join('')
    .toUpperCase()

  const navItems = [
    { id: 'home', icon: '📊', label: 'Visão geral' },
    { id: 'turma', icon: '👥', label: 'Minha turma' },
    { id: 'convites', icon: '📨', label: 'Convites' },
    { id: 'turmas', icon: '🏫', label: 'Turmas' },
    { id: 'materias', icon: '📚', label: 'Matérias' }
  ]

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: isMobile ? 'column' : 'row',
        minHeight: '100vh',
        background: '#f8fafc',
        fontFamily: "'DM Sans', sans-serif"
      }}
    >
      <Sidebar
        navItems={navItems}
        activeTab={tab}
        onNavClick={item => setTab(item.id)}
        user={{ ...user, perfil: 'professor' }}
        initials={initials}
        onAlterarSenha={() => setModalSenha(true)}
        onPalavraChave={() => setModalPalavraChave(true)}
        userInfo={userInfo}
        onLogout={onLogout}
        accentColor="#7c3aed"
      />

      <div
        className="flex-1 overflow-y-auto"
        style={{ padding: isMobile ? '16px' : '28px 32px' }}
      >
        {tab === 'home' && (
          <TabHome
            dash={dash}
            loading={loadingDash}
            userInfo={userInfo}
            onAbrirPalavraChave={() => setModalPalavraChave(true)}
          />
        )}
        {tab === 'turma' && (
          <TabTurma alunos={dash.alunos} loading={loadingDash} />
        )}
        {tab === 'convites' && <TabConvites show={tab === 'convites'} />}
        {tab === 'turmas' && <TabTurmas show={tab === 'turmas'} />}
        {tab === 'materias' && (
          <TabMaterias show={tab === 'materias'} user={userInfo} />
        )}
      </div>

      <Toast msg={toast.msg} type={toast.type} />

      {modalSenha && <ModalAlterarSenha onClose={() => setModalSenha(false)} />}
      {modalPalavraChave && (
        <ModalPalavraChave
          user={userInfo}
          onClose={() => setModalPalavraChave(false)}
          onSave={updated =>
            setUserInfo(prev => ({
              ...prev,
              tem_palavra_chave: true,
              palavra_chave_dica:
                updated?.palavra_chave_dica ?? prev?.palavra_chave_dica
            }))
          }
        />
      )}
    </div>
  )
}
