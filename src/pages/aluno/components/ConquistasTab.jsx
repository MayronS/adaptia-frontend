// pages/aluno/components/ConquistasTab.jsx
import { COLORS } from '../../../constants/colors'

const RARITY = {
  comum: { label: 'Comum', color: '#64748b', bg: '#f1f5f9' },
  rara: { label: 'Rara', color: '#2563eb', bg: '#eff6ff' },
  epica: { label: 'Épica', color: '#7c3aed', bg: '#ede9fe' },
  lendaria: { label: 'Lendária', color: '#d97706', bg: '#fef3c7' }
}

export default function ConquistasTab({ dashboard }) {
  const totalExercicios = dashboard?.total_exercicios ?? 0
  const sequencia = dashboard?.sequencia_dias ?? 0
  const melhorSeq = dashboard?.melhor_sequencia ?? 0
  const taxaAcerto = dashboard?.taxa_acerto_pct ?? 0
  const progressos = dashboard?.progressos ?? []
  const acertosSemana = dashboard?.acertos_semana ?? []

  const topicosCompletos = progressos.filter(
    p => p.status === 'concluido'
  ).length
  const topicosIniciados = progressos.filter(
    p => p.status === 'em_progresso'
  ).length
  const pontuacaoGeral = dashboard?.pontuacao_geral ?? 0
  const diasComEstudo = acertosSemana.filter(a => a > 0).length
  const acertosHoje = acertosSemana[6] ?? 0

  const badges = [
    {
      category: '🌱 Primeiros Passos',
      items: [
        {
          icon: '👋',
          label: 'Bem-vindo!',
          desc: 'Complete seu primeiro exercício',
          rarity: 'comum',
          earned: totalExercicios >= 1
        },
        {
          icon: '📖',
          label: 'Leitor curioso',
          desc: 'Inicie seu primeiro tópico',
          rarity: 'comum',
          earned: topicosIniciados >= 1 || topicosCompletos >= 1
        },
        {
          icon: '✅',
          label: 'Primeiro passo',
          desc: 'Conclua seu primeiro tópico',
          rarity: 'comum',
          earned: topicosCompletos >= 1
        },
        {
          icon: '📚',
          label: 'Estudante dedicado',
          desc: 'Faça 10 quizzes',
          rarity: 'comum',
          earned: totalExercicios >= 10
        }
      ]
    },
    {
      category: '⚡ Volume de Estudo',
      items: [
        {
          icon: '🏃',
          label: 'Em ritmo',
          desc: '25 quizzes realizados',
          rarity: 'comum',
          earned: totalExercicios >= 25
        },
        {
          icon: '⚡',
          label: 'Maratonista',
          desc: '50 quizzes realizados',
          rarity: 'rara',
          earned: totalExercicios >= 50
        },
        {
          icon: '🚀',
          label: 'Incansável',
          desc: '100 quizzes realizados',
          rarity: 'rara',
          earned: totalExercicios >= 100
        },
        {
          icon: '💎',
          label: 'Elite',
          desc: '250 quizzes realizados',
          rarity: 'epica',
          earned: totalExercicios >= 250
        },
        {
          icon: '👑',
          label: 'Lenda da plataforma',
          desc: '500 quizzes realizados',
          rarity: 'lendaria',
          earned: totalExercicios >= 500
        }
      ]
    },
    {
      category: '🔥 Sequência de Estudos',
      items: [
        {
          icon: '🔥',
          label: 'Aquecendo',
          desc: '3 dias seguidos estudando',
          rarity: 'comum',
          earned: sequencia >= 3
        },
        {
          icon: '🌟',
          label: 'Semana perfeita',
          desc: '7 dias seguidos estudando',
          rarity: 'rara',
          earned: sequencia >= 7
        },
        {
          icon: '🏅',
          label: 'Consistência de ferro',
          desc: '14 dias seguidos estudando',
          rarity: 'epica',
          earned: sequencia >= 14
        },
        {
          icon: '🦁',
          label: 'Mês de dedicação',
          desc: '30 dias seguidos estudando',
          rarity: 'lendaria',
          earned: sequencia >= 30
        },
        {
          icon: '🧠',
          label: 'Melhor sequência 5 dias',
          desc: 'Sua melhor sequência foi ≥ 5 dias',
          rarity: 'comum',
          earned: melhorSeq >= 5
        },
        {
          icon: '⭐',
          label: 'Melhor sequência 10 dias',
          desc: 'Sua melhor sequência foi ≥ 10 dias',
          rarity: 'rara',
          earned: melhorSeq >= 10
        }
      ]
    },
    {
      category: '🎯 Desempenho',
      items: [
        {
          icon: '👍',
          label: 'Acima da média',
          desc: 'Taxa de acerto acima de 60%',
          rarity: 'comum',
          earned: taxaAcerto >= 60
        },
        {
          icon: '🌟',
          label: 'Alta performance',
          desc: 'Taxa de acerto acima de 80%',
          rarity: 'rara',
          earned: taxaAcerto >= 80
        },
        {
          icon: '💯',
          label: 'Quase perfeito',
          desc: 'Taxa de acerto acima de 90%',
          rarity: 'epica',
          earned: taxaAcerto >= 90
        },
        {
          icon: '🏆',
          label: 'Implacável',
          desc: 'Taxa de acerto de 100%',
          rarity: 'lendaria',
          earned: taxaAcerto === 100
        },
        {
          icon: '☀️',
          label: 'Bom dia produtivo',
          desc: 'Acerte pelo menos 5 questões hoje',
          rarity: 'comum',
          earned: acertosHoje >= 5
        },
        {
          icon: '🗓️',
          label: 'Semana intensa',
          desc: 'Estude em 5 dias dessa semana',
          rarity: 'rara',
          earned: diasComEstudo >= 5
        },
        {
          icon: '🌈',
          label: 'Semana completa',
          desc: 'Estude todos os 7 dias da semana',
          rarity: 'epica',
          earned: diasComEstudo === 7
        }
      ]
    },
    {
      category: '📘 Progresso nos Tópicos',
      items: [
        {
          icon: '🔓',
          label: 'Desbravador',
          desc: 'Inicie 5 tópicos diferentes',
          rarity: 'comum',
          earned: topicosIniciados + topicosCompletos >= 5
        },
        {
          icon: '🥉',
          label: 'Explorador',
          desc: 'Conclua 3 tópicos',
          rarity: 'comum',
          earned: topicosCompletos >= 3
        },
        {
          icon: '🥈',
          label: 'Conhecedor',
          desc: 'Conclua 10 tópicos',
          rarity: 'rara',
          earned: topicosCompletos >= 10
        },
        {
          icon: '🥇',
          label: 'Especialista',
          desc: 'Conclua 25 tópicos',
          rarity: 'epica',
          earned: topicosCompletos >= 25
        },
        {
          icon: '🏆',
          label: 'Mestre do conhecimento',
          desc: 'Conclua 50 tópicos',
          rarity: 'lendaria',
          earned: topicosCompletos >= 50
        }
      ]
    },
    {
      category: '🏅 Pontuação Geral',
      items: [
        {
          icon: '🌱',
          label: 'Primeiros pontos',
          desc: 'Pontuação geral acima de 20',
          rarity: 'comum',
          earned: pontuacaoGeral >= 20
        },
        {
          icon: '📈',
          label: 'Crescendo rápido',
          desc: 'Pontuação geral acima de 50',
          rarity: 'rara',
          earned: pontuacaoGeral >= 50
        },
        {
          icon: '💪',
          label: 'Alto nível',
          desc: 'Pontuação geral acima de 75',
          rarity: 'epica',
          earned: pontuacaoGeral >= 75
        },
        {
          icon: '🌠',
          label: 'Nota máxima',
          desc: 'Pontuação geral acima de 90',
          rarity: 'lendaria',
          earned: pontuacaoGeral >= 90
        }
      ]
    }
  ]

  const allBadges = badges.flatMap(c => c.items)
  const earned = allBadges.filter(b => b.earned).length
  const total = allBadges.length
  const pct = Math.round((earned / total) * 100)

  return (
    <>
      <div style={{ marginBottom: 28 }}>
        <h1
          className="text-[22px] font-bold text-gray-800"
          style={{ fontFamily: "'Sora', sans-serif" }}
        >
          Conquistas 🏆
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          {earned} de {total} conquistas desbloqueadas
        </p>

        <div className="mt-3 flex items-center gap-3">
          <div className="flex-1 h-2.5 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${pct}%`,
                background: 'linear-gradient(90deg, #1a6cf6, #7c3aed)'
              }}
            />
          </div>
          <span className="text-xs font-bold text-gray-500 min-w-[36px]">
            {pct}%
          </span>
        </div>

        <div className="flex flex-wrap gap-2 mt-3">
          {Object.entries(RARITY).map(([key, r]) => (
            <span
              key={key}
              className="text-[10px] font-semibold px-2 py-[3px] rounded-full"
              style={{ background: r.bg, color: r.color }}
            >
              {r.label}
            </span>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-8">
        {badges.map(cat => {
          const catEarned = cat.items.filter(b => b.earned).length
          return (
            <div key={cat.category}>
              <div className="flex items-center justify-between mb-3">
                <div
                  className="text-[14px] font-bold text-gray-700"
                  style={{ fontFamily: "'Sora', sans-serif" }}
                >
                  {cat.category}
                </div>
                <span className="text-[11px] text-gray-400 font-medium">
                  {catEarned}/{cat.items.length}
                </span>
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))',
                  gap: 10
                }}
              >
                {cat.items.map((b, i) => {
                  const r = RARITY[b.rarity]
                  return (
                    <div
                      key={i}
                      className={
                        b.earned
                          ? 'conquista-card conquista-card--earned'
                          : 'conquista-card conquista-card--locked'
                      }
                      style={{
                        background: b.earned ? '#fff' : '#f8fafc',
                        border: b.earned
                          ? `2px solid ${r.color}99`
                          : '1px solid #e2e8f0',
                        borderRadius: 14,
                        padding: '18px 14px',
                        textAlign: 'center',
                        opacity: b.earned ? 1 : 0.4,
                        transition: 'all 0.2s',
                        boxShadow: b.earned
                          ? `0 4px 16px ${r.color}40`
                          : 'none',
                        position: 'relative'
                      }}
                    >
                      {b.earned && (
                        <div
                          className="conquista-glow"
                          style={{
                            position: 'absolute',
                            inset: 0,
                            borderRadius: 13,
                            background: `${r.color}0d`,
                            pointerEvents: 'none'
                          }}
                        />
                      )}
                      <span
                        className="conquista-rarity-badge"
                        style={{
                          position: 'absolute',
                          top: 8,
                          right: 8,
                          fontSize: 9,
                          fontWeight: 700,
                          padding: '2px 6px',
                          borderRadius: 99,
                          background: r.bg,
                          color: r.color
                        }}
                      >
                        {r.label}
                      </span>
                      <div className="text-[34px] mb-2">{b.icon}</div>
                      <div
                        className="conquista-label"
                        style={{
                          fontFamily: "'Sora', sans-serif",
                          fontSize: 12,
                          fontWeight: 700,
                          color: b.earned ? r.color : '#1e293b',
                          lineHeight: 1.3
                        }}
                      >
                        {b.label}
                      </div>
                      <div className="text-[10px] text-gray-400 mt-1 leading-snug">
                        {b.desc}
                      </div>
                      {b.earned && (
                        <div
                          style={{
                            marginTop: 10,
                            fontSize: 10,
                            fontWeight: 700,
                            color: COLORS.green,
                            background: COLORS.greenLight,
                            padding: '3px 10px',
                            borderRadius: 99,
                            display: 'inline-block'
                          }}
                        >
                          ✓ Conquistado
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </>
  )
}
