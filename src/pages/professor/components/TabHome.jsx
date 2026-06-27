// pages/professor/components/TabHome.jsx
import { useState, useEffect } from 'react'
import { useIsMobile } from '../../../hooks/useIsMobile'
import { Loader } from '../../../components/ui/index'
import {
  getMateriasProf,
  listarTurmasProfessor,
  getDashboardMateria,
  getTopicosProf
} from '../../../services/dataService'

const C = {
  purple: '#7c3aed',
  purpleLight: '#ede9fe',
  green: '#16a34a',
  greenLight: '#dcfce7',
  blue: '#1a6cf6',
  blueLight: '#e8f0fe',
  red: '#dc2626',
  redLight: '#fee2e2',
  border: '#e2e8f0',
  bg: '#f8fafc',
  textMid: '#475569',
  textLight: '#94a3b8'
}

function getStatus(media) {
  if (media >= 75) return 'destaque'
  if (media >= 60) return 'media'
  return 'atencao'
}

const STATUS_LABEL = {
  destaque: 'Destaque',
  media: 'Na média',
  atencao: 'Atenção'
}
const STATUS_COLOR = { destaque: C.green, media: C.blue, atencao: C.red }
const STATUS_BG = {
  destaque: C.greenLight,
  media: C.blueLight,
  atencao: C.redLight
}

// ── Cards de métricas ─────────────────────────────────────────────────────────
function MetricGrid({ items }) {
  const isMobile = useIsMobile()
  return (
    <div
      className="grid gap-3 mb-5"
      style={{
        gridTemplateColumns: isMobile ? 'repeat(2,1fr)' : 'repeat(4,1fr)'
      }}
    >
      {items.map((m, i) => (
        <div key={i} className="bg-white border border-gray-200 rounded-xl p-4">
          <div className="text-[11px] text-gray-400 uppercase tracking-[0.5px] mb-1.5">
            {m.label}
          </div>
          <div
            className="text-[26px] font-bold"
            style={{ fontFamily: "'Sora',sans-serif", color: m.color }}
          >
            {m.value}
            <span className="text-[13px] text-gray-400">{m.unit}</span>
          </div>
        </div>
      ))}
    </div>
  )
}

// ── Sub-dashboard: Matéria ────────────────────────────────────────────────────
function DashboardMateria({ materia }) {
  const isMobile = useIsMobile()
  const [topicos, setTopicos] = useState([])
  const [dashData, setDashData] = useState(null)
  const [loadingDash, setLoadingDash] = useState(true)
  const [filtro, setFiltro] = useState('todos')

  useEffect(() => {
    if (!materia?.id) return
    setLoadingDash(true)
    setFiltro('todos')
    Promise.all([
      getDashboardMateria(materia.id).catch(() => null),
      getTopicosProf(materia.id).catch(() => [])
    ])
      .then(([dash, tops]) => {
        setDashData(dash)
        setTopicos(tops || [])
      })
      .finally(() => setLoadingDash(false))
  }, [materia?.id])

  const alunos = dashData?.alunos || []
  const totalAlunos = alunos.length
  const media = dashData?.media_turma ?? 0
  const emAtencaoCount = alunos.filter(
    a => getStatus(a.pontuacao_media) === 'atencao'
  ).length

  const filtros = [
    { id: 'todos', label: 'Todos' },
    { id: 'destaque', label: '⭐' },
    { id: 'media', label: 'Média' },
    { id: 'atencao', label: '⚠️' }
  ]

  const filtrados = alunos.filter(
    a => filtro === 'todos' || getStatus(a.pontuacao_media) === filtro
  )

  if (loadingDash)
    return (
      <div
        style={{
          textAlign: 'center',
          padding: '60px 0',
          color: C.textLight,
          fontSize: 14
        }}
      >
        Carregando dashboard...
      </div>
    )

  return (
    <div>
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          marginBottom: 20
        }}
      >
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: 12,
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 24,
            background: (materia.cor || C.purple) + '20'
          }}
        >
          {materia.icone || '📚'}
        </div>
        <div>
          <h2
            style={{
              margin: 0,
              fontSize: isMobile ? 17 : 20,
              fontWeight: 700,
              fontFamily: "'Sora',sans-serif",
              color: '#1e293b'
            }}
          >
            {materia.nome}
          </h2>
          {materia.descricao && (
            <p style={{ margin: '2px 0 0', fontSize: 12, color: C.textLight }}>
              {materia.descricao}
            </p>
          )}
        </div>
      </div>

      {/* Métricas */}
      <MetricGrid
        items={[
          { label: 'Média geral', value: media, unit: '/100', color: C.purple },
          {
            label: 'Alunos inscritos',
            value: totalAlunos,
            unit: '',
            color: C.blue
          },
          { label: 'Tópicos', value: topicos.length, unit: '', color: C.green },
          {
            label: 'Precisam de apoio',
            value: emAtencaoCount,
            unit: '',
            color: C.red
          }
        ]}
      />

      {/* Cabeçalho com filtros */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 8,
          marginBottom: 10
        }}
      >
        <div
          className="text-sm font-bold text-gray-800"
          style={{ fontFamily: "'Sora',sans-serif" }}
        >
          Alunos da matéria
        </div>
        <div style={{ display: 'flex', gap: 4 }}>
          {filtros.map(f => (
            <button
              key={f.id}
              onClick={() => setFiltro(f.id)}
              style={{
                padding: isMobile ? '4px 8px' : '4px 10px',
                borderRadius: 20,
                border: `1px solid ${C.border}`,
                fontSize: 11,
                fontWeight: 600,
                cursor: 'pointer',
                background: filtro === f.id ? C.purple : '#fff',
                color: filtro === f.id ? '#fff' : C.textMid,
                transition: 'all .15s'
              }}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Lista de alunos */}
      {totalAlunos === 0 ? (
        <div className="text-center py-12 text-gray-400 bg-white border border-gray-200 rounded-[14px]">
          <div className="text-3xl mb-2">👥</div>
          <div className="text-sm">
            Nenhum aluno inscrito nesta matéria ainda.
          </div>
        </div>
      ) : filtrados.length === 0 ? (
        <div className="text-center py-8 text-gray-400 text-sm">
          Nenhum aluno com este filtro.
        </div>
      ) : isMobile ? (
        /* ── MOBILE: cards ── */
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {filtrados.map((a, i) => {
            const nome = a.usuario?.nome || a.usuario?.email || 'Aluno'
            const ini = nome
              .split(' ')
              .slice(0, 2)
              .map(n => n[0])
              .join('')
              .toUpperCase()
            const st = getStatus(a.pontuacao_media || 0)
            return (
              <div
                key={i}
                className="bg-white border border-gray-200 rounded-[14px] p-4 flex items-center gap-3"
              >
                <div
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: '50%',
                    flexShrink: 0,
                    background: STATUS_BG[st],
                    color: STATUS_COLOR[st],
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 11,
                    fontWeight: 700
                  }}
                >
                  {ini}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: 13,
                      fontWeight: 600,
                      color: '#1e293b',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    {nome}
                  </div>
                  <div
                    style={{ fontSize: 11, color: C.textLight, marginTop: 1 }}
                  >
                    {a.pontuacao_media || 0} pts · {a.taxa_acerto_pct || 0}%
                    acerto
                  </div>
                </div>
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-end',
                    gap: 4,
                    flexShrink: 0
                  }}
                >
                  <span
                    style={{
                      padding: '3px 8px',
                      borderRadius: 20,
                      fontSize: 10,
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.3px',
                      background: STATUS_BG[st],
                      color: STATUS_COLOR[st]
                    }}
                  >
                    {STATUS_LABEL[st]}
                  </span>
                  <span style={{ fontSize: 10, color: C.textLight }}>
                    {a.ultimo_acesso
                      ? new Date(a.ultimo_acesso).toLocaleDateString('pt-BR')
                      : 'Nunca'}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        /* ── DESKTOP: tabela ── */
        <div className="bg-white border border-gray-200 rounded-[14px] overflow-hidden">
          <div style={{ overflowX: 'auto' }}>
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                textAlign: 'left'
              }}
            >
              <thead>
                <tr
                  style={{
                    background: C.bg,
                    borderBottom: `1px solid ${C.border}`
                  }}
                >
                  {[
                    'Aluno',
                    'Pontuação',
                    'Acerto',
                    'Tentativas',
                    'Último acesso',
                    'Status'
                  ].map((h, i) => (
                    <th
                      key={i}
                      style={{
                        padding: '10px 14px',
                        fontSize: 10,
                        fontWeight: 700,
                        color: C.textLight,
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px'
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtrados.map((a, i) => {
                  const nome = a.usuario?.nome || a.usuario?.email || 'Aluno'
                  const ini = nome
                    .split(' ')
                    .slice(0, 2)
                    .map(n => n[0])
                    .join('')
                    .toUpperCase()
                  const st = getStatus(a.pontuacao_media || 0)
                  return (
                    <tr
                      key={i}
                      style={{ borderBottom: `1px solid ${C.border}` }}
                      onMouseEnter={e =>
                        (e.currentTarget.style.background = C.bg)
                      }
                      onMouseLeave={e =>
                        (e.currentTarget.style.background = 'transparent')
                      }
                    >
                      <td style={{ padding: '10px 14px' }}>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 9
                          }}
                        >
                          <div
                            style={{
                              width: 32,
                              height: 32,
                              borderRadius: '50%',
                              flexShrink: 0,
                              background: STATUS_BG[st],
                              color: STATUS_COLOR[st],
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: 10,
                              fontWeight: 700
                            }}
                          >
                            {ini}
                          </div>
                          <div>
                            <div
                              style={{
                                fontSize: 13,
                                fontWeight: 600,
                                color: '#1e293b'
                              }}
                            >
                              {nome}
                            </div>
                            <div style={{ fontSize: 11, color: C.textLight }}>
                              {a.usuario?.email || ''}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: '10px 14px' }}>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 7
                          }}
                        >
                          <div
                            style={{
                              width: 60,
                              height: 5,
                              background: '#e2e8f0',
                              borderRadius: 3
                            }}
                          >
                            <div
                              style={{
                                height: '100%',
                                borderRadius: 3,
                                width: `${Math.min(a.pontuacao_media || 0, 100)}%`,
                                background: STATUS_COLOR[st]
                              }}
                            />
                          </div>
                          <span
                            style={{
                              fontSize: 13,
                              fontWeight: 700,
                              color: '#374151'
                            }}
                          >
                            {a.pontuacao_media || 0}
                          </span>
                        </div>
                      </td>
                      <td
                        style={{
                          padding: '10px 14px',
                          fontSize: 13,
                          color: '#374151',
                          fontWeight: 600
                        }}
                      >
                        {a.taxa_acerto_pct || 0}%
                      </td>
                      <td
                        style={{
                          padding: '10px 14px',
                          fontSize: 13,
                          color: C.textMid
                        }}
                      >
                        {a.total_tentativas || 0}
                      </td>
                      <td
                        style={{
                          padding: '10px 14px',
                          fontSize: 11,
                          color: C.textLight
                        }}
                      >
                        {a.ultimo_acesso
                          ? new Date(a.ultimo_acesso).toLocaleDateString(
                              'pt-BR'
                            )
                          : 'Nunca'}
                      </td>
                      <td style={{ padding: '10px 14px' }}>
                        <span
                          style={{
                            padding: '3px 8px',
                            borderRadius: 20,
                            fontSize: 10,
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            letterSpacing: '0.4px',
                            background: STATUS_BG[st],
                            color: STATUS_COLOR[st]
                          }}
                        >
                          {STATUS_LABEL[st]}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

// ── Sub-dashboard: Turma ──────────────────────────────────────────────────────
function DashboardTurma({ turma, alunos }) {
  const isMobile = useIsMobile()
  const [filtro, setFiltro] = useState('todos')

  const alunosDaTurma = (turma.alunos || [])
    .map(
      ta =>
        (alunos || []).find(a => a.usuario?.id === ta.aluno_id) ||
        (alunos || []).find(a => a.id === ta.aluno_id) ||
        ta
    )
    .filter(a => a.pontuacao_media !== undefined)

  const filtrados = alunosDaTurma.filter(
    a => filtro === 'todos' || getStatus(a.pontuacao_media || 0) === filtro
  )

  const totalAlunos = alunosDaTurma.length
  const media =
    totalAlunos > 0
      ? Math.round(
          (alunosDaTurma.reduce((s, a) => s + (a.pontuacao_media || 0), 0) /
            totalAlunos) *
            10
        ) / 10
      : 0
  const emAtencaoCount = alunosDaTurma.filter(
    a => getStatus(a.pontuacao_media || 0) === 'atencao'
  ).length

  const filtros = [
    { id: 'todos', label: 'Todos' },
    { id: 'destaque', label: '⭐' },
    { id: 'media', label: 'Média' },
    { id: 'atencao', label: '⚠️' }
  ]

  return (
    <div>
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          marginBottom: 20
        }}
      >
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: 12,
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 24,
            background: C.blueLight
          }}
        >
          🏫
        </div>
        <div>
          <h2
            style={{
              margin: 0,
              fontSize: isMobile ? 17 : 20,
              fontWeight: 700,
              fontFamily: "'Sora',sans-serif",
              color: '#1e293b'
            }}
          >
            {turma.nome}
          </h2>
          {turma.descricao && (
            <p style={{ margin: '2px 0 0', fontSize: 12, color: C.textLight }}>
              {turma.descricao}
            </p>
          )}
        </div>
      </div>

      {/* Métricas */}
      <MetricGrid
        items={[
          {
            label: 'Média da turma',
            value: media,
            unit: '/100',
            color: C.purple
          },
          {
            label: 'Alunos na turma',
            value: totalAlunos,
            unit: '',
            color: C.blue
          },
          {
            label: 'Quizzes criados',
            value: (turma.quizzes || []).length,
            unit: '',
            color: C.green
          },
          {
            label: 'Precisam de apoio',
            value: emAtencaoCount,
            unit: '',
            color: C.red
          }
        ]}
      />

      {/* Cabeçalho com filtros */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 8,
          marginBottom: 10
        }}
      >
        <div
          className="text-sm font-bold text-gray-800"
          style={{ fontFamily: "'Sora',sans-serif" }}
        >
          Alunos da turma
        </div>
        <div style={{ display: 'flex', gap: 4 }}>
          {filtros.map(f => (
            <button
              key={f.id}
              onClick={() => setFiltro(f.id)}
              style={{
                padding: isMobile ? '4px 8px' : '4px 10px',
                borderRadius: 20,
                border: `1px solid ${C.border}`,
                fontSize: 11,
                fontWeight: 600,
                cursor: 'pointer',
                background: filtro === f.id ? C.purple : '#fff',
                color: filtro === f.id ? '#fff' : C.textMid,
                transition: 'all .15s'
              }}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Lista — tabela no desktop, cards no mobile */}
      {totalAlunos === 0 ? (
        <div className="text-center py-12 text-gray-400 bg-white border border-gray-200 rounded-[14px]">
          <div className="text-3xl mb-2">👥</div>
          <div className="text-sm">Nenhum aluno nesta turma ainda.</div>
        </div>
      ) : filtrados.length === 0 ? (
        <div className="text-center py-8 text-gray-400 text-sm">
          Nenhum aluno com este filtro.
        </div>
      ) : isMobile ? (
        /* ── MOBILE: cards ── */
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {filtrados.map((a, i) => {
            const nome = a.usuario?.nome || a.usuario?.email || 'Aluno'
            const ini = nome
              .split(' ')
              .slice(0, 2)
              .map(n => n[0])
              .join('')
              .toUpperCase()
            const st = getStatus(a.pontuacao_media || 0)
            return (
              <div
                key={i}
                className="bg-white border border-gray-200 rounded-[14px] p-4 flex items-center gap-3"
              >
                <div
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: '50%',
                    flexShrink: 0,
                    background: STATUS_BG[st],
                    color: STATUS_COLOR[st],
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 11,
                    fontWeight: 700
                  }}
                >
                  {ini}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: 13,
                      fontWeight: 600,
                      color: '#1e293b',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    {nome}
                  </div>
                  <div
                    style={{ fontSize: 11, color: C.textLight, marginTop: 1 }}
                  >
                    {a.pontuacao_media || 0} pts · {a.taxa_acerto_pct || 0}%
                    acerto
                  </div>
                </div>
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-end',
                    gap: 4,
                    flexShrink: 0
                  }}
                >
                  <span
                    style={{
                      padding: '3px 8px',
                      borderRadius: 20,
                      fontSize: 10,
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.3px',
                      background: STATUS_BG[st],
                      color: STATUS_COLOR[st]
                    }}
                  >
                    {STATUS_LABEL[st]}
                  </span>
                  <span style={{ fontSize: 10, color: C.textLight }}>
                    {a.ultimo_acesso
                      ? new Date(a.ultimo_acesso).toLocaleDateString('pt-BR')
                      : 'Nunca'}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        /* ── DESKTOP: tabela ── */
        <div className="bg-white border border-gray-200 rounded-[14px] overflow-hidden">
          <div style={{ overflowX: 'auto' }}>
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                textAlign: 'left'
              }}
            >
              <thead>
                <tr
                  style={{
                    background: C.bg,
                    borderBottom: `1px solid ${C.border}`
                  }}
                >
                  {[
                    'Aluno',
                    'Pontuação',
                    'Acerto',
                    'Tentativas',
                    'Último acesso',
                    'Status'
                  ].map((h, i) => (
                    <th
                      key={i}
                      style={{
                        padding: '10px 14px',
                        fontSize: 10,
                        fontWeight: 700,
                        color: C.textLight,
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px'
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtrados.map((a, i) => {
                  const nome = a.usuario?.nome || a.usuario?.email || 'Aluno'
                  const ini = nome
                    .split(' ')
                    .slice(0, 2)
                    .map(n => n[0])
                    .join('')
                    .toUpperCase()
                  const st = getStatus(a.pontuacao_media || 0)
                  return (
                    <tr
                      key={i}
                      style={{ borderBottom: `1px solid ${C.border}` }}
                      onMouseEnter={e =>
                        (e.currentTarget.style.background = C.bg)
                      }
                      onMouseLeave={e =>
                        (e.currentTarget.style.background = 'transparent')
                      }
                    >
                      <td style={{ padding: '10px 14px' }}>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 9
                          }}
                        >
                          <div
                            style={{
                              width: 32,
                              height: 32,
                              borderRadius: '50%',
                              flexShrink: 0,
                              background: STATUS_BG[st],
                              color: STATUS_COLOR[st],
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: 10,
                              fontWeight: 700
                            }}
                          >
                            {ini}
                          </div>
                          <div>
                            <div
                              style={{
                                fontSize: 13,
                                fontWeight: 600,
                                color: '#1e293b'
                              }}
                            >
                              {nome}
                            </div>
                            <div style={{ fontSize: 11, color: C.textLight }}>
                              {a.usuario?.email || ''}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: '10px 14px' }}>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 7
                          }}
                        >
                          <div
                            style={{
                              width: 60,
                              height: 5,
                              background: '#e2e8f0',
                              borderRadius: 3
                            }}
                          >
                            <div
                              style={{
                                height: '100%',
                                borderRadius: 3,
                                width: `${Math.min(a.pontuacao_media || 0, 100)}%`,
                                background: STATUS_COLOR[st]
                              }}
                            />
                          </div>
                          <span
                            style={{
                              fontSize: 13,
                              fontWeight: 700,
                              color: '#374151'
                            }}
                          >
                            {a.pontuacao_media || 0}
                          </span>
                        </div>
                      </td>
                      <td
                        style={{
                          padding: '10px 14px',
                          fontSize: 13,
                          color: '#374151',
                          fontWeight: 600
                        }}
                      >
                        {a.taxa_acerto_pct || 0}%
                      </td>
                      <td
                        style={{
                          padding: '10px 14px',
                          fontSize: 13,
                          color: C.textMid
                        }}
                      >
                        {a.total_tentativas || 0}
                      </td>
                      <td
                        style={{
                          padding: '10px 14px',
                          fontSize: 11,
                          color: C.textLight
                        }}
                      >
                        {a.ultimo_acesso
                          ? new Date(a.ultimo_acesso).toLocaleDateString(
                              'pt-BR'
                            )
                          : 'Nunca'}
                      </td>
                      <td style={{ padding: '10px 14px' }}>
                        <span
                          style={{
                            padding: '3px 8px',
                            borderRadius: 20,
                            fontSize: 10,
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            letterSpacing: '0.4px',
                            background: STATUS_BG[st],
                            color: STATUS_COLOR[st]
                          }}
                        >
                          {STATUS_LABEL[st]}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

// ── Componente principal ──────────────────────────────────────────────────────
export default function TabHome({
  dash,
  loading,
  userInfo,
  onAbrirPalavraChave
}) {
  const isMobile = useIsMobile()
  const [materias, setMaterias] = useState([])
  const [turmas, setTurmas] = useState([])
  const [loadingMenu, setLoadingMenu] = useState(true)
  const [selecao, setSelecao] = useState({ tipo: 'geral', id: null })

  useEffect(() => {
    Promise.all([getMateriasProf(), listarTurmasProfessor()])
      .then(([m, t]) => {
        const minhas = (m || []).filter(
          mat => mat.criado_por_id != null && mat.criado_por_id === userInfo?.id
        )
        setMaterias(minhas)
        setTurmas(t || [])
      })
      .catch(() => {})
      .finally(() => setLoadingMenu(false))
  }, [userInfo?.id])

  if (loading) return <Loader />

  const { media_turma, total_alunos, alunos_ativos, precisam_apoio, alunos } =
    dash
  const emAtencao = alunos.filter(
    a => getStatus(a.pontuacao_media) === 'atencao'
  )
  const destaques = alunos.filter(
    a => getStatus(a.pontuacao_media) === 'destaque'
  )

  const menuItems = [
    { tipo: 'geral', id: null, icon: '📊', label: 'Visão geral', tag: null },
    ...materias.map(m => ({
      tipo: 'materia',
      id: m.id,
      icon: m.icone || '📚',
      label: m.nome,
      tag: 'Matéria',
      _obj: m
    })),
    ...turmas.map(t => ({
      tipo: 'turma',
      id: t.id,
      icon: '🏫',
      label: t.nome,
      tag: 'Turma',
      _obj: t
    }))
  ]

  const materiaSelecionada =
    selecao.tipo === 'materia' ? materias.find(m => m.id === selecao.id) : null
  const turmaSelecionada =
    selecao.tipo === 'turma' ? turmas.find(t => t.id === selecao.id) : null

  return (
    <div>
      {/* Alerta palavra-chave */}
      {!userInfo?.tem_palavra_chave && (
        <div className="bg-yellow-50 border border-yellow-300 rounded-2xl px-5 py-4 mb-5 flex items-center justify-between gap-4">
          <div className="flex-1">
            <div className="text-[13px] font-semibold text-yellow-800 mb-0.5">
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

      {/* ── Menu de seleção ── */}
      <div style={{ marginBottom: 18 }}>
        <div
          style={{
            fontSize: 10,
            fontWeight: 700,
            color: C.textLight,
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
            marginBottom: 8
          }}
        >
          Visualizando
        </div>

        {loadingMenu ? (
          <div style={{ display: 'flex', gap: 8 }}>
            {[1, 2, 3].map(i => (
              <div
                key={i}
                style={{
                  height: 34,
                  width: 100,
                  background: '#e2e8f0',
                  borderRadius: 10
                }}
              />
            ))}
          </div>
        ) : (
          /* scroll horizontal no mobile, wrap no desktop */
          <div
            style={{
              display: 'flex',
              gap: 6,
              overflowX: isMobile ? 'auto' : 'visible',
              flexWrap: isMobile ? 'nowrap' : 'wrap',
              paddingBottom: isMobile ? 4 : 0,
              WebkitOverflowScrolling: 'touch'
            }}
          >
            {menuItems.map((item, i) => {
              const ativo = selecao.tipo === item.tipo && selecao.id === item.id
              const isTurma = item.tipo === 'turma'
              const accentColor = isTurma ? C.blue : C.purple
              const accentLight = isTurma ? C.blueLight : C.purpleLight
              return (
                <button
                  key={i}
                  onClick={() => setSelecao({ tipo: item.tipo, id: item.id })}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 5,
                    padding: '6px 11px',
                    borderRadius: 10,
                    border: `1.5px solid ${ativo ? accentColor : C.border}`,
                    background: ativo ? accentColor : '#fff',
                    color: ativo ? '#fff' : '#374151',
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: 'pointer',
                    flexShrink: 0,
                    transition: 'all .15s',
                    boxShadow: ativo ? `0 2px 8px ${accentColor}30` : 'none'
                  }}
                >
                  <span style={{ fontSize: 14 }}>{item.icon}</span>
                  <span
                    style={{
                      maxWidth: isMobile ? 90 : 130,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    {item.label}
                  </span>
                  {item.tag && (
                    <span
                      style={{
                        fontSize: 9,
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.4px',
                        padding: '2px 5px',
                        borderRadius: 20,
                        background: ativo
                          ? 'rgba(255,255,255,0.22)'
                          : accentLight,
                        color: ativo ? '#fff' : accentColor
                      }}
                    >
                      {item.tag}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        )}
        <div style={{ marginTop: 14, borderTop: `1px solid ${C.border}` }} />
      </div>

      {/* ── VISÃO GERAL ── */}
      {selecao.tipo === 'geral' && (
        <div>
          <div className="mb-5">
            <h1
              className="text-[20px] font-bold text-gray-800 mb-1"
              style={{ fontFamily: "'Sora', sans-serif" }}
            >
              Visão geral 📊
            </h1>
            <p className="text-[13px] text-gray-400 m-0">
              {total_alunos} aluno{total_alunos !== 1 ? 's' : ''} vinculado
              {total_alunos !== 1 ? 's' : ''} à sua turma.
            </p>
          </div>

          <MetricGrid
            items={[
              {
                label: 'Média da turma',
                value: media_turma,
                unit: '/100',
                color: C.purple
              },
              {
                label: 'Alunos vinculados',
                value: total_alunos,
                unit: '',
                color: C.blue
              },
              {
                label: 'Ativos (7 dias)',
                value: alunos_ativos,
                unit: '',
                color: C.green
              },
              {
                label: 'Precisam de atenção',
                value: precisam_apoio,
                unit: '',
                color: C.red
              }
            ]}
          />

          <div
            className="grid gap-4"
            style={{ gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr' }}
          >
            {[
              {
                title: '⚠️ Precisam de atenção',
                list: emAtencao,
                bg: 'bg-red-100',
                border: 'border-red-200',
                textColor: 'text-red-600',
                emptyMsg: 'Todos estão bem! 🎉'
              },
              {
                title: '⭐ Destaques',
                list: destaques,
                bg: 'bg-green-100',
                border: 'border-green-300',
                textColor: 'text-green-600',
                emptyMsg: 'Nenhum destaque ainda.'
              }
            ].map(({ title, list, bg, border, textColor, emptyMsg }) => (
              <div
                key={title}
                className="bg-white border border-gray-200 rounded-[14px] p-5"
              >
                <div
                  className="text-sm font-bold text-gray-800 mb-3"
                  style={{ fontFamily: "'Sora',sans-serif" }}
                >
                  {title}
                </div>
                {list.length === 0 ? (
                  <div className="text-[13px] text-gray-400 text-center py-4">
                    {emptyMsg}
                  </div>
                ) : (
                  list.map((a, i) => {
                    const nome = a.usuario.nome || a.usuario.email
                    return (
                      <div
                        key={i}
                        className={`flex items-center gap-2.5 px-3 py-[9px] rounded-[10px] ${bg} ${border} border mb-2`}
                      >
                        <div
                          className={`w-[30px] h-[30px] rounded-full ${bg} flex items-center justify-center text-[10px] font-bold ${textColor} shrink-0`}
                        >
                          {nome.slice(0, 2).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-[13px] font-semibold text-gray-800 truncate">
                            {nome}
                          </div>
                          <div className={`text-[11px] ${textColor}`}>
                            {a.pontuacao_media} pts · {a.taxa_acerto_pct}%
                            acerto
                          </div>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── MATÉRIA ── */}
      {selecao.tipo === 'materia' && materiaSelecionada && (
        <DashboardMateria materia={materiaSelecionada} />
      )}

      {/* ── TURMA ── */}
      {selecao.tipo === 'turma' && turmaSelecionada && (
        <DashboardTurma turma={turmaSelecionada} alunos={alunos} />
      )}
    </div>
  )
}
