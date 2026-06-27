// pages/aluno/AlunoPage.jsx
import { useState, useMemo } from 'react'
import { useIsMobile } from '../../hooks/useIsMobile'
import { useAlunoData } from './hooks/useAlunoData'
import Sidebar from '../../components/layout/Sidebar'
import ModalAlterarSenha from '../../components/modals/ModalAlterarSenha'
import ModalPalavraChave from '../../components/modals/ModalPalavraChave'
import HomeTab from './components/HomeTab'
import MateriasTab from './components/MateriasTab'
import PesquisaTab from './components/PesquisaTab'
import ConquistasTab from './components/ConquistasTab'
import TurmaAlunoTab from './components/TurmaAlunoTab'
import MateriaDentroPage from '../MateriaDentroPage'
import RecomendacoesPage from '../RecomendacoesPage'

export default function AlunoPage({
  user,
  onStartQuiz,
  refreshDash = 0,
  onLogout
}) {
  const isMobile = useIsMobile()
  const [activeTab, setActiveTab] = useState('home')
  const [selectedSubject, setSelectedSubject] = useState(null)
  const [turmaAtiva, setTurmaAtiva] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [searchFilter, setSearchFilter] = useState('Todas')
  const [modalSenha, setModalSenha] = useState(false)
  const [modalPalavraChave, setModalPalavraChave] = useState(false)

  const {
    dashboard,
    convites,
    turmas,
    userInfo,
    loadingDash,
    loadingTop,
    removingId,
    addingId,
    addedId,
    respondendo,
    userSubjects,
    userSubjectIds,
    allSubjectsCatalog,
    fetchDashboard,
    fetchTopicos,
    handleRemoveSubject,
    handleAddSubject,
    handleResponderConvite,
    setUserInfo
  } = useAlunoData(user, refreshDash)

  const areas = useMemo(
    () => [
      'Todas',
      ...Array.from(new Set(allSubjectsCatalog.map(s => s.area)))
    ],
    [allSubjectsCatalog]
  )

  const searchResults = useMemo(() => {
    const q = searchQuery.toLowerCase().trim()
    return allSubjectsCatalog.filter(s => {
      const matchText =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.area.toLowerCase().includes(q)
      const matchArea = searchFilter === 'Todas' || s.area === searchFilter
      return matchText && matchArea
    })
  }, [allSubjectsCatalog, searchQuery, searchFilter])

  const navItems = [
    { id: 'home', icon: '🏠', label: 'Início' },
    {
      id: 'materias',
      icon: '📚',
      label: 'Minhas matérias',
      badge: userSubjects.length
    },
    { id: 'pesquisa', icon: '🔍', label: 'Pesquisar matérias' },
    { id: 'recomendados', icon: '✨', label: 'Recomendados' },
    { id: 'conquistas', icon: '🏆', label: 'Conquistas' },
    ...turmas.map(t => ({
      id: `turma_${t.id}`,
      icon: '🏫',
      label: t.nome,
      turmaId: t.id
    }))
  ]

  const handleNavClick = item => {
    if (item.turmaId)
      setTurmaAtiva(turmas.find(t => t.id === item.turmaId) || null)
    setActiveTab(item.id)
  }

  const initials = (user.name ?? '?')
    .split(' ')
    .map(w => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  if (selectedSubject) {
    return (
      <MateriaDentroPage
        subject={selectedSubject}
        onDashboardUpdate={fetchDashboard}
        onBack={() => {
          setSelectedSubject(null)
          fetchTopicos()
          fetchDashboard()
        }}
      />
    )
  }

  return (
    <div
      className="min-h-screen bg-gray-50"
      style={{ fontFamily: "'DM Sans', sans-serif" }}
    >
      {/* No mobile: flex-col → header em cima. No desktop: flex-row → sidebar lateral */}
      <div
        style={{
          display: 'flex',
          flexDirection: isMobile ? 'column' : 'row',
          minHeight: '100vh'
        }}
      >
        <Sidebar
          navItems={navItems}
          activeTab={activeTab}
          onNavClick={handleNavClick}
          user={user}
          initials={initials}
          loadingBadge={loadingTop}
          onAlterarSenha={() => setModalSenha(true)}
          onPalavraChave={() => setModalPalavraChave(true)}
          userInfo={userInfo}
          onLogout={onLogout}
        />

        <div
          className="flex-1 overflow-y-auto"
          style={{ padding: isMobile ? '16px 16px 24px' : '28px 32px' }}
        >
          {/* Banner convites pendentes */}
          {convites.length > 0 && (
            <div className="fixed top-14 left-0 right-0 z-[90] bg-yellow-50 border-b border-yellow-300 px-6">
              {convites.map(c => (
                <div
                  key={c.id}
                  className="flex items-center gap-3 py-2.5 border-b border-yellow-100"
                >
                  <span className="text-lg">📨</span>
                  <div className="flex-1 text-[13px] text-yellow-800">
                    <strong>
                      {c.professor?.nome ||
                        c.professor?.email ||
                        'Um professor'}
                    </strong>{' '}
                    quer te orientar. Deseja aceitar?
                  </div>
                  <button
                    onClick={() => handleResponderConvite(c.id, true)}
                    disabled={respondendo === c.id}
                    className="py-[5px] px-[14px] rounded-lg border-none bg-green-600 text-white text-xs font-semibold cursor-pointer"
                  >
                    ✓ Aceitar
                  </button>
                  <button
                    onClick={() => handleResponderConvite(c.id, false)}
                    disabled={respondendo === c.id}
                    className="py-[5px] px-[14px] rounded-lg border border-yellow-300 bg-transparent text-yellow-800 text-xs font-semibold cursor-pointer"
                  >
                    ✗ Recusar
                  </button>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'home' && (
            <HomeTab
              user={user}
              userInfo={userInfo}
              userSubjects={userSubjects}
              dashboard={dashboard}
              loading={loadingDash || loadingTop}
              onDashboardUpdate={fetchDashboard}
              onAbrirPalavraChave={() => setModalPalavraChave(true)}
              onSelectSubject={setSelectedSubject}
            />
          )}
          {activeTab === 'materias' && (
            <MateriasTab
              userSubjects={userSubjects}
              loading={loadingTop}
              removingId={removingId}
              onRemove={handleRemoveSubject}
              onGoSearch={() => setActiveTab('pesquisa')}
              onSelectSubject={setSelectedSubject}
            />
          )}
          {activeTab === 'pesquisa' && (
            <PesquisaTab
              searchInput={searchInput}
              setSearchInput={setSearchInput}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              searchFilter={searchFilter}
              setSearchFilter={setSearchFilter}
              searchResults={searchResults}
              userSubjectIds={userSubjectIds}
              areas={areas}
              addedId={addedId}
              addingId={addingId}
              onAdd={handleAddSubject}
              onSelectSubject={setSelectedSubject}
            />
          )}
          {activeTab === 'recomendados' && <RecomendacoesPage />}
          {activeTab === 'conquistas' && (
            <ConquistasTab dashboard={dashboard} />
          )}
          {activeTab.startsWith('turma_') && turmaAtiva && (
            <TurmaAlunoTab
              turma={turmaAtiva}
              onBack={() => {
                setActiveTab('home')
                fetchDashboard()
              }}
            />
          )}
        </div>
      </div>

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
