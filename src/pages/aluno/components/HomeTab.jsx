// pages/aluno/components/HomeTab.jsx
import { useIsMobile } from '../../../hooks/useIsMobile'
import { COLORS } from '../../../constants/colors'
import QuizDiario from './QuizDiario'

export default function HomeTab({
  user,
  userInfo,
  userSubjects,
  dashboard,
  loading,
  onDashboardUpdate,
  onAbrirPalavraChave,
  onSelectSubject
}) {
  const isMobile = useIsMobile()

  const pontuacao = dashboard?.pontuacao_geral ?? 0
  const totalExercicios = dashboard?.total_exercicios ?? 0
  const exerciciosSemana = dashboard?.exercicios_semana ?? 0
  const taxaAcerto = dashboard?.taxa_acerto_pct ?? 0
  const sequencia = dashboard?.sequencia_dias ?? 0
  const melhorSequencia = dashboard?.melhor_sequencia ?? 0
  const recomendacoes = dashboard?.recomendacoes ?? []
  const acertosSemana = dashboard?.acertos_semana ?? [0, 0, 0, 0, 0, 0, 0]

  const getBadgeTaxa = t => {
    if (t === null)
      return { label: 'sem dados', color: COLORS.amber, bg: COLORS.amberLight }
    if (t >= 75)
      return { label: 'ótimo 🎉', color: COLORS.green, bg: COLORS.greenLight }
    if (t >= 50)
      return { label: 'média', color: COLORS.amber, bg: COLORS.amberLight }
    return { label: 'precisa melhorar', color: COLORS.red, bg: COLORS.redLight }
  }
  const badgeTaxa = getBadgeTaxa(taxaAcerto > 0 ? taxaAcerto : null)

  const metrics = [
    {
      label: 'Pontuação geral',
      value: loading ? '…' : Math.round(pontuacao),
      unit: '/100',
      badge:
        pontuacao >= 75
          ? '🏆 excelente'
          : pontuacao >= 50
            ? 'na média'
            : 'iniciando',
      badgeColor:
        pontuacao >= 75
          ? COLORS.green
          : pontuacao >= 50
            ? COLORS.blue
            : COLORS.amber,
      badgeBg:
        pontuacao >= 75
          ? COLORS.greenLight
          : pontuacao >= 50
            ? COLORS.blueLight
            : COLORS.amberLight
    },
    {
      label: 'Quizzes realizados',
      value: loading ? '…' : totalExercicios,
      unit: '',
      badge:
        exerciciosSemana > 0
          ? `${exerciciosSemana} esta semana`
          : 'nenhum esta semana',
      badgeColor: exerciciosSemana > 0 ? COLORS.blue : COLORS.amber,
      badgeBg: exerciciosSemana > 0 ? COLORS.blueLight : COLORS.amberLight
    },
    {
      label: 'Taxa de acerto',
      value: loading ? '…' : taxaAcerto.toFixed(1),
      unit: '%',
      badge: badgeTaxa.label,
      badgeColor: badgeTaxa.color,
      badgeBg: badgeTaxa.bg
    },
    {
      label: 'Sequência',
      value: loading ? '…' : sequencia,
      unit: ' dias',
      badge:
        melhorSequencia > sequencia
          ? `recorde: ${melhorSequencia}d`
          : sequencia > 0
            ? '🔥 em alta'
            : 'comece hoje!',
      badgeColor: sequencia > 0 ? COLORS.purple : COLORS.amber,
      badgeBg: sequencia > 0 ? COLORS.purpleLight : COLORS.amberLight
    }
  ]

  const weekLabels = Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    return ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'][d.getDay()]
  })
  const todayIdx = 6

  const handleRecommendationClick = recomendacao => {
    if (!onSelectSubject) return
    const materiaId = recomendacao.topico?.materia_id
    if (!materiaId) return
    const subject = userSubjects.find(
      s => s.materia_id === materiaId || s.id === materiaId
    )
    if (subject) onSelectSubject(subject)
  }

  return (
    <>
      <div className="mb-7">
        <h1
          className="text-[22px] font-bold text-gray-800"
          style={{ fontFamily: "'Sora', sans-serif" }}
        >
          Bom dia, {user.name.split(' ')[0]}! 👋
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          {loading
            ? 'Carregando seu painel…'
            : `Você tem ${recomendacoes.length} conteúdo${recomendacoes.length !== 1 ? 's' : ''} recomendado${recomendacoes.length !== 1 ? 's' : ''} para hoje${sequencia > 0 ? ` e uma sequência de ${sequencia} dia${sequencia !== 1 ? 's' : ''} de estudo` : ''}.`}
        </p>
      </div>

      {/* Métricas */}
      <div
        className="grid gap-3 mb-6"
        style={{
          gridTemplateColumns: isMobile
            ? 'repeat(2, 1fr)'
            : 'repeat(4, minmax(0, 1fr))'
        }}
      >
        {metrics.map((m, i) => (
          <div
            key={i}
            className="bg-white border border-gray-200 rounded-[10px] p-4"
          >
            <div className="text-[11px] text-gray-400 uppercase tracking-[0.5px] mb-1.5">
              {m.label}
            </div>
            <div
              className="text-[26px] font-bold text-gray-800"
              style={{ fontFamily: "'Sora', sans-serif" }}
            >
              {m.value}
              <span className="text-sm text-gray-400">{m.unit}</span>
            </div>
            <div
              className="inline-block mt-1.5 py-0.5 px-2 rounded-full text-[11px] font-medium"
              style={{ background: m.badgeBg, color: m.badgeColor }}
            >
              {m.badge}
            </div>
          </div>
        ))}
      </div>

      <QuizDiario onDashboardUpdate={onDashboardUpdate} />

      <div
        className="grid gap-4 mb-4"
        style={{ gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr' }}
      >
        {/* Progresso por matéria */}
        <div className="bg-white border border-gray-200 rounded-2xl p-5">
          <div className="flex justify-between items-center mb-4">
            <span
              className="text-sm font-semibold text-gray-800"
              style={{ fontFamily: "'Sora', sans-serif" }}
            >
              Progresso por matéria
            </span>
            <span className="text-xs text-gray-400">média dos tópicos</span>
          </div>
          {loading ? (
            <div className="text-gray-400 text-[13px] text-center py-5">
              Carregando…
            </div>
          ) : userSubjects.length === 0 ? (
            <div className="text-gray-400 text-[13px] text-center py-5">
              Nenhuma matéria ainda.
            </div>
          ) : (
            <div
              style={{
                maxHeight: userSubjects.length > 5 ? 220 : 'none',
                overflowY: userSubjects.length > 5 ? 'auto' : 'visible',
                paddingRight: userSubjects.length > 5 ? 4 : 0
              }}
            >
              {[...userSubjects]
                .sort((a, b) => b.pct - a.pct)
                .map((sub, i) => (
                  <div
                    key={i}
                    className="mb-3 cursor-pointer group"
                    onClick={() => onSelectSubject?.(sub)}
                  >
                    <div className="flex justify-between text-[13px] mb-[5px]">
                      <span
                        className="font-medium group-hover:underline transition-colors"
                        style={{ color: sub.color }}
                      >
                        {sub.name}
                      </span>
                      <span className="text-gray-400">{sub.pct}%</span>
                    </div>
                    <div className="h-1.5 bg-gray-100 rounded overflow-hidden">
                      <div
                        className="h-full rounded-sm"
                        style={{
                          width: `${sub.pct}%`,
                          background: sub.color,
                          transition: 'width 0.6s ease'
                        }}
                      />
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>

        {/* Acertos por dia */}
        <div className="bg-white border border-gray-200 rounded-2xl p-5">
          <div
            className="text-sm font-semibold text-gray-800 mb-4"
            style={{ fontFamily: "'Sora', sans-serif" }}
          >
            Acertos por dia
          </div>
          <div className="flex items-end gap-1.5 h-20">
            {acertosSemana.map((v, i) => {
              const max = Math.max(...acertosSemana, 1)
              return (
                <div
                  key={i}
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    height: '100%'
                  }}
                >
                  <div
                    style={{
                      width: '100%',
                      borderRadius: '4px 4px 0 0',
                      background:
                        i === todayIdx
                          ? COLORS.blue
                          : v > 0
                            ? '#bfdbfe'
                            : '#f1f5f9',
                      height: v > 0 ? `${Math.round((v / max) * 100)}%` : '8%',
                      transition: 'height 0.5s ease'
                    }}
                  />
                </div>
              )
            })}
          </div>
          <div className="flex gap-1.5 mt-1">
            {weekLabels.map((d, i) => (
              <div
                key={i}
                style={{
                  flex: 1,
                  textAlign: 'center',
                  fontSize: 10,
                  color: i === todayIdx ? COLORS.blue : '#94a3b8',
                  fontWeight: i === todayIdx ? 700 : 400
                }}
              >
                {d}
              </div>
            ))}
          </div>
          <div className="mt-5">
            <div className="text-[11px] text-gray-400 uppercase tracking-[0.5px] mb-2">
              Últimos 7 dias
            </div>
            <div className="flex gap-1">
              {weekLabels.map((d, i) => {
                const temAtividade = acertosSemana[i] > 0
                const isHoje = i === 6
                return (
                  <div
                    key={i}
                    title={
                      temAtividade
                        ? `${acertosSemana[i]} acertos`
                        : 'sem atividade'
                    }
                    style={{
                      flex: 1,
                      height: 28,
                      borderRadius: 6,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 10,
                      fontWeight: 600,
                      background: isHoje
                        ? COLORS.blue
                        : temAtividade
                          ? COLORS.blueLight
                          : '#f1f5f9',
                      color: isHoje
                        ? '#fff'
                        : temAtividade
                          ? COLORS.blue
                          : '#94a3b8',
                      border: isHoje ? `2px solid ${COLORS.blue}` : 'none',
                      cursor: 'default'
                    }}
                  >
                    {d}
                  </div>
                )
              })}
            </div>
            {melhorSequencia > 0 && (
              <div className="text-[11px] text-gray-400 mt-2">
                Melhor sequência:{' '}
                <strong className="text-purple-700">
                  {melhorSequencia} dia{melhorSequencia !== 1 ? 's' : ''}
                </strong>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Aviso palavra-chave */}
      {!loading && !userInfo?.tem_palavra_chave && (
        <div className="bg-yellow-50 border border-yellow-300 rounded-2xl px-5 py-4 mb-4 flex items-center justify-between gap-4">
          <div className="flex-1">
            <div
              style={{
                fontSize: 13,
                fontWeight: 600,
                color: '#92400e',
                marginBottom: 2
              }}
            >
              ⚠️ Você não tem palavra-chave de recuperação
            </div>
            <div className="text-xs text-yellow-800">
              Crie uma para poder recuperar sua conta se esquecer a senha.
            </div>
          </div>
          <button
            onClick={onAbrirPalavraChave}
            className="py-[7px] px-4 bg-amber-600 text-white border-none rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            Criar agora
          </button>
        </div>
      )}

      {/* Recomendações */}
      <div className="bg-white border border-gray-200 rounded-2xl p-5">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 16
          }}
        >
          <span
            style={{
              fontFamily: "'Sora', sans-serif",
              fontSize: 14,
              fontWeight: 600,
              color: 'var(--text-primary, #1e293b)'
            }}
          >
            Recomendados para você
          </span>
          <span className="text-xs text-gray-400">
            baseado no seu perfil de aprendizado
          </span>
        </div>
        {loading ? (
          <div
            style={{
              color: '#94a3b8',
              fontSize: 13,
              textAlign: 'center',
              padding: '20px 0'
            }}
          >
            Carregando…
          </div>
        ) : recomendacoes.length === 0 ? (
          <div
            style={{
              color: '#94a3b8',
              fontSize: 13,
              textAlign: 'center',
              padding: '20px 0'
            }}
          >
            Nenhuma recomendação ainda. Complete alguns quizzes para receber
            sugestões personalizadas! 🎯
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {recomendacoes.map((r, i) => (
              <div
                key={r.id ?? i}
                className="rec-card flex items-center gap-3 px-3 py-2.5 rounded-[10px] border border-gray-200 cursor-pointer transition-all"
                onClick={() => handleRecommendationClick(r)}
                onMouseEnter={e => {
                  e.currentTarget.style.borderColor = '#1a6cf6'
                  e.currentTarget.style.background =
                    'var(--rec-hover-bg, #f0f5ff)'
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.borderColor = ''
                  e.currentTarget.style.background = ''
                }}
              >
                <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center text-base shrink-0">
                  🎯
                </div>
                <div className="flex-1">
                  <div className="text-[13px] font-medium text-gray-800">
                    {r.topico?.titulo ?? 'Tópico recomendado'}
                  </div>
                  <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>
                    {r.motivo ?? 'Recomendado pela IA'}
                  </div>
                </div>
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 600,
                    padding: '3px 8px',
                    borderRadius: 4,
                    background: COLORS.blueLight,
                    color: COLORS.blue
                  }}
                >
                  Score:{' '}
                  {r.score_relevancia
                    ? (r.score_relevancia * 100).toFixed(0)
                    : '—'}
                  %
                </span>
                <span style={{ color: '#94a3b8', fontSize: 14, marginLeft: 2 }}>
                  ›
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  )
}
