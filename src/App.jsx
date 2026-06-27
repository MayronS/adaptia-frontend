import { useState, useEffect } from 'react'
import { AuthProvider, useAuth } from './context/AuthContext'
import './styles/global.css'

import LoginPage     from './pages/LoginPage'
import AlunoPage     from './pages/aluno/AlunoPage'
import ProfessorPage from './pages/professor/ProfessorPage'
import AdminPage     from './pages/admin/AdminPage'
import QuizPage      from './pages/QuizPage'

function Router() {
  const { user, logout, loading } = useAuth()
  const [screen, setScreen]       = useState('dashboard')
  const [refreshDash, setRefreshDash] = useState(0)

  useEffect(() => { if (user) setScreen('dashboard') }, [user])

  if (loading) {
    return (
      <div style={{ minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center',background:'#f8fafc' }}>
        <div style={{ fontFamily:"'Sora',sans-serif",fontSize:24,fontWeight:700,color:'#1a6cf6' }}>AdaptIA</div>
      </div>
    )
  }

  if (!user) return <LoginPage onLogin={() => {}} />

  const perfil = user.perfil || user.role || (user.perfis && user.perfis[0])

  if (perfil === 'admin') return <AdminPage user={user} onLogout={logout} />

  if (screen === 'quiz') {
    return <QuizPage user={user} onBack={() => { setScreen('dashboard'); setRefreshDash(r => r + 1) }} />
  }

  if (perfil === 'professor') return <ProfessorPage user={user} onLogout={logout} />

  return <AlunoPage user={user} onStartQuiz={() => setScreen('quiz')} refreshDash={refreshDash} onLogout={logout} />
}

export default function App() {
  return (
    <AuthProvider>
      <Router />
    </AuthProvider>
  )
}
