// pages/admin/hooks/useAdminConteudo.js
import { useState, useEffect, useCallback } from 'react'
import { api } from '../../../services/api'
import { useToast } from '../../../hooks/useToast'

export function useAdminConteudo() {
  const { toast, show: showToast } = useToast()

  const [materias, setMaterias]       = useState([])
  const [topicos, setTopicos]         = useState([])
  const [quizzes, setQuizzes]         = useState([])
  const [questoes, setQuestoes]       = useState([])
  const [materiaAtiva, setMateriaAtiva] = useState(null)
  const [topicoAtivo, setTopicoAtivo]   = useState(null)
  const [quizAtivo, setQuizAtivo]       = useState(null)
  const [loadingMaterias, setLoadingMaterias] = useState(false)

  const [modal, setModal]           = useState(null)
  const [editTarget, setEditTarget] = useState(null)

  const openModal  = (type, target = null) => { setModal(type); setEditTarget(target) }
  const closeModal = () => { setModal(null); setEditTarget(null) }

  // ── Carregamento ──────────────────────────────────────────────────────────
  const carregarMaterias = useCallback(async () => {
    setLoadingMaterias(true)
    try { setMaterias(await api.get('/admin/materias')) }
    catch { showToast('Erro ao carregar matérias', 'error') }
    finally { setLoadingMaterias(false) }
  }, [])

  const carregarTopicos = useCallback(async materiaId => {
    try { setTopicos(await api.get(`/admin/materias/${materiaId}/topicos`)) }
    catch { showToast('Erro ao carregar tópicos', 'error') }
  }, [])

  const carregarQuizzes = useCallback(async topicoId => {
    try { setQuizzes(await api.get(`/admin/topicos/${topicoId}/quizzes`)) }
    catch { showToast('Erro ao carregar quizzes', 'error') }
  }, [])

  useEffect(() => { carregarMaterias() }, [carregarMaterias])

  // ── Navegação ─────────────────────────────────────────────────────────────
  const selecionarMateria = async m => {
    setMateriaAtiva(m); setTopicoAtivo(null); setQuizAtivo(null)
    setQuizzes([]); setQuestoes([])
    await carregarTopicos(m.id)
  }

  const selecionarTopico = async t => {
    setTopicoAtivo(t); setQuizAtivo(null); setQuestoes([])
    await carregarQuizzes(t.id)
  }

  const selecionarQuiz = q => { setQuizAtivo(q); setQuestoes(q.questoes ?? []) }

  // ── CRUD Matéria ──────────────────────────────────────────────────────────
  const onSaveMateria = (result, isNew) => {
    setMaterias(p => isNew ? [...p, result] : p.map(m => m.id === result.id ? result : m))
    closeModal()
    showToast(isNew ? 'Matéria criada!' : 'Matéria atualizada!')
  }

  const deletarMateria = async m => {
    if (!confirm(`Excluir "${m.nome}"? Isso removerá todos os tópicos e quizzes.`)) return
    try {
      await api.delete(`/admin/materias/${m.id}`)
      setMaterias(p => p.filter(x => x.id !== m.id))
      if (materiaAtiva?.id === m.id) { setMateriaAtiva(null); setTopicos([]); setTopicoAtivo(null); setQuizzes([]); setQuizAtivo(null); setQuestoes([]) }
      showToast('Matéria excluída.')
    } catch { showToast('Erro ao excluir matéria', 'error') }
  }

  // ── CRUD Tópico ───────────────────────────────────────────────────────────
  const salvarTopico = async body => {
    try {
      const r = editTarget
        ? await api.put(`/admin/topicos/${editTarget.id}`, body)
        : await api.post(`/admin/materias/${materiaAtiva.id}/topicos`, body)
      setTopicos(p => editTarget ? p.map(t => t.id === r.id ? r : t) : [...p, r])
      closeModal(); showToast(editTarget ? 'Tópico atualizado!' : 'Tópico criado!')
    } catch { showToast('Erro ao salvar tópico', 'error') }
  }

  const deletarTopico = async t => {
    if (!confirm(`Excluir "${t.titulo}"? Isso removerá todos os quizzes.`)) return
    try {
      await api.delete(`/admin/topicos/${t.id}`)
      setTopicos(p => p.filter(x => x.id !== t.id))
      if (topicoAtivo?.id === t.id) { setTopicoAtivo(null); setQuizzes([]); setQuizAtivo(null); setQuestoes([]) }
      showToast('Tópico excluído.')
    } catch { showToast('Erro ao excluir tópico', 'error') }
  }

  // ── CRUD Quiz ─────────────────────────────────────────────────────────────
  const salvarQuiz = async body => {
    try {
      const r = editTarget
        ? await api.put(`/admin/quizzes/${editTarget.id}`, body)
        : await api.post(`/admin/topicos/${topicoAtivo.id}/quizzes`, body)
      setQuizzes(p => editTarget ? p.map(q => q.id === r.id ? r : q) : [...p, r])
      closeModal(); showToast(editTarget ? 'Quiz atualizado!' : 'Quiz criado!')
    } catch (e) { showToast(e?.detail || e?.message || 'Erro ao salvar quiz', 'error') }
  }

  const deletarQuiz = async q => {
    if (!confirm(`Excluir "${q.titulo}"?`)) return
    try {
      await api.delete(`/admin/quizzes/${q.id}`)
      setQuizzes(p => p.filter(x => x.id !== q.id))
      if (quizAtivo?.id === q.id) { setQuizAtivo(null); setQuestoes([]) }
      showToast('Quiz excluído.')
    } catch { showToast('Erro ao excluir quiz', 'error') }
  }

  // ── CRUD Questão ──────────────────────────────────────────────────────────
  const salvarQuestao = async body => {
    try {
      const r = editTarget
        ? await api.put(`/admin/questoes/${editTarget.id}`, body)
        : await api.post(`/admin/quizzes/${quizAtivo.id}/questoes`, body)
      r.alternativas = r.alternativas ?? body.alternativas
      setQuestoes(p => editTarget ? p.map(q => q.id === r.id ? r : q) : [...p, r])
      closeModal(); showToast(editTarget ? 'Questão atualizada!' : 'Questão criada!')
    } catch { showToast('Erro ao salvar questão', 'error') }
  }

  const deletarQuestao = async q => {
    if (!confirm('Excluir esta questão?')) return
    try { await api.delete(`/admin/questoes/${q.id}`); setQuestoes(p => p.filter(x => x.id !== q.id)); showToast('Questão excluída.') }
    catch { showToast('Erro ao excluir questão', 'error') }
  }

  return {
    // state
    materias, topicos, quizzes, questoes,
    materiaAtiva, topicoAtivo, quizAtivo,
    loadingMaterias, modal, editTarget,
    toast,
    // actions
    openModal, closeModal,
    selecionarMateria, selecionarTopico, selecionarQuiz,
    onSaveMateria, deletarMateria,
    salvarTopico, deletarTopico,
    salvarQuiz, deletarQuiz,
    salvarQuestao, deletarQuestao
  }
}
