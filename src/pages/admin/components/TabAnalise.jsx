// pages/admin/components/TabAnalise.jsx
import { useState } from 'react'

const corTaxa = t =>
  t === null ? '#94a3b8' : t >= 70 ? '#16a34a' : t >= 50 ? '#b45309' : '#be123c'
const corVar = v =>
  v === null ? '#94a3b8' : v > 0 ? '#16a34a' : v < 0 ? '#be123c' : '#64748b'

function RiscoBadge({ risco }) {
  const map = {
    baixo: {
      label: 'Ativo',
      bg: '#f0fdf4',
      color: '#16a34a',
      border: '#86efac'
    },
    medio: {
      label: 'Atenção',
      bg: '#fffbeb',
      color: '#b45309',
      border: '#fcd34d'
    },
    alto: {
      label: 'Inativo',
      bg: '#fff1f2',
      color: '#be123c',
      border: '#fca5a5'
    }
  }
  const r = map[risco] ?? map.alto
  return (
    <span
      style={{
        padding: '2px 10px',
        borderRadius: 20,
        fontSize: 11,
        fontWeight: 700,
        background: r.bg,
        color: r.color,
        border: `1px solid ${r.border}`
      }}
    >
      {r.label}
    </span>
  )
}

function BarraProgresso({ valor, cor = '#3b82f6', height = 6 }) {
  return (
    <div
      style={{
        background: '#e2e8f0',
        borderRadius: 99,
        height,
        width: '100%',
        overflow: 'hidden'
      }}
    >
      <div
        style={{
          width: `${Math.min(valor ?? 0, 100)}%`,
          height: '100%',
          background: cor,
          borderRadius: 99,
          transition: 'width .4s ease'
        }}
      />
    </div>
  )
}

function CartaoMetrica({ icone, label, valor, sub }) {
  return (
    <div
      style={{
        background: '#fff',
        border: '1px solid #e2e8f0',
        borderRadius: 14,
        padding: '16px 20px',
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
        boxShadow: '0 1px 4px rgba(0,0,0,.05)'
      }}
    >
      <div style={{ fontSize: 22 }}>{icone}</div>
      <div
        style={{
          fontSize: 24,
          fontWeight: 800,
          color: '#0f172a',
          lineHeight: 1.1
        }}
      >
        {valor}
      </div>
      <div style={{ fontSize: 12, fontWeight: 600, color: '#64748b' }}>
        {label}
      </div>
      {sub && (
        <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>
          {sub}
        </div>
      )}
    </div>
  )
}

function GraficoLinha({ dados }) {
  if (!dados.length) return null
  const W = 420,
    H = 80,
    PAD = 10
  const maxX = dados.length - 1
  const pts = dados.map((d, i) => ({
    x: maxX === 0 ? W / 2 : PAD + (i / maxX) * (W - PAD * 2),
    y: PAD + ((100 - d.taxa) / 100) * (H - PAD * 2),
    taxa: d.taxa
  }))
  const polyline = pts.map(p => `${p.x},${p.y}`).join(' ')
  const area = [
    `${pts[0].x},${H}`,
    ...pts.map(p => `${p.x},${p.y}`),
    `${pts[pts.length - 1].x},${H}`
  ].join(' ')
  const cor = corTaxa(dados[dados.length - 1]?.taxa ?? 0)
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      style={{ width: '100%', maxWidth: W, height: H, display: 'block' }}
    >
      <defs>
        <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={cor} stopOpacity="0.18" />
          <stop offset="100%" stopColor={cor} stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0, 50, 70, 100].map(v => {
        const y = PAD + ((100 - v) / 100) * (H - PAD * 2)
        return (
          <line
            key={v}
            x1={PAD}
            x2={W - PAD}
            y1={y}
            y2={y}
            stroke="#e2e8f0"
            strokeWidth="1"
            strokeDasharray={v === 70 ? '4,3' : ''}
          />
        )
      })}
      <polygon points={area} fill="url(#grad)" />
      <polyline
        points={polyline}
        fill="none"
        stroke={cor}
        strokeWidth="2.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {pts.map((p, i) => (
        <circle
          key={i}
          cx={p.x}
          cy={p.y}
          r="4"
          fill="#fff"
          stroke={cor}
          strokeWidth="2.5"
        />
      ))}
    </svg>
  )
}

function PainelEvolucao({ aluno }) {
  const { historico = [], tendencia } = aluno

  const tendenciaLabel = () => {
    if (!tendencia) return null
    const { diff, sentido } = tendencia
    const icone =
      sentido === 'melhora' ? '📈' : sentido === 'piora' ? '📉' : '➡️'
    const cor =
      sentido === 'melhora'
        ? '#16a34a'
        : sentido === 'piora'
          ? '#be123c'
          : '#64748b'
    const texto =
      sentido === 'melhora'
        ? `Melhora de ${diff}% nas últimas tentativas`
        : sentido === 'piora'
          ? `Queda de ${Math.abs(diff)}% nas últimas tentativas`
          : 'Desempenho estável'
    return (
      <span style={{ fontSize: 12, fontWeight: 700, color: cor }}>
        {icone} {texto}
      </span>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill,minmax(150px,1fr))',
          gap: 8
        }}
      >
        {[
          ['📝', 'Exercícios totais', aluno.total_exercicios],
          ['📅', 'Esta semana', aluno.exerc_semana],
          [
            '✅',
            'Tópicos concluídos',
            `${aluno.topicos_concluidos}/${aluno.total_topicos}`
          ],
          ['⏳', 'Em progresso', aluno.topicos_em_progresso],
          ['☀️', 'Quiz diário hoje', aluno.quiz_diario_hoje ? 'Sim ✓' : 'Não'],
          [
            '🕐',
            'Último acesso',
            aluno.dias_sem_acesso === null
              ? 'Nunca'
              : aluno.dias_sem_acesso === 0
                ? 'Hoje'
                : `${aluno.dias_sem_acesso}d atrás`
          ]
        ].map(([ic, label, val]) => (
          <div
            key={label}
            style={{
              background: '#fff',
              border: '1px solid #e2e8f0',
              borderRadius: 10,
              padding: '9px 12px'
            }}
          >
            <div style={{ fontSize: 11, color: '#94a3b8' }}>
              {ic} {label}
            </div>
            <div
              style={{
                fontSize: 15,
                fontWeight: 700,
                color: '#1e293b',
                marginTop: 2
              }}
            >
              {val}
            </div>
          </div>
        ))}
      </div>
      {historico.length >= 2 ? (
        <div
          style={{
            background: '#fff',
            border: '1px solid #e2e8f0',
            borderRadius: 12,
            padding: '14px 16px'
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 10
            }}
          >
            <span style={{ fontSize: 13, fontWeight: 700, color: '#1e293b' }}>
              📈 Evolução da taxa de acerto
            </span>
            {tendenciaLabel()}
          </div>
          <GraficoLinha dados={historico} />
          <div style={{ display: 'flex', gap: 16, marginTop: 8 }}>
            {[
              ['#e2e8f0', 'Abaixo de 50%'],
              ['#b45309', '50–69%'],
              ['#16a34a', '70%+']
            ].map(([c, l]) => (
              <div
                key={l}
                style={{ display: 'flex', alignItems: 'center', gap: 4 }}
              >
                <div
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    background: c
                  }}
                />
                <span style={{ fontSize: 10, color: '#64748b' }}>{l}</span>
              </div>
            ))}
          </div>
        </div>
      ) : historico.length === 1 ? (
        <div style={{ fontSize: 12, color: '#94a3b8', padding: '8px 0' }}>
          Apenas 1 tentativa — gráfico aparece a partir da 2ª.
        </div>
      ) : (
        <div style={{ fontSize: 12, color: '#94a3b8', padding: '8px 0' }}>
          Nenhuma tentativa registrada ainda.
        </div>
      )}
      {historico.length > 0 && (
        <div
          style={{
            background: '#fff',
            border: '1px solid #e2e8f0',
            borderRadius: 12,
            overflow: 'hidden'
          }}
        >
          <div
            style={{
              padding: '10px 14px',
              borderBottom: '1px solid #f1f5f9',
              fontSize: 12,
              fontWeight: 700,
              color: '#64748b'
            }}
          >
            Histórico de tentativas
          </div>
          <table
            style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}
          >
            <thead>
              <tr style={{ background: '#f8fafc' }}>
                {['Data', 'Matéria', 'Quiz', 'Acertos', 'Taxa', 'Variação'].map(
                  h => (
                    <th
                      key={h}
                      style={{
                        padding: '7px 12px',
                        textAlign: 'left',
                        fontWeight: 700,
                        color: '#94a3b8',
                        fontSize: 10,
                        textTransform: 'uppercase'
                      }}
                    >
                      {h}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody>
              {[...historico].reverse().map((h, i) => (
                <tr
                  key={i}
                  style={{
                    borderTop: '1px solid #f1f5f9',
                    background: i % 2 === 0 ? '#fff' : '#fafafa'
                  }}
                >
                  <td style={{ padding: '8px 12px', color: '#64748b' }}>
                    {h.data}
                  </td>
                  <td
                    style={{
                      padding: '8px 12px',
                      color: '#475569',
                      fontWeight: 500
                    }}
                  >
                    {h.materia}
                  </td>
                  <td
                    style={{
                      padding: '8px 12px',
                      color: '#64748b',
                      maxWidth: 160,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    {h.quiz}
                  </td>
                  <td style={{ padding: '8px 12px', color: '#475569' }}>
                    {h.acertos}/{h.total}
                  </td>
                  <td
                    style={{
                      padding: '8px 12px',
                      fontWeight: 700,
                      color: corTaxa(h.taxa)
                    }}
                  >
                    {h.taxa}%
                  </td>
                  <td
                    style={{
                      padding: '8px 12px',
                      fontWeight: 700,
                      color: corVar(h.variacao)
                    }}
                  >
                    {h.variacao === null
                      ? '—'
                      : h.variacao > 0
                        ? `▲ +${h.variacao}%`
                        : h.variacao < 0
                          ? `▼ ${h.variacao}%`
                          : '= 0%'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default function TabAnalise({ dados, loading, onRefresh }) {
  const [filtro, setFiltro] = useState('')
  const [ordemCol, setOrdemCol] = useState('nome')
  const [ordemDir, setOrdemDir] = useState('asc')
  const [alunoAberto, setAlunoAberto] = useState(null)
  const [materiaAberta, setMateriaAberta] = useState(null)

  if (loading)
    return (
      <div
        className="flex flex-col items-center justify-center gap-3 text-gray-400"
        style={{ height: 320 }}
      >
        <div className="text-[32px]">📊</div>
        <div className="text-sm">Carregando análise...</div>
      </div>
    )

  if (!dados)
    return (
      <div
        className="flex flex-col items-center justify-center gap-3 text-gray-400"
        style={{ height: 320 }}
      >
        <div className="text-[32px]">📊</div>
        <div className="text-sm">
          Clique em "Análise" para carregar os dados.
        </div>
        <button
          onClick={onRefresh}
          style={{
            padding: '8px 20px',
            borderRadius: 8,
            border: '1px solid #3b82f6',
            background: '#eff6ff',
            color: '#1a6cf6',
            fontWeight: 600,
            fontSize: 13,
            cursor: 'pointer'
          }}
        >
          Carregar agora
        </button>
      </div>
    )

  const { geral, alunos, materias } = dados

  const alunosFiltrados = [...alunos]
    .filter(
      a =>
        a.nome.toLowerCase().includes(filtro.toLowerCase()) ||
        a.email.toLowerCase().includes(filtro.toLowerCase())
    )
    .sort((a, b) => {
      let va = a[ordemCol],
        vb = b[ordemCol]
      if (va == null) va = ordemDir === 'asc' ? Infinity : -Infinity
      if (vb == null) vb = ordemDir === 'asc' ? Infinity : -Infinity
      if (typeof va === 'string')
        return ordemDir === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va)
      return ordemDir === 'asc' ? va - vb : vb - va
    })

  const ordenar = col => {
    if (ordemCol === col) setOrdemDir(d => (d === 'asc' ? 'desc' : 'asc'))
    else {
      setOrdemCol(col)
      setOrdemDir('asc')
    }
  }
  const seta = col =>
    ordemCol === col ? (ordemDir === 'asc' ? ' ▲' : ' ▼') : ''

  return (
    <div style={{ padding: '24px 28px', maxWidth: 1200, margin: '0 auto' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 24
        }}
      >
        <div>
          <h2
            style={{
              fontSize: 20,
              fontWeight: 800,
              color: '#0f172a',
              margin: 0,
              fontFamily: "'Sora',sans-serif"
            }}
          >
            📊 Análise de Resultados
          </h2>
          <p style={{ fontSize: 13, color: '#64748b', margin: '4px 0 0' }}>
            Visão consolidada do desempenho dos alunos na plataforma.
          </p>
        </div>
        <button
          onClick={onRefresh}
          style={{
            padding: '8px 16px',
            borderRadius: 8,
            border: '1px solid #e2e8f0',
            background: '#fff',
            color: '#64748b',
            fontSize: 12,
            fontWeight: 600,
            cursor: 'pointer'
          }}
        >
          🔄 Atualizar
        </button>
      </div>

      {/* Métricas */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill,minmax(160px,1fr))',
          gap: 12,
          marginBottom: 28
        }}
      >
        <CartaoMetrica
          icone="👥"
          label="Total de alunos"
          valor={geral.total_alunos}
        />
        <CartaoMetrica
          icone="🟢"
          label="Ativos esta semana"
          valor={geral.ativos_semana}
          sub={`${geral.ativos_mes} no mês`}
        />
        <CartaoMetrica
          icone="🎯"
          label="Taxa de acerto geral"
          valor={
            geral.taxa_acerto_geral !== null
              ? `${geral.taxa_acerto_geral}%`
              : '—'
          }
        />
        <CartaoMetrica
          icone="📝"
          label="Quizzes realizados"
          valor={geral.total_exercicios}
        />
        <CartaoMetrica
          icone="☀️"
          label="Quiz diário hoje"
          valor={geral.quiz_diario_hoje}
          sub={`de ${geral.total_alunos} alunos`}
        />
        <CartaoMetrica
          icone="✅"
          label="Tópicos concluídos"
          valor={geral.topicos_concluidos}
          sub={`de ${geral.total_progresso} em progresso`}
        />
      </div>

      {/* Por matéria */}
      <div
        style={{
          background: '#fff',
          border: '1px solid #e2e8f0',
          borderRadius: 14,
          padding: '18px 20px',
          marginBottom: 24,
          boxShadow: '0 1px 4px rgba(0,0,0,.05)'
        }}
      >
        <h3
          style={{
            fontSize: 14,
            fontWeight: 700,
            color: '#0f172a',
            margin: '0 0 4px',
            fontFamily: "'Sora',sans-serif"
          }}
        >
          Desempenho por Matéria
        </h3>
        <p style={{ fontSize: 11, color: '#94a3b8', margin: '0 0 16px' }}>
          Clique em uma matéria para ver os alunos inscritos.
        </p>
        {materias.length === 0 && (
          <p style={{ color: '#94a3b8', fontSize: 13 }}>
            Nenhuma matéria com dados ainda.
          </p>
        )}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {materias.map(m => {
            const aberta = materiaAberta === m.id
            return (
              <div
                key={m.id}
                style={{
                  border: `1px solid ${aberta ? '#bfdbfe' : '#e2e8f0'}`,
                  borderRadius: 10,
                  overflow: 'hidden',
                  transition: 'border-color .2s'
                }}
              >
                <div
                  onClick={() => setMateriaAberta(aberta ? null : m.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '10px 14px',
                    cursor: 'pointer',
                    background: aberta ? '#eff6ff' : '#fff',
                    transition: 'background .15s',
                    minWidth: 0
                  }}
                  onMouseEnter={e => {
                    if (!aberta) e.currentTarget.style.background = '#f8fafc'
                  }}
                  onMouseLeave={e => {
                    if (!aberta) e.currentTarget.style.background = '#fff'
                  }}
                >
                  <span style={{ fontSize: 18, flexShrink: 0 }}>{m.icone}</span>
                  <div style={{ flex: 1, minWidth: 80 }}>
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 600,
                        color: '#1e293b',
                        marginBottom: 4,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      }}
                    >
                      {m.nome}
                    </div>
                    <BarraProgresso
                      valor={m.taxa_acerto}
                      cor={m.cor}
                      height={5}
                    />
                  </div>
                  <div
                    style={{
                      fontSize: 11,
                      color: '#64748b',
                      whiteSpace: 'nowrap',
                      flexShrink: 0
                    }}
                  >
                    {m.alunos_ativos} aluno{m.alunos_ativos !== 1 ? 's' : ''}
                  </div>
                  <div
                    style={{
                      fontSize: 11,
                      color: '#64748b',
                      whiteSpace: 'nowrap',
                      flexShrink: 0
                    }}
                  >
                    {m.total_tentativas} tent.
                  </div>
                  <div
                    style={{
                      fontSize: 13,
                      fontWeight: 700,
                      color: corTaxa(m.taxa_acerto),
                      whiteSpace: 'nowrap',
                      flexShrink: 0
                    }}
                  >
                    {m.taxa_acerto !== null ? `${m.taxa_acerto}%` : '—'}
                  </div>
                  <div
                    style={{ fontSize: 12, color: '#94a3b8', flexShrink: 0 }}
                  >
                    {aberta ? '▲' : '▼'}
                  </div>
                </div>
                {aberta && (
                  <div
                    style={{
                      borderTop: '1px solid #bfdbfe',
                      background: '#f8fbff',
                      padding: '14px 16px'
                    }}
                  >
                    {!m.alunos_detalhes || m.alunos_detalhes.length === 0 ? (
                      <p style={{ fontSize: 12, color: '#94a3b8', margin: 0 }}>
                        Nenhum aluno inscrito nesta matéria ainda.
                      </p>
                    ) : (
                      <div
                        style={{
                          overflowX: 'auto',
                          WebkitOverflowScrolling: 'touch'
                        }}
                      >
                        <table
                          style={{
                            width: '100%',
                            minWidth: 500,
                            borderCollapse: 'collapse',
                            fontSize: 12
                          }}
                        >
                          <thead>
                            <tr style={{ background: '#e0f2fe' }}>
                              {[
                                'Aluno',
                                'E-mail',
                                'Tentativas',
                                'Taxa de acerto',
                                'Tópicos ✅',
                                'Em progresso'
                              ].map(h => (
                                <th
                                  key={h}
                                  style={{
                                    padding: '7px 12px',
                                    textAlign: 'left',
                                    fontWeight: 700,
                                    color: '#0369a1',
                                    fontSize: 10,
                                    textTransform: 'uppercase',
                                    whiteSpace: 'nowrap'
                                  }}
                                >
                                  {h}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {m.alunos_detalhes.map((a, i) => (
                              <tr
                                key={a.id}
                                style={{
                                  borderTop: '1px solid #e0f2fe',
                                  background: i % 2 === 0 ? '#fff' : '#f0f9ff'
                                }}
                              >
                                <td
                                  style={{
                                    padding: '8px 12px',
                                    fontWeight: 600,
                                    color: '#1e293b',
                                    whiteSpace: 'nowrap'
                                  }}
                                >
                                  {a.nome}
                                </td>
                                <td
                                  style={{
                                    padding: '8px 12px',
                                    color: '#64748b',
                                    whiteSpace: 'nowrap'
                                  }}
                                >
                                  {a.email}
                                </td>
                                <td
                                  style={{
                                    padding: '8px 12px',
                                    color: '#475569',
                                    textAlign: 'center'
                                  }}
                                >
                                  {a.tentativas}
                                </td>
                                <td
                                  style={{
                                    padding: '8px 12px',
                                    textAlign: 'center'
                                  }}
                                >
                                  {a.taxa_acerto !== null ? (
                                    <span
                                      style={{
                                        fontWeight: 700,
                                        color: corTaxa(a.taxa_acerto)
                                      }}
                                    >
                                      {a.taxa_acerto}%
                                    </span>
                                  ) : (
                                    <span style={{ color: '#94a3b8' }}>—</span>
                                  )}
                                </td>
                                <td
                                  style={{
                                    padding: '8px 12px',
                                    color: '#475569',
                                    textAlign: 'center'
                                  }}
                                >
                                  {a.topicos_concluidos}
                                </td>
                                <td
                                  style={{
                                    padding: '8px 12px',
                                    color: '#475569',
                                    textAlign: 'center'
                                  }}
                                >
                                  {a.topicos_em_progresso}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Tabela de alunos */}
      <div
        style={{
          background: '#fff',
          border: '1px solid #e2e8f0',
          borderRadius: 14,
          boxShadow: '0 1px 4px rgba(0,0,0,.05)',
          overflow: 'hidden'
        }}
      >
        <div
          style={{
            padding: '14px 20px',
            borderBottom: '1px solid #f1f5f9',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12
          }}
        >
          <h3
            style={{
              fontSize: 14,
              fontWeight: 700,
              color: '#0f172a',
              margin: 0,
              fontFamily: "'Sora',sans-serif"
            }}
          >
            Desempenho Individual
          </h3>
          <input
            value={filtro}
            onChange={e => setFiltro(e.target.value)}
            placeholder="Buscar aluno..."
            style={{
              padding: '6px 12px',
              border: '1px solid #e2e8f0',
              borderRadius: 8,
              fontSize: 12,
              width: 200,
              outline: 'none'
            }}
          />
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table
            style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}
          >
            <thead>
              <tr style={{ background: '#f8fafc' }}>
                {[
                  ['nome', 'Aluno'],
                  ['taxa_acerto', 'Taxa acerto'],
                  ['total_exercicios', 'Exercícios'],
                  ['exerc_semana', 'Esta semana'],
                  ['topicos_concluidos', 'Tópicos ✅'],
                  ['dias_sem_acesso', 'Último acesso'],
                  ['risco', 'Status']
                ].map(([col, label]) => (
                  <th
                    key={col}
                    onClick={() => ordenar(col)}
                    style={{
                      padding: '10px 16px',
                      textAlign: 'left',
                      fontWeight: 700,
                      color: '#64748b',
                      fontSize: 11,
                      textTransform: 'uppercase',
                      letterSpacing: '.5px',
                      cursor: 'pointer',
                      userSelect: 'none',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    {label}
                    {seta(col)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {alunosFiltrados.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    style={{
                      padding: 24,
                      textAlign: 'center',
                      color: '#94a3b8'
                    }}
                  >
                    Nenhum aluno encontrado.
                  </td>
                </tr>
              )}
              {alunosFiltrados.map((a, i) => (
                <>
                  <tr
                    key={a.id}
                    onClick={() =>
                      setAlunoAberto(alunoAberto === a.id ? null : a.id)
                    }
                    style={{
                      borderTop: '1px solid #f1f5f9',
                      cursor: 'pointer',
                      background:
                        alunoAberto === a.id
                          ? '#f8fafc'
                          : i % 2 === 0
                            ? '#fff'
                            : '#fafafa',
                      transition: 'background .1s'
                    }}
                  >
                    <td
                      style={{
                        padding: '11px 16px',
                        fontWeight: 600,
                        color: '#1e293b'
                      }}
                    >
                      {a.nome}
                      <div
                        style={{
                          fontSize: 11,
                          color: '#94a3b8',
                          fontWeight: 400
                        }}
                      >
                        {a.email}
                      </div>
                    </td>
                    <td style={{ padding: '11px 16px' }}>
                      <span
                        style={{
                          fontWeight: 700,
                          color: corTaxa(a.taxa_acerto)
                        }}
                      >
                        {a.taxa_acerto !== null ? `${a.taxa_acerto}%` : '—'}
                      </span>
                      {a.taxa_acerto !== null && (
                        <div style={{ marginTop: 4, width: 80 }}>
                          <BarraProgresso
                            valor={a.taxa_acerto}
                            cor={corTaxa(a.taxa_acerto)}
                            height={4}
                          />
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '11px 16px', color: '#475569' }}>
                      {a.total_exercicios}
                    </td>
                    <td
                      style={{
                        padding: '11px 16px',
                        color: a.exerc_semana > 0 ? '#16a34a' : '#94a3b8',
                        fontWeight: a.exerc_semana > 0 ? 600 : 400
                      }}
                    >
                      {a.exerc_semana > 0 ? `+${a.exerc_semana}` : '0'}
                    </td>
                    <td style={{ padding: '11px 16px', color: '#475569' }}>
                      {a.topicos_concluidos}/{a.total_topicos}
                    </td>
                    <td
                      style={{
                        padding: '11px 16px',
                        color: '#64748b',
                        fontSize: 12
                      }}
                    >
                      {a.dias_sem_acesso === null
                        ? 'Nunca'
                        : a.dias_sem_acesso === 0
                          ? 'Hoje'
                          : `${a.dias_sem_acesso}d atrás`}
                    </td>
                    <td style={{ padding: '11px 16px' }}>
                      <RiscoBadge risco={a.risco} />
                    </td>
                  </tr>
                  {alunoAberto === a.id && (
                    <tr
                      key={`${a.id}-detail`}
                      style={{
                        background: '#f8fafc',
                        borderTop: '1px solid #e2e8f0'
                      }}
                    >
                      <td colSpan={7} style={{ padding: '16px 20px' }}>
                        <PainelEvolucao aluno={a} />
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
        </div>
        <div
          style={{
            padding: '10px 20px',
            borderTop: '1px solid #f1f5f9',
            display: 'flex',
            gap: 16,
            alignItems: 'center'
          }}
        >
          <span style={{ fontSize: 11, color: '#94a3b8', fontWeight: 600 }}>
            STATUS:
          </span>
          <span style={{ fontSize: 11, color: '#16a34a', fontWeight: 600 }}>
            ● Ativo — acessou nos últimos 7 dias
          </span>
          <span style={{ fontSize: 11, color: '#b45309', fontWeight: 600 }}>
            ● Atenção — 8 a 14 dias sem acesso
          </span>
          <span style={{ fontSize: 11, color: '#be123c', fontWeight: 600 }}>
            ● Inativo — mais de 14 dias sem acesso
          </span>
        </div>
      </div>
    </div>
  )
}
