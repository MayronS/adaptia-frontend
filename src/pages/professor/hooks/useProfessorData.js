// pages/professor/hooks/useProfessorData.js
import { useState, useEffect } from 'react'
import { getDashboardProfessor } from '../../../services/dataService'
import { useToast } from '../../../hooks/useToast'

export function useProfessorData(user) {
  const { toast, show: showToast } = useToast()
  const [userInfo, setUserInfo] = useState(user)
  const [dash, setDash] = useState({
    media_turma: 0, total_alunos: 0, alunos_ativos: 0, precisam_apoio: 0, alunos: []
  })
  const [loadingDash, setLoadingDash] = useState(true)

  useEffect(() => {
    getDashboardProfessor()
      .then(data => {
        setDash(data)
        if (data?.usuario) setUserInfo(prev => ({ ...prev, ...data.usuario }))
      })
      .catch(() => showToast('Erro ao carregar dashboard', 'error'))
      .finally(() => setLoadingDash(false))
  }, [])

  return { dash, loadingDash, userInfo, setUserInfo, toast, showToast }
}
