// pages/aluno/hooks/useQuizDiario.js
import { useState, useEffect } from 'react'
import {
  getQuizDiario,
  concluirQuizDiario
} from '../../../services/dataService'

export function useQuizDiario(onDashboardUpdate) {
  const [quizDiario, setQuizDiario] = useState(null)
  const [loadingQuiz, setLoadingQuiz] = useState(true)
  const [quizRespostas, setQuizRespostas] = useState({})
  const [quizEnviado, setQuizEnviado] = useState(false)
  const [quizResultado, setQuizResultado] = useState(null)
  const [mostrarQuiz, setMostrarQuiz] = useState(false)
  const [quizDisponivel, setQuizDisponivel] = useState(false)
  const [quizErro, setQuizErro] = useState(null)
  const [tempoInicio, setTempoInicio] = useState(null)

  useEffect(() => {
    setLoadingQuiz(true)
    setQuizErro(null)
    getQuizDiario()
      .then(data => {
        if (data.disponivel) {
          setQuizDiario(data)
          setQuizDisponivel(true)
        } else {
          setQuizDisponivel(false)
          const motivo = data.motivo || ''
          setQuizErro(
            motivo.includes('amanhã')
              ? motivo
              : 'Quiz diário indisponível no momento.'
          )
        }
      })
      .catch(() => {
        setQuizDisponivel(false)
        setQuizErro('Quiz diário indisponível no momento.')
      })
      .finally(() => setLoadingQuiz(false))
  }, [])

  const selecionarAlt = (questaoId, altId) => {
    if (quizEnviado) return
    setQuizRespostas(p => ({ ...p, [questaoId]: altId }))
  }

  const submeterQuizDiario = async () => {
    if (!quizDiario) return

    const tempoSeg = tempoInicio
      ? Math.round((Date.now() - tempoInicio) / 1000)
      : null

    let acertos = 0
    const detalhes = quizDiario.questoes.map(q => {
      const altEscolhida = q.alternativas.find(
        a => a.id === quizRespostas[q.id]
      )
      const altCorreta = q.alternativas.find(a => a.correta)
      const acertou = altEscolhida?.correta === true
      if (acertou) acertos++
      return {
        enunciado: q.enunciado,
        acertou,
        textoEscolhido: altEscolhida?.texto || 'Não respondida',
        textoCorreto: altCorreta?.texto || ''
      }
    })

    const total = quizDiario.questoes.length
    const pontuacao = Math.round((acertos / total) * 100)
    setQuizResultado({ acertos, total, pontuacao, detalhes })
    setQuizEnviado(true)

    try {
      // Envia acertos/total/topico_id para o backend contabilizar nas métricas
      await concluirQuizDiario({
        acertos,
        total,
        topico_id: quizDiario.topico_id,
        tempo_seg: tempoSeg
      })
    } catch {
      // falha silenciosa
    }

    if (onDashboardUpdate) onDashboardUpdate()
  }

  const iniciarQuiz = () => {
    setMostrarQuiz(true)
    setTempoInicio(Date.now())
  }

  const fecharQuiz = () => {
    setMostrarQuiz(false)
    setQuizDisponivel(false)
  }

  return {
    quizDiario,
    loadingQuiz,
    quizRespostas,
    quizEnviado,
    quizResultado,
    mostrarQuiz,
    quizDisponivel,
    quizErro,
    iniciarQuiz,
    selecionarAlt,
    submeterQuizDiario,
    fecharQuiz
  }
}
