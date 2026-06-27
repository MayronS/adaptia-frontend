import { useState, useEffect, useCallback } from 'react'
import { useIsMobile } from '../hooks/useIsMobile'
import {
  getTopicos,
  getQuizCompleto,
  getQuizzesTopico,
  submeterTentativa,
  getMelhoresTentativas
} from '../services/dataService'

const C = {
  blue: '#1a6cf6',
  blueL: '#e8f0fe',
  green: '#16a34a',
  greenL: '#dcfce7',
  amber: '#d97706',
  amberL: '#fef3c7',
  red: '#dc2626',
  redL: '#fee2e2',
  purple: '#7c3aed',
  purpleL: '#ede9fe',
  slate: '#64748b',
  slateL: '#f1f5f9'
}

function nivelConhecimento(pct) {
  if (pct >= 80)
    return { label: 'Avançado', color: C.green, bg: C.greenL, icon: '🌟' }
  if (pct >= 55)
    return { label: 'Intermediário', color: C.blue, bg: C.blueL, icon: '📈' }
  if (pct >= 25)
    return { label: 'Iniciante', color: C.amber, bg: C.amberL, icon: '⚡' }
  return { label: 'Diagnóstico', color: C.red, bg: C.redL, icon: '🔍' }
}

// ═══════════════════════════════════════════════════════════════════════════════
// ROOT
// ═══════════════════════════════════════════════════════════════════════════════
export default function MateriaDentroPage({
  subject,
  onBack,
  onDashboardUpdate
}) {
  const [topicos, setTopicos] = useState([])
  const [melhoresTentativas, setMelhores] = useState({}) // quiz_id -> MelhorTentativaOut
  const [loading, setLoading] = useState(true)
  const [quizAtivo, setQuizAtivo] = useState(null)
  const [loadingQuiz, setLoadingQuiz] = useState(false)
  const [activeTab, setActiveTab] = useState('trilha')
  const [animIn, setAnimIn] = useState(false)

  useEffect(() => {
    setTimeout(() => setAnimIn(true), 30)
  }, [])

  const fetchTopicos = useCallback(async () => {
    try {
      setLoading(true)
      const materiaId = subject.id ?? subject.materia_id

      // Busca tópicos — essencial, falha aqui para o carregamento
      const data = await getTopicos(materiaId)

      // Busca melhores tentativas de forma isolada — se falhar (404/rede),
      // apenas não exibe os cards verdes, mas os tópicos continuam aparecendo
      try {
        const tentativas = await getMelhoresTentativas()
        const mapa = {}
        for (const t of tentativas ?? []) mapa[t.quiz_id] = t
        setMelhores(mapa)
      } catch (e) {
        console.warn('Melhores tentativas indisponível:', e.message)
        setMelhores({})
      }

      // Para cada tópico desbloqueado carrega os quizzes
      const comQuizzes = await Promise.all(
        (data ?? []).map(async t => {
          const acessivel = t.status && t.status !== 'bloqueado'
          if (!acessivel) return { ...t, quizzes: [] }
          try {
            const quizzes = await getQuizzesTopico(t.id)
            return { ...t, quizzes: quizzes ?? [] }
          } catch {
            return { ...t, quizzes: [] }
          }
        })
      )
      setTopicos(comQuizzes)
    } catch (e) {
      console.error('Erro ao carregar tópicos:', e)
    } finally {
      setLoading(false)
    }
  }, [subject.id, subject.materia_id])

  useEffect(() => {
    fetchTopicos()
  }, [fetchTopicos])

  // Progresso calculado a partir dos dados reais da API
  const totalTopicos = topicos.length
  const topicosAtivos = topicos.filter(
    t => t.status && t.status !== 'bloqueado'
  ).length
  const topicosConcluidos = topicos.filter(t => t.status === 'concluido').length
  const totalQuizzes = topicos.reduce((a, t) => a + (t.quizzes?.length ?? 0), 0)
  const totalPontos = topicos.reduce((a, t) => a + (t.pontuacao ?? 0), 0)

  const pct =
    totalTopicos > 0
      ? Math.round(
          topicos.reduce((a, t) => {
            if (t.status === 'concluido') return a + 100
            if (t.status === 'em_progresso')
              return a + Math.min(t.pontuacao ?? 0, 99)
            return a
          }, 0) / totalTopicos
        )
      : 0

  const nivel = nivelConhecimento(pct)

  const handleQuizFim = useCallback(
    async (topico, quiz, respostas, tempoGasto) => {
      try {
        await submeterTentativa({
          quiz_id: quiz.id,
          tempo_gasto_seg: tempoGasto,
          respostas
        })
        // Recarrega tópicos para refletir o novo progresso salvo no servidor
        await fetchTopicos()
        if (onDashboardUpdate) onDashboardUpdate()
      } catch (e) {
        console.error('Erro ao salvar resultado:', e)
      }
      setQuizAtivo(null)
    },
    [fetchTopicos]
  )

  const handleIniciarQuiz = useCallback(async (topico, quiz) => {
    // Se o quiz já veio com questões da API, usa direto
    if (quiz.questoes && quiz.questoes.length > 0) {
      setQuizAtivo({ topico, quiz })
      return
    }
    // Senão, busca o quiz completo (com questões) antes de abrir
    try {
      setLoadingQuiz(true)
      const quizCompleto = await getQuizCompleto(quiz.id)
      setQuizAtivo({ topico, quiz: quizCompleto ?? quiz })
    } catch (e) {
      console.error('Erro ao carregar quiz:', e)
      // Fallback: abre mesmo sem questões para não travar
      setQuizAtivo({ topico, quiz })
    } finally {
      setLoadingQuiz(false)
    }
  }, [])

  if (loadingQuiz) {
    return (
      <div
        className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-4"
        style={{ fontFamily: "'DM Sans', sans-serif" }}
      >
        <div
          className="w-12 h-12 rounded-full border-4 border-gray-200"
          style={{
            borderTopColor: subject.color,
            animation: 'spin 0.8s linear infinite'
          }}
        />
        <div className="text-sm text-gray-500 font-medium">
          Carregando questionário…
        </div>
      </div>
    )
  }

  if (quizAtivo) {
    return (
      <QuizScreen
        topico={quizAtivo.topico}
        quiz={quizAtivo.quiz}
        subject={subject}
        onFinish={(respostas, tempo) =>
          handleQuizFim(quizAtivo.topico, quizAtivo.quiz, respostas, tempo)
        }
        onCancel={() => setQuizAtivo(null)}
      />
    )
  }

  return (
    <div
      className="min-h-screen bg-gray-50"
      style={{
        fontFamily: "'DM Sans', sans-serif",
        opacity: animIn ? 1 : 0,
        transform: animIn ? 'translateY(0)' : 'translateY(10px)',
        transition: 'opacity 0.35s ease, transform 0.35s ease'
      }}
    >
      {/* Header */}
      <div className="materia-header bg-white border-b border-gray-200 px-3 sm:px-6 h-14 flex items-center gap-2 sm:gap-3 sticky top-0 z-50 min-w-0">
        <button
          onClick={onBack}
          className="flex items-center gap-1 py-1.5 px-2 sm:px-3 border border-gray-200 rounded-lg bg-white text-[13px] text-gray-500 cursor-pointer shrink-0"
        >
          ← <span className="hidden sm:inline">Voltar</span>
        </button>
        <div className="w-px h-6 bg-gray-200 shrink-0" />
        <div
          className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center text-sm shrink-0"
          style={{ background: subject.colorLight }}
        >
          {subject.icon}
        </div>
        {/* título: ocupa o espaço disponível e trunca se necessário */}
        <div className="flex items-baseline gap-2 min-w-0 flex-1">
          <span
            className="font-bold text-[14px] sm:text-[15px] text-gray-800 truncate"
            style={{ fontFamily: "'Sora', sans-serif" }}
            title={subject.name}
          >
            {subject.name}
          </span>
          <span className="text-xs text-gray-400 shrink-0 hidden sm:inline">
            {subject.area}
          </span>
        </div>
        {/* badge nível — sempre à direita, sem encolher */}
        <span
          className="py-[3px] px-2 sm:px-3 rounded-full text-[11px] sm:text-xs font-semibold shrink-0"
          style={{ background: nivel.bg, color: nivel.color }}
        >
          {nivel.icon} <span className="hidden sm:inline">{nivel.label}</span>
        </span>
      </div>

      {/* Hero */}
      <div
        className="px-5 py-6 sm:px-10 sm:py-8"
        style={{
          background: `linear-gradient(135deg, ${subject.color}ee, ${subject.color}99)`
        }}
      >
        <div style={{ maxWidth: 900, margin: '0 auto' }}>
          <div className="flex items-end justify-between flex-wrap gap-4">
            <div className="min-w-0 flex-1">
              <div
                className="text-[11px] sm:text-[13px] font-semibold mb-1.5 uppercase tracking-[0.5px]"
                style={{
                  color: 'rgba(255,255,255,0.75)',
                  fontFamily: "'Sora', sans-serif"
                }}
              >
                Progresso de conhecimento
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8 }}>
                <span
                  className="font-extrabold text-white leading-none"
                  style={{
                    fontFamily: "'Sora', sans-serif",
                    fontSize: 'clamp(32px, 10vw, 52px)'
                  }}
                >
                  {loading ? '…' : pct}
                </span>
                <span
                  className="text-xl sm:text-2xl font-semibold pb-1"
                  style={{
                    color: 'rgba(255,255,255,0.75)',
                    fontFamily: "'Sora', sans-serif"
                  }}
                >
                  %
                </span>
              </div>
              <div
                className="text-[12px] sm:text-[13px] mt-1.5"
                style={{ color: 'rgba(255,255,255,0.8)' }}
              >
                {totalQuizzes} questionários disponíveis
              </div>
            </div>
            <ProgressCircle pct={loading ? 0 : pct} />
          </div>
          <div style={{ marginTop: 24 }}>
            <div
              className="h-2 rounded-full overflow-hidden"
              style={{ background: 'rgba(255,255,255,0.25)' }}
            >
              <ProgressBarAnimated pct={loading ? 0 : pct} />
            </div>
          </div>
          <div className="flex gap-4 sm:gap-6 mt-4 flex-wrap">
            {[
              {
                label: 'Tópicos desbloqueados',
                value: loading ? '…' : `${topicosAtivos}/${totalTopicos}`
              },
              {
                label: 'Tópicos concluídos',
                value: loading ? '…' : topicosConcluidos
              },

              { label: 'Questionários', value: loading ? '…' : totalQuizzes }
            ].map((s, i) => (
              <div key={i}>
                <div
                  className="text-[11px] uppercase tracking-[0.5px]"
                  style={{ color: 'rgba(255,255,255,0.65)' }}
                >
                  {s.label}
                </div>
                <div
                  className="text-lg font-bold text-white mt-0.5"
                  style={{ fontFamily: "'Sora', sans-serif" }}
                >
                  {s.value}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="materia-tab-bar bg-white border-b border-gray-200 px-10">
        {['trilha', 'estatisticas'].map(tab => {
          const labels = {
            trilha: '🗺️ Trilha de Tópicos',
            estatisticas: '📊 Estatísticas'
          }
          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className="py-3.5 px-5 border-none bg-transparent text-[13px] cursor-pointer transition-all -mb-px"
              style={{
                fontWeight: activeTab === tab ? 600 : 400,
                color: activeTab === tab ? subject.color : '#64748b',
                borderBottom:
                  activeTab === tab
                    ? `2px solid ${subject.color}`
                    : '2px solid transparent'
              }}
            >
              {labels[tab]}
            </button>
          )
        })}
      </div>

      {/* Content */}
      <div className="max-w-[900px] mx-auto px-10 py-8">
        {loading ? (
          <div className="text-center py-[60px] text-gray-400 text-sm">
            Carregando tópicos…
          </div>
        ) : topicos.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>
            <div className="text-[48px] mb-4">📚</div>
            <div
              className="text-base font-semibold text-gray-800 mb-2"
              style={{ fontFamily: "'Sora', sans-serif" }}
            >
              Nenhum tópico encontrado
            </div>
            <div className="text-[13px] text-gray-500">
              Esta matéria ainda não tem tópicos cadastrados.
            </div>
          </div>
        ) : (
          <>
            {activeTab === 'trilha' && (
              <TrilhaTopicos
                topicos={topicos}
                subject={subject}
                melhores={melhoresTentativas}
                onIniciarQuiz={handleIniciarQuiz}
              />
            )}
            {activeTab === 'estatisticas' && (
              <EstatisticasTab
                topicos={topicos}
                subject={subject}
                pct={pct}
                melhores={melhoresTentativas}
              />
            )}
          </>
        )}
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════════════════
// TRILHA
// ═══════════════════════════════════════════════════════════════════════════════
function TrilhaTopicos({ topicos, subject, melhores, onIniciarQuiz }) {
  return (
    <div>
      <div className="mb-6">
        <h2
          className="text-lg font-bold text-gray-800 mb-1.5"
          style={{ fontFamily: "'Sora', sans-serif" }}
        >
          Trilha de Conhecimento
        </h2>
        <p className="text-[13px] text-gray-500">
          Complete os questionários com pelo menos 75% de acertos para
          desbloquear o próximo tópico.
        </p>
      </div>
      <div className="flex flex-col">
        {topicos.map((topico, idx) => (
          <TopicoCard
            key={topico.id}
            topico={topico}
            isLast={idx === topicos.length - 1}
            subject={subject}
            melhores={melhores}
            onIniciarQuiz={quiz => onIniciarQuiz(topico, quiz)}
          />
        ))}
      </div>
    </div>
  )
}

function TopicoCard({ topico, isLast, subject, melhores, onIniciarQuiz }) {
  const [expanded, setExpanded] = useState(false)

  const bloqueado = !topico.status || topico.status === 'bloqueado'
  const concluido = topico.status === 'concluido'
  const pontuacao = topico.pontuacao ?? 0
  const quizzes = topico.quizzes ?? []

  const nivelDif = topico.nivel_dificuldade ?? 1
  const nivelLabel =
    nivelDif <= 2 ? 'básico' : nivelDif <= 3 ? 'intermediário' : 'avançado'
  const nivelColor = {
    básico: { c: C.green, bg: C.greenL },
    intermediário: { c: C.amber, bg: C.amberL },
    avançado: { c: C.red, bg: C.redL }
  }[nivelLabel] ?? { c: C.blue, bg: C.blueL }

  const statusInfo = {
    concluido: { icon: '✅', label: 'Concluído', color: C.green, bg: C.greenL },
    em_progresso: {
      icon: '🔄',
      label: 'Em progresso',
      color: C.blue,
      bg: C.blueL
    },
    disponivel: { icon: '▶', label: 'Disponível', color: C.blue, bg: C.blueL },
    bloqueado: { icon: '🔒', label: 'Bloqueado', color: C.slate, bg: C.slateL }
  }[topico.status ?? 'bloqueado']

  return (
    <div className="flex gap-0">
      {/* Timeline dot */}
      <div className="flex flex-col items-center mr-4 pt-1 shrink-0">
        <div
          className="w-9 h-9 rounded-full flex items-center justify-center text-base transition-all duration-300"
          style={{
            background: bloqueado ? '#f1f5f9' : concluido ? C.greenL : C.blueL,
            border: `2px solid ${bloqueado ? '#cbd5e1' : concluido ? C.green : subject.color}`
          }}
        >
          {statusInfo.icon}
        </div>
        {!isLast && (
          <div
            className="w-0.5 flex-1 min-h-8 transition-colors duration-300"
            style={{
              background: concluido ? C.green : 'var(--border-color,#e2e8f0)'
            }}
          />
        )}
      </div>

      {/* Card */}
      <div
        className="topico-card flex-1 bg-white rounded-[14px] mb-3 overflow-hidden transition-all duration-[220ms]"
        style={{
          border: `1px solid ${bloqueado ? 'var(--border-color,#e2e8f0)' : expanded ? subject.color + '44' : '#e8edf2'}`,
          opacity: bloqueado ? 0.55 : 1,
          boxShadow:
            expanded && !bloqueado ? `0 4px 20px ${subject.color}15` : 'none'
        }}
      >
        {/* Header do card */}
        <div
          onClick={() => !bloqueado && setExpanded(e => !e)}
          className="px-5 py-4 flex items-center gap-3.5"
          style={{ cursor: bloqueado ? 'default' : 'pointer' }}
        >
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <span
                className="font-bold text-sm"
                style={{
                  fontFamily: "'Sora', sans-serif",
                  color: bloqueado ? '#94a3b8' : '#1e293b'
                }}
              >
                {topico.titulo}
              </span>
              <span
                className="text-[10px] font-semibold py-[2px] px-2 rounded-full capitalize"
                style={{ background: nivelColor.bg, color: nivelColor.c }}
              >
                {nivelLabel}
              </span>
              <span
                className="text-[10px] font-semibold py-[2px] px-2 rounded-full"
                style={{ background: statusInfo.bg, color: statusInfo.color }}
              >
                {statusInfo.label}
              </span>
              {!bloqueado && quizzes.length > 0 && (
                <span className="text-[10px] font-semibold py-[2px] px-2 rounded-full bg-gray-100 text-gray-500">
                  📋 {quizzes.length} questionário
                  {quizzes.length !== 1 ? 's' : ''}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2.5">
              <div className="flex-1 h-[5px] bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${pontuacao}%`,
                    background: bloqueado
                      ? '#cbd5e1'
                      : concluido
                        ? C.green
                        : subject.color,
                    transition: 'width 0.7s ease'
                  }}
                />
              </div>
              <span
                className="text-[11px] font-semibold min-w-[34px]"
                style={{ color: bloqueado ? '#94a3b8' : subject.color }}
              >
                {pontuacao}%
              </span>
            </div>
          </div>
          {!bloqueado && (
            <span
              className="text-lg text-gray-400 shrink-0 transition-transform duration-200"
              style={{ transform: expanded ? 'rotate(180deg)' : 'rotate(0)' }}
            >
              ▾
            </span>
          )}
        </div>

        {/* Conteúdo expandido */}
        {expanded && !bloqueado && (
          <div className="border-t border-gray-100">
            {quizzes.length === 0 ? (
              <div className="p-5 text-[13px] text-gray-400 text-center">
                Nenhum questionário disponível ainda para este tópico.
              </div>
            ) : (
              <div className="px-5 pt-4 pb-5">
                <div className="text-xs font-semibold text-gray-500 uppercase tracking-[0.5px] mb-3">
                  Questionários disponíveis
                </div>
                <div className="flex flex-col gap-2">
                  {quizzes.map((quiz, qi) => (
                    <QuizCard
                      key={quiz.id}
                      quiz={quiz}
                      numero={qi + 1}
                      subject={subject}
                      melhor={melhores[quiz.id] ?? null}
                      onIniciar={() => onIniciarQuiz(quiz)}
                    />
                  ))}
                </div>
              </div>
            )}
            {concluido &&
              (() => {
                const todos100 =
                  quizzes.length > 0 &&
                  quizzes.every(q => (melhores[q.id]?.pontuacao ?? 0) === 100)
                return (
                  <div
                    className="mx-5 mb-5 px-[14px] py-[10px] rounded-[10px] text-xs font-medium text-green-600"
                    style={{
                      background: C.greenL,
                      border: `1px solid ${C.green}33`
                    }}
                  >
                    {todos100
                      ? '🌟 Tópico concluído!'
                      : '🌟 Tópico concluído! Refaça os questionários para melhorar sua pontuação.'}
                  </div>
                )
              })()}
          </div>
        )}
      </div>
    </div>
  )
}

function QuizCard({ quiz, numero, subject, melhor, onIniciar }) {
  const [hovered, setHovered] = useState(false)
  const isMobile = useIsMobile()

  // melhor = { pontuacao, acertos, total_questoes, aprovado } | null
  const aprovado = melhor?.aprovado ?? false // >= 75%
  const feito = melhor != null
  const acertos = melhor?.acertos ?? 0
  const totalQ = melhor?.total_questoes ?? quiz.questoes?.length ?? 0
  const pontuacao = melhor?.pontuacao ?? 0

  // Cores baseadas no resultado
  const bgIcon = aprovado ? C.greenL : feito ? C.amberL : C.blueL
  const borderIcon = aprovado ? C.green : feito ? C.amber : subject.color
  const colorIcon = aprovado ? C.green : feito ? C.amber : subject.color
  const cardBorder = aprovado
    ? hovered
      ? C.green + '88'
      : C.green + '44'
    : feito
      ? hovered
        ? C.amber + '88'
        : C.amber + '33'
      : hovered
        ? subject.color + '44'
        : '#e8edf2'
  const cardBg = hovered
    ? '#f8fafc'
    : aprovado
      ? '#f0fdf4'
      : feito
        ? '#fffbeb'
        : '#fff'

  // ── Layout mobile ──────────────────────────────────────────────────────────
  if (isMobile) {
    const accentColor = aprovado ? C.green : feito ? C.amber : subject.color
    const accentLight = aprovado ? C.greenL : feito ? C.amberL : C.blueL
    const totalQDisplay = quiz.questoes?.length ?? totalQ
    const btnLabel = aprovado
      ? 'Refazer'
      : feito
        ? 'Tentar novamente'
        : 'Iniciar'

    return (
      <div
        className="rounded-xl transition-all"
        style={{
          background: aprovado
            ? 'var(--approved-bg,#f0fdf4)'
            : feito
              ? 'var(--done-bg,#fffbeb)'
              : 'var(--card-bg,#fff)',
          border: `1px solid ${cardBorder}`
        }}
      >
        {/* Linha principal: ícone + info */}
        <div className="flex items-center gap-3 px-4 pt-[14px] pb-3">
          <div
            className={`w-9 h-9 rounded-[10px] shrink-0 flex items-center justify-center font-bold ${aprovado ? 'quiz-icon-approved' : feito ? 'quiz-icon-done' : 'quiz-icon-default'}`}
            style={{
              border: `1.5px solid ${accentColor}`,
              color: accentColor,
              fontSize: aprovado ? 17 : 13
            }}
          >
            {aprovado ? '✓' : numero}
          </div>

          <div className="flex-1 min-w-0">
            <div
              className="text-[13px] font-semibold leading-snug"
              style={{
                fontFamily: "'Sora', sans-serif",
                color: 'var(--text-primary,#1e293b)'
              }}
            >
              {quiz.titulo}
            </div>
            <div className="flex items-center gap-1.5 mt-[3px] flex-wrap">
              <span className="text-[11px] text-gray-400">
                {totalQDisplay} {totalQDisplay === 1 ? 'questão' : 'questões'}
              </span>
              {feito && (
                <>
                  <span className="text-[9px] text-gray-300">•</span>
                  <span
                    className="text-[11px] font-semibold"
                    style={{ color: accentColor }}
                  >
                    {acertos}/{totalQ} acertos · {pontuacao}%
                  </span>
                </>
              )}
              {!feito && (
                <>
                  <span className="text-[9px] text-gray-300">•</span>
                  <span className="text-[11px] text-gray-400">
                    Não realizado
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Barra de progresso */}
        {feito && (
          <div className="px-4 pb-3">
            <div className="h-1 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${pontuacao}%`,
                  background: accentColor,
                  transition: 'width 0.5s ease'
                }}
              />
            </div>
          </div>
        )}

        {/* Rodapé: badge + botão */}
        <div
          className="px-4 py-2.5 flex items-center justify-between"
          style={{ borderTop: `1px solid ${accentColor}22` }}
        >
          {feito ? (
            <span
              className={`text-[10px] font-semibold px-2 py-[2px] rounded-full ${aprovado ? 'quiz-badge-approved' : 'quiz-badge-done'}`}
              style={{ background: accentLight, color: accentColor }}
            >
              {aprovado ? '✅ Aprovado' : '⚡ Em progresso'}
            </span>
          ) : (
            <span className="text-[10px] text-gray-400">Novo</span>
          )}
          <button
            onClick={onIniciar}
            className="py-[6px] px-3.5 rounded-lg text-[12px] font-semibold cursor-pointer transition-all"
            style={{
              background: '#fff',
              color: accentColor,
              border: `1.5px solid ${accentColor}`,
              fontFamily: "'Sora', sans-serif"
            }}
          >
            {aprovado ? '↩' : '▶'} {btnLabel}
          </button>
        </div>
      </div>
    )
  }

  // ── Layout desktop (original) ──────────────────────────────────────────────
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`quiz-card-desktop rounded-xl px-4 py-[14px] transition-all flex items-center gap-3.5 ${aprovado ? 'quiz-card-approved' : feito ? 'quiz-card-done' : ''}`}
      style={{ background: cardBg, border: `1px solid ${cardBorder}` }}
    >
      {/* Ícone / número */}
      <div
        className="w-9 h-9 rounded-[10px] shrink-0 flex items-center justify-center font-bold"
        style={{
          background: bgIcon,
          border: `1.5px solid ${borderIcon}`,
          fontSize: aprovado ? 18 : 13,
          color: colorIcon
        }}
      >
        {aprovado ? '✓' : feito ? '!' : numero}
      </div>

      {/* Info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          className="quiz-titulo-desktop text-[13px] font-semibold mb-[3px]"
          style={{
            fontFamily: "'Sora', sans-serif",
            color: 'var(--text-primary,#1e293b)'
          }}
        >
          {quiz.titulo}
        </div>
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="text-[11px] text-gray-400">
            {quiz.questoes?.length ?? totalQ} questões
          </span>
          {feito && (
            <span
              className="text-[11px] font-semibold py-[1px] px-2 rounded-full"
              style={{
                background: aprovado ? C.greenL : C.amberL,
                color: aprovado ? C.green : C.amber
              }}
            >
              {aprovado ? '✅' : '⚡'} {acertos}/{totalQ} acertos · {pontuacao}%
            </span>
          )}
          {!feito && (
            <span className="text-[11px] text-gray-400">Não realizado</span>
          )}
        </div>
        {feito && (
          <div className="mt-1.5 h-1 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full"
              style={{
                width: `${pontuacao}%`,
                background: aprovado ? C.green : C.amber,
                transition: 'width 0.5s ease'
              }}
            />
          </div>
        )}
      </div>

      {/* Botão */}
      <button
        onClick={onIniciar}
        className="py-2 px-4 shrink-0 rounded-lg text-xs font-semibold cursor-pointer transition-all whitespace-nowrap"
        style={{
          background: aprovado
            ? hovered
              ? C.green
              : C.greenL
            : hovered
              ? subject.color
              : '#fff',
          color: aprovado
            ? hovered
              ? '#fff'
              : C.green
            : hovered
              ? '#fff'
              : subject.color,
          border: `1.5px solid ${aprovado ? C.green : subject.color}`
        }}
      >
        {aprovado ? '🔄 Refazer' : feito ? '🔄 Tentar novamente' : '▶ Iniciar'}
      </button>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════════════════
// TELA DO QUIZ — salva na API ao finalizar
// ═══════════════════════════════════════════════════════════════════════════════
function QuizScreen({ topico, quiz, subject, onFinish, onCancel }) {
  const questoes = quiz.questoes ?? []
  const [idx, setIdx] = useState(0)
  const [sel, setSel] = useState(null)
  const [conf, setConf] = useState(false)
  const [respostas, setRespostas] = useState([])
  const [acertos, setAcertos] = useState(0)
  const [animIn, setAnim] = useState(true)
  const [fim, setFim] = useState(false)
  const [salvando, setSalvando] = useState(false)
  const [tempoInicio] = useState(Date.now())

  const isMobile = useIsMobile()

  // Rola para o topo ao abrir o quiz e ao trocar de questão
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [idx])

  const total = questoes.length
  const perg = questoes[idx]
  const alts = perg?.alternativas ?? []

  if (!perg) {
    return (
      <div
        className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-4 p-8"
        style={{ fontFamily: "'DM Sans', sans-serif" }}
      >
        <div className="text-[48px]">😕</div>
        <div
          className="text-base font-semibold text-gray-700"
          style={{ fontFamily: "'Sora', sans-serif" }}
        >
          Questionário sem questões
        </div>
        <div className="text-sm text-gray-400 text-center max-w-xs">
          Este questionário não possui questões cadastradas ou não foi possível
          carregá-las.
        </div>
        <button
          onClick={onCancel}
          className="mt-2 py-2 px-6 rounded-xl text-sm font-semibold border"
          style={{
            background: subject.color,
            color: '#fff',
            border: 'none',
            cursor: 'pointer',
            fontFamily: "'Sora', sans-serif"
          }}
        >
          ← Voltar
        </button>
      </div>
    )
  }

  const confirmar = () => {
    if (sel === null) return
    const altSel = alts[sel]
    const correta = altSel?.correta ?? false
    if (correta) setAcertos(a => a + 1)
    setRespostas(prev => [
      ...prev,
      {
        questao_id: perg.id,
        alternativa_id: altSel?.id ?? null
      }
    ])
    setConf(true)
  }

  const proxima = () => {
    if (idx < total - 1) {
      setAnim(false)
      setTimeout(() => {
        setIdx(i => i + 1)
        setSel(null)
        setConf(false)
        setAnim(true)
      }, 240)
    } else {
      setFim(true)
    }
  }

  const salvarResultado = async () => {
    setSalvando(true)
    const tempoGasto = Math.round((Date.now() - tempoInicio) / 1000)
    await onFinish(respostas, tempoGasto)
  }

  const idxCorreto = alts.findIndex(a => a.correta)

  if (fim) {
    const pctA = total > 0 ? Math.round((acertos / total) * 100) : 0
    return (
      <div
        className="min-h-screen bg-gray-50 flex items-center justify-center p-8"
        style={{ fontFamily: "'DM Sans', sans-serif" }}
      >
        <div
          className="quiz-rec-card bg-white rounded-[20px] p-10 w-full max-w-[520px] text-center border border-gray-200"
          style={{ boxShadow: '0 8px 40px rgba(0,0,0,0.08)' }}
        >
          <div className="text-[60px] mb-4">
            {pctA >= 80 ? '🏆' : pctA >= 50 ? '📈' : '💪'}
          </div>
          <div
            className="text-[22px] font-extrabold text-gray-800 mb-1"
            style={{ fontFamily: "'Sora', sans-serif" }}
          >
            Questionário concluído!
          </div>
          <div className="text-[13px] text-gray-400 mb-1">{topico.titulo}</div>
          <div className="text-sm font-semibold text-gray-500 mb-6">
            {quiz.titulo}
          </div>

          <div className="grid grid-cols-2 gap-3 mb-6">
            {[
              {
                label: 'Acertos',
                value: `${acertos}/${total}`,
                color: subject.color
              },
              {
                label: 'Taxa de acerto',
                value: `${pctA}%`,
                color: pctA >= 70 ? C.green : C.amber
              },
              {
                label: 'Erros',
                value: `${total - acertos}/${total}`,
                color: C.red
              },
              {
                label: 'Resultado',
                value:
                  pctA >= 80
                    ? 'Excelente! 🌟'
                    : pctA >= 50
                      ? 'Bom trabalho 🔄'
                      : 'Continue! ⚡',
                color: C.blue
              }
            ].map((s, i) => (
              <div
                key={i}
                className="bg-gray-50 rounded-xl px-4 py-3.5 border border-gray-100"
              >
                <div className="text-[11px] text-gray-400 uppercase tracking-[0.5px] mb-1">
                  {s.label}
                </div>
                <div
                  className="text-base font-bold"
                  style={{ fontFamily: "'Sora', sans-serif", color: s.color }}
                >
                  {s.value}
                </div>
              </div>
            ))}
          </div>

          <div
            className="rounded-xl px-4 py-3 mb-6 text-[13px] font-medium text-left"
            style={{
              background: pctA >= 80 ? C.greenL : C.blueL,
              color: pctA >= 80 ? C.green : C.blue
            }}
          >
            {pctA >= 80
              ? '🌟 Excelente! Continue para desbloquear os próximos tópicos.'
              : pctA >= 50
                ? '📈 Bom progresso! Refaça para melhorar ou avance para o próximo questionário.'
                : '⚡ Continue praticando! Você melhora a cada tentativa.'}
          </div>

          <div
            className="rounded-[10px] px-[14px] py-[10px] mb-5 text-xs flex items-center gap-2"
            style={{ background: C.greenL, color: C.green }}
          >
            <span>💾</span>
            <span>
              Seu resultado será salvo automaticamente no servidor ao confirmar.
            </span>
          </div>

          <button
            onClick={salvarResultado}
            disabled={salvando}
            className="w-full py-[13px] px-5 text-white border-none rounded-xl text-sm font-bold transition-colors"
            style={{
              background: salvando ? '#94a3b8' : subject.color,
              cursor: salvando ? 'default' : 'pointer',
              fontFamily: "'Sora', sans-serif"
            }}
          >
            {salvando ? 'Salvando resultado…' : 'Salvar resultado e voltar →'}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div
      className="min-h-screen bg-gray-50"
      style={{ fontFamily: "'DM Sans', sans-serif" }}
    >
      {/* Header do quiz */}
      <div className="quiz-header bg-white border-b border-gray-200 px-4 sm:px-8 py-2 sm:h-14 flex items-center gap-3 sm:gap-4">
        <button
          onClick={onCancel}
          style={{
            padding: '6px 12px',
            border: '1px solid #e2e8f0',
            borderRadius: 8,
            background: '#fff',
            fontSize: 13,
            color: '#64748b',
            cursor: 'pointer',
            fontFamily: 'inherit'
          }}
        >
          ← Cancelar
        </button>
        <div className="flex-1 flex flex-col gap-[5px] min-w-0">
          <div className="flex justify-between items-center text-xs text-gray-400 gap-2">
            <span className="leading-tight block">
              <strong
                className={
                  isMobile
                    ? `block ${quiz.titulo.length > 38 ? 'text-[10px]' : 'text-xs'}`
                    : `text-xs`
                }
                style={{ color: '#475569' }}
              >
                📋 {quiz.titulo}
              </strong>
              <span
                className={
                  isMobile
                    ? `block text-gray-400 ${topico.titulo.length > 50 ? 'text-[10px]' : 'text-xs'}`
                    : `text-xs text-gray-400`
                }
              >
                — {topico.titulo}
              </span>
            </span>
            <span className="font-semibold text-gray-600 shrink-0">
              {idx + 1} / {total}
            </span>
          </div>
          <div className="h-1 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full"
              style={{
                width: `${((idx + 1) / total) * 100}%`,
                background: subject.color,
                transition: 'width 0.4s ease'
              }}
            />
          </div>
        </div>
      </div>

      {/* Questão */}
      <div style={{ maxWidth: 660, margin: '0 auto', padding: '48px 32px' }}>
        <div
          style={{
            opacity: animIn ? 1 : 0,
            transform: animIn ? 'translateY(0)' : 'translateY(14px)',
            transition: 'opacity 0.24s, transform 0.24s'
          }}
        >
          {/* Indicadores de progresso */}
          <div className="flex justify-between items-center mb-5">
            <div style={{ display: 'flex', gap: 6 }}>
              {questoes.map((_, i) => (
                <div
                  key={i}
                  className="w-2 h-2 rounded-full transition-colors duration-300"
                  style={{
                    background:
                      i < idx
                        ? C.green
                        : i === idx
                          ? subject.color
                          : 'var(--border-color,#e2e8f0)'
                  }}
                />
              ))}
            </div>
          </div>

          {/* Enunciado */}
          <div
            className="text-lg font-bold text-gray-800 mb-7 leading-[1.55]"
            style={{ fontFamily: "'Sora', sans-serif" }}
          >
            {perg.enunciado}
          </div>

          {/* Imagem da questão */}
          {perg.imagem_url && (
            <div
              style={{
                marginBottom: 20,
                borderRadius: 10,
                overflow: 'hidden',
                border: '1px solid #e2e8f0',
                background: 'var(--surface-bg,#f8fafc)'
              }}
            >
              <img
                src={perg.imagem_url}
                alt="Imagem da questão"
                style={{
                  width: '100%',
                  maxHeight: 220,
                  objectFit: 'contain',
                  padding: 8,
                  display: 'block'
                }}
              />
            </div>
          )}

          {/* Alternativas */}
          <div className="flex flex-col gap-2.5 mb-6">
            {alts.map((alt, i) => {
              let bg = '#fff',
                border = 'var(--border-color,#e2e8f0)',
                color = '#1e293b',
                fw = 400
              if (conf) {
                if (alt.correta) {
                  bg = C.greenL
                  border = C.green
                  color = C.green
                  fw = 600
                } else if (i === sel && !alt.correta) {
                  bg = C.redL
                  border = C.red
                  color = C.red
                  fw = 500
                }
              } else if (sel === i) {
                bg = subject.color + '15'
                border = subject.color
                color = subject.color
                fw = 600
              }
              return (
                <button
                  key={alt.id}
                  onClick={() => !conf && setSel(i)}
                  className="px-[18px] py-[14px] rounded-xl text-sm text-left transition-all leading-[1.4]"
                  style={{
                    background: bg,
                    border: `2px solid ${border}`,
                    color,
                    fontWeight: fw,
                    cursor: conf ? 'default' : 'pointer'
                  }}
                >
                  <span className="mr-2.5 font-bold text-gray-400 text-xs">
                    {['A', 'B', 'C', 'D', 'E'][i]}
                  </span>
                  {alt.texto}
                  {conf && alt.correta && <span className="ml-2">✓</span>}
                  {conf && i === sel && !alt.correta && (
                    <span className="ml-2">✗</span>
                  )}
                </button>
              )
            })}
          </div>

          {/* Feedback */}
          {conf && (
            <div
              style={{
                padding: '14px 18px',
                borderRadius: 12,
                marginBottom: 20,
                background: alts[sel]?.correta ? C.greenL : C.amberL,
                border: `1px solid ${alts[sel]?.correta ? C.green + '55' : C.amber + '55'}`,
                fontSize: 13,
                color: alts[sel]?.correta ? C.green : C.amber
              }}
            >
              <strong>
                {alts[sel]?.correta ? '✅ Correto!' : '❌ Incorreto.'}
              </strong>{' '}
              {alts[idxCorreto]?.explicacao ??
                (alts[sel]?.correta
                  ? 'Boa resposta!'
                  : `A resposta correta é: ${alts[idxCorreto]?.texto ?? '—'}`)}
            </div>
          )}

          {/* Botão de ação */}
          <button
            onClick={conf ? proxima : confirmar}
            disabled={sel === null && !conf}
            className="w-full py-[14px] border-none rounded-xl text-sm font-bold transition-all"
            style={{
              background: sel === null && !conf ? '#f1f5f9' : subject.color,
              color: sel === null && !conf ? '#94a3b8' : '#fff',
              cursor: sel === null && !conf ? 'default' : 'pointer',
              fontFamily: "'Sora', sans-serif"
            }}
          >
            {conf
              ? idx < total - 1
                ? 'Próxima pergunta →'
                : 'Ver resultado →'
              : 'Confirmar resposta'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════════════════
// ESTATÍSTICAS
// ═══════════════════════════════════════════════════════════════════════════════
function EstatisticasTab({ topicos, subject, pct, melhores }) {
  const totalQ = topicos.reduce((a, t) => a + (t.quizzes?.length ?? 0), 0)
  const concluidos = topicos.filter(t => t.status === 'concluido').length

  // Agrega acertos e erros por tópico somando as melhores tentativas de cada quiz
  const dadosPorTopico = topicos.map(t => {
    const quizzes = t.quizzes ?? []
    let totalAcertos = 0,
      totalErros = 0,
      totalRespondidas = 0
    quizzes.forEach(q => {
      const melhor = melhores?.[q.id]
      if (melhor) {
        totalAcertos += melhor.acertos
        totalRespondidas += melhor.total_questoes
        totalErros += melhor.total_questoes - melhor.acertos
      }
    })
    return {
      titulo: t.titulo,
      status: t.status ?? 'bloqueado',
      pontuacao: t.pontuacao ?? 0,
      acertos: totalAcertos,
      erros: totalErros,
      total: totalRespondidas,
      bloqueado: !t.status || t.status === 'bloqueado'
    }
  })

  const maxTotal = Math.max(...dadosPorTopico.map(d => d.total), 1)

  return (
    <div>
      <h2
        className="text-lg font-bold text-gray-800 mb-6"
        style={{ fontFamily: "'Sora', sans-serif" }}
      >
        Estatísticas de desempenho
      </h2>

      {/* Cards de resumo */}
      <div className="grid grid-cols-3 gap-3 mb-7">
        {[
          {
            label: 'Progresso geral',
            value: pct + '%',
            color: subject.color,
            bg: subject.colorLight ?? C.blueL
          },
          {
            label: 'Quizes liberados',
            value: totalQ,
            color: C.blue,
            bg: C.blueL
          },
          {
            label: 'Tópicos concluídos',
            value: `${concluidos}/${topicos.length}`,
            color: C.green,
            bg: C.greenL
          }
        ].map((s, i) => (
          <div
            key={i}
            className="rounded-xl px-[18px] py-4"
            style={{ background: s.bg, border: `1px solid ${s.color}22` }}
          >
            <div
              className="text-[10px] uppercase tracking-[0.5px] mb-1.5 font-semibold"
              style={{ color: s.color }}
            >
              {s.label}
            </div>
            <div
              className="text-[22px] font-extrabold"
              style={{ fontFamily: "'Sora', sans-serif", color: s.color }}
            >
              {s.value}
            </div>
          </div>
        ))}
      </div>

      {/* Gráfico de acertos e erros por tópico */}
      <div className="bg-white rounded-2xl p-6 border border-gray-200 mb-5">
        <div className="flex justify-between items-center mb-5">
          <span
            className="text-sm font-semibold text-gray-800"
            style={{ fontFamily: "'Sora', sans-serif" }}
          >
            Acertos e erros por tópico
          </span>
          <div className="flex gap-4 text-[11px] text-gray-500">
            <span className="flex items-center gap-[5px]">
              <span className="w-[10px] h-[10px] rounded-sm bg-green-600 inline-block" />{' '}
              Acertos
            </span>
            <span className="flex items-center gap-[5px]">
              <span className="w-[10px] h-[10px] rounded-sm bg-red-600 inline-block" />{' '}
              Erros
            </span>
          </div>
        </div>

        {dadosPorTopico.map((d, i) => (
          <div
            key={i}
            className="mb-5"
            style={{ opacity: d.bloqueado ? 0.4 : 1 }}
          >
            {/* Label do tópico */}
            <div className="flex justify-between items-center mb-1.5">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="text-[13px] font-medium text-gray-800">
                  {d.titulo}
                </span>
                <span
                  className="text-[10px] font-semibold py-[1px] px-[7px] rounded-full"
                  style={{
                    background:
                      d.status === 'concluido'
                        ? C.greenL
                        : d.bloqueado
                          ? C.slateL
                          : C.blueL,
                    color:
                      d.status === 'concluido'
                        ? C.green
                        : d.bloqueado
                          ? C.slate
                          : C.blue
                  }}
                >
                  {d.status}
                </span>
              </div>
              {d.total > 0 && (
                <span className="text-[11px] text-gray-500">
                  <strong className="text-green-600">{d.acertos}</strong>{' '}
                  acertos · <strong className="text-red-600">{d.erros}</strong>{' '}
                  erros · {d.total} respondidas
                </span>
              )}
              {d.total === 0 && (
                <span className="text-[11px] text-gray-400">Não realizado</span>
              )}
            </div>

            {/* Barra empilhada acertos + erros */}
            <div className="h-5 bg-gray-100 rounded-md overflow-hidden flex">
              {d.total > 0 ? (
                <>
                  {/* Acertos */}
                  <div
                    style={{
                      height: '100%',
                      width: `${(d.acertos / maxTotal) * 100}%`,
                      background: C.green,
                      transition: 'width 0.8s ease',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 10,
                      fontWeight: 700,
                      color: '#fff',
                      minWidth: d.acertos > 0 ? 20 : 0
                    }}
                  >
                    {d.acertos > 0 ? d.acertos : ''}
                  </div>
                  {/* Erros */}
                  <div
                    style={{
                      height: '100%',
                      width: `${(d.erros / maxTotal) * 100}%`,
                      background: C.red,
                      transition: 'width 0.8s ease',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 10,
                      fontWeight: 700,
                      color: '#fff',
                      minWidth: d.erros > 0 ? 20 : 0
                    }}
                  >
                    {d.erros > 0 ? d.erros : ''}
                  </div>
                </>
              ) : (
                <div className="h-full w-full bg-gray-200" />
              )}
            </div>

            {/* Barra de progresso do tópico */}
            <div className="mt-1 flex items-center gap-2">
              <div className="flex-1 h-1 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${d.pontuacao}%`,
                    background:
                      d.status === 'concluido'
                        ? C.green
                        : d.bloqueado
                          ? '#cbd5e1'
                          : subject.color,
                    transition: 'width 0.7s ease'
                  }}
                />
              </div>
              <span
                className="text-[11px] font-bold min-w-9 text-right"
                style={{ color: d.bloqueado ? '#94a3b8' : subject.color }}
              >
                {d.pontuacao}%
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════════════════
// VISUAIS
// ═══════════════════════════════════════════════════════════════════════════════
function ProgressBarAnimated({ pct }) {
  const [w, setW] = useState(0)
  useEffect(() => {
    setTimeout(() => setW(pct), 100)
  }, [pct])
  return (
    <div
      style={{
        height: '100%',
        borderRadius: 99,
        width: `${w}%`,
        background: '#fff',
        transition: 'width 1.2s cubic-bezier(0.4,0,0.2,1)'
      }}
    />
  )
}

function ProgressCircle({ pct }) {
  const r = 44,
    circ = 2 * Math.PI * r
  const [dash, setDash] = useState(circ)
  useEffect(() => {
    setTimeout(() => setDash(circ - (pct / 100) * circ), 100)
  }, [pct, circ])
  return (
    <svg
      width={110}
      height={110}
      viewBox="0 0 110 110"
      className="shrink-0 hidden sm:block"
    >
      <circle
        cx={55}
        cy={55}
        r={r}
        fill="none"
        stroke="rgba(255,255,255,0.2)"
        strokeWidth={8}
      />
      <circle
        cx={55}
        cy={55}
        r={r}
        fill="none"
        stroke="#fff"
        strokeWidth={8}
        strokeDasharray={circ}
        strokeDashoffset={dash}
        strokeLinecap="round"
        transform="rotate(-90 55 55)"
        style={{
          transition: 'stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1)'
        }}
      />
      <text
        x={55}
        y={55}
        textAnchor="middle"
        dominantBaseline="central"
        style={{
          fontFamily: "'Sora',sans-serif",
          fontSize: 22,
          fontWeight: 800,
          fill: '#fff'
        }}
      >
        {pct}%
      </text>
    </svg>
  )
}
