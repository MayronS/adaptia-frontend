// pages/aluno/hooks/useAlunoData.js
import { useState, useEffect, useCallback, useMemo } from 'react'
import {
  getDashboardAluno,
  getTopicos,
  getMaterias,
  listarConvitesAluno,
  listarTurmasAluno,
  adicionarMateria,
  removerMateria,
  responderConvite
} from '../../../services/dataService'
import { groupTopicosByMateria, enrichMateria } from '../../../utils/materiaHelpers'

export function useAlunoData(user, refreshDash) {
  const [dashboard, setDashboard] = useState(null)
  const [topicos, setTopicos] = useState([])
  const [catalogo, setCatalogo] = useState([])
  const [convites, setConvites] = useState([])
  const [turmas, setTurmas] = useState([])
  const [userInfo, setUserInfo] = useState(user)

  const [loadingDash, setLoadingDash] = useState(true)
  const [loadingTop, setLoadingTop] = useState(true)

  const [removingId, setRemovingId] = useState(null)
  const [addingId, setAddingId] = useState(null)
  const [addedId, setAddedId] = useState(null)
  const [respondendo, setRespondendo] = useState(null)

  const fetchDashboard = useCallback(async () => {
    try {
      setLoadingDash(true)
      const data = await getDashboardAluno()
      setDashboard(data)
      if (data?.usuario) setUserInfo(prev => ({ ...prev, ...data.usuario }))
    } catch (e) {
      console.error('Erro ao carregar dashboard:', e)
    } finally {
      setLoadingDash(false)
    }
  }, [])

  const fetchTopicos = useCallback(async () => {
    try {
      setLoadingTop(true)
      const data = await getTopicos()
      setTopicos(data ?? [])
    } catch (e) {
      console.error('Erro ao carregar tópicos:', e)
    } finally {
      setLoadingTop(false)
    }
  }, [])

  const fetchCatalogo = useCallback(async () => {
    try {
      const data = await getMaterias()
      setCatalogo(data ?? [])
    } catch (e) {
      console.error('Erro ao carregar catálogo:', e)
    }
  }, [])

  useEffect(() => {
    fetchDashboard()
    fetchTopicos()
    fetchCatalogo()
    listarConvitesAluno()
      .then(data => setConvites(data.filter(c => c.status === 'pendente')))
      .catch(() => {})
    listarTurmasAluno().then(setTurmas).catch(() => {})
  }, [fetchDashboard, fetchTopicos, fetchCatalogo])

  useEffect(() => {
    if (refreshDash > 0) fetchDashboard()
  }, [refreshDash, fetchDashboard])

  // ── Derived state ─────────────────────────────────────────────────────────

  const userSubjects = useMemo(() => {
    const grupos = groupTopicosByMateria(topicos)
    if (!catalogo.length) return grupos
    const catalogoMap = Object.fromEntries(catalogo.map(m => [m.id, m]))
    return grupos.map(s => {
      const cat = catalogoMap[s.materia_id]
      if (!cat) return s
      return {
        ...s,
        ...(cat.area ? { area: cat.area } : {}),
        ...(cat.criado_por_nome ? { criado_por_nome: cat.criado_por_nome } : {})
      }
    })
  }, [topicos, catalogo])

  const userSubjectIds = useMemo(() => userSubjects.map(s => s.materia_id), [userSubjects])

  const allSubjectsCatalog = useMemo(
    () => catalogo.map(m => enrichMateria({ ...m, nome: m.nome })),
    [catalogo]
  )

  // ── Actions ───────────────────────────────────────────────────────────────

  const handleRemoveSubject = async id => {
    setRemovingId(id)
    try {
      await removerMateria(id)
      await fetchTopicos()
    } catch (e) {
      console.error('Erro ao remover matéria:', e)
    } finally {
      setRemovingId(null)
    }
  }

  const handleAddSubject = async subject => {
    const materiaId = subject.id
    if (!materiaId || addingId) return
    try {
      setAddingId(materiaId)
      setAddedId(materiaId)
      await adicionarMateria(materiaId)
      await fetchTopicos()
    } catch (e) {
      console.error('Erro ao adicionar matéria:', e)
    } finally {
      setAddingId(null)
      setTimeout(() => setAddedId(null), 2000)
    }
  }

  const handleResponderConvite = async (id, aceitar) => {
    setRespondendo(id)
    try {
      await responderConvite(id, aceitar)
      setConvites(prev => prev.filter(c => c.id !== id))
    } catch {
      // silently fail
    } finally {
      setRespondendo(null)
    }
  }

  return {
    // state
    dashboard, topicos, catalogo, convites, turmas, userInfo,
    loadingDash, loadingTop,
    removingId, addingId, addedId, respondendo,
    // derived
    userSubjects, userSubjectIds, allSubjectsCatalog,
    // actions
    fetchDashboard, fetchTopicos,
    handleRemoveSubject, handleAddSubject, handleResponderConvite,
    setUserInfo
  }
}
