// pages/professor/components/TabTurma.jsx
import { useState } from 'react'
import { Badge, Loader } from '../../../components/ui/index'
import { getProgressoAluno, getTentativasAluno } from '../../../services/dataService'

const C = {
  purple: '#7c3aed', purpleLight: '#ede9fe',
  green: '#16a34a', greenLight: '#dcfce7',
  blue: '#1a6cf6', blueLight: '#e8f0fe',
  red: '#dc2626', redLight: '#fee2e2',
  textLight: '#94a3b8', textMid: '#475569', bg: '#f8fafc', border: '#e2e8f0'
}

const STATUS_LABEL = { destaque: 'Destaque', media: 'Na média', atencao: 'Atenção' }
const STATUS_COLOR = { destaque: C.green,  media: C.blue,  atencao: C.red }
const STATUS_BG    = { destaque: C.greenLight, media: C.blueLight, atencao: C.redLight }

function getStatus(media) {
  if (media >= 75) return 'destaque'
  if (media >= 60) return 'media'
  return 'atencao'
}

function ModalAluno({ aluno, onClose }) {
  const [progresso, setProgresso] = useState([])
  const [tentativas, setTentativas] = useState([])
  const [tab, setTab] = useState('progresso')
  const [loading, setLoading] = useState(true)

  useState(() => {
    ;(async () => {
      try {
        const [p, t] = await Promise.all([
          getProgressoAluno(aluno.usuario.id),
          getTentativasAluno(aluno.usuario.id)
        ])
        setProgresso(p)
        setTentativas(t)
      } catch {} finally { setLoading(false) }
    })()
  })

  return (
    <div className="fixed inset-0 bg-black/40 z-[200] flex items-center justify-center p-4">
      <div className="bg-white rounded-[14px] w-full max-w-[560px] max-h-[85vh] overflow-auto" style={{ boxShadow: '0 8px 32px rgba(0,0,0,.15)' }}>
        <div className="px-6 py-[18px] border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center text-[13px] font-bold text-purple-700">
              {(aluno.usuario.nome || aluno.usuario.email).slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="font-bold text-[15px] text-gray-800">{aluno.usuario.nome || aluno.usuario.email}</div>
              <div className="flex gap-2 mt-0.5">
                <Badge label={`${aluno.pontuacao_media} pts`} color={C.purple} />
                <Badge label={`${aluno.taxa_acerto_pct}% acerto`} color={aluno.taxa_acerto_pct >= 70 ? C.green : aluno.taxa_acerto_pct >= 45 ? C.blue : C.red} />
              </div>
            </div>
          </div>
          <button onClick={onClose} className="bg-transparent border-none text-[22px] cursor-pointer text-gray-400">×</button>
        </div>

        <div className="flex border-b border-gray-200 px-6">
          {[{ id: 'progresso', label: 'Progresso' }, { id: 'tentativas', label: 'Tentativas' }].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className="py-3 px-4 border-none bg-transparent cursor-pointer text-[13px] transition-all"
              style={{ fontWeight: tab === t.id ? 700 : 400, color: tab === t.id ? C.purple : C.textMid, borderBottom: `2px solid ${tab === t.id ? C.purple : 'transparent'}` }}
            >{t.label}</button>
          ))}
        </div>

        <div className="p-6">
          {loading && <div className="text-center text-gray-400 py-8">Carregando...</div>}
          {!loading && tab === 'progresso' && (
            <div className="flex flex-col gap-2">
              {progresso.length === 0 && <div className="text-gray-400 text-center py-6">Sem dados de progresso.</div>}
              {progresso.map((p, i) => {
                const cor = p.status === 'concluido' ? C.green : p.status === 'em_progresso' ? C.blue : p.status === 'disponivel' ? '#d97706' : C.textLight
                return (
                  <div key={i} className="flex items-center gap-3 px-[14px] py-[10px] rounded-[10px] bg-gray-50 border border-gray-200">
                    <div className="w-2 h-2 rounded-full shrink-0" style={{ background: cor }} />
                    <div className="flex-1">
                      <div className="text-[13px] font-medium text-gray-800">{p.topico}</div>
                      <div className="text-[11px] text-gray-400 capitalize">{p.status.replace('_', ' ')}</div>
                    </div>
                    <div className="text-[13px] font-bold" style={{ color: cor }}>{p.pontuacao} pts</div>
                  </div>
                )
              })}
            </div>
          )}
          {!loading && tab === 'tentativas' && (
            <div className="flex flex-col gap-2">
              {tentativas.length === 0 && <div className="text-gray-400 text-center py-6">Sem tentativas ainda.</div>}
              {tentativas.map((t, i) => (
                <div key={i} className="px-[14px] py-[10px] rounded-[10px] bg-gray-50 border border-gray-200">
                  <div className="flex justify-between items-center">
                    <div className="text-[13px] font-medium text-gray-800">{t.quiz}</div>
                    <Badge label={`${t.pontuacao} pts`} color={t.pontuacao >= 75 ? C.green : t.pontuacao >= 60 ? C.blue : C.red} />
                  </div>
                  <div className="text-[11px] text-gray-400 mt-1">
                    {t.acertos}/{t.total_questoes} acertos · {t.taxa_acerto_pct}% · {new Date(t.realizado_em).toLocaleDateString('pt-BR')}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function TabTurma({ alunos, loading }) {
  const [filtro, setFiltro] = useState('todos')
  const [alunoDetalhe, setAlunoDetalhe] = useState(null)

  if (loading) return <Loader />

  const filtrados = alunos.filter(a => filtro === 'todos' || getStatus(a.pontuacao_media) === filtro)

  return (
    <div>
      <div className="mb-5 flex items-center justify-between flex-wrap gap-2.5">
        <h2 className="text-lg font-bold text-gray-800 m-0" style={{ fontFamily: "'Sora', sans-serif" }}>
          Minha turma · {alunos.length} aluno{alunos.length !== 1 ? 's' : ''}
        </h2>
        <div className="flex gap-1.5">
          {[['todos','Todos'],['destaque','⭐ Destaque'],['media','Na média'],['atencao','⚠ Atenção']].map(([id, label]) => (
            <button key={id} onClick={() => setFiltro(id)}
              className="py-[5px] px-3 rounded-full text-xs font-medium cursor-pointer"
              style={{ border: `1px solid ${C.border}`, background: filtro === id ? C.purple : '#fff', color: filtro === id ? '#fff' : C.textMid }}
            >{label}</button>
          ))}
        </div>
      </div>

      {filtrados.length === 0 && (
        <div className="text-center py-12 text-gray-400">
          <div className="text-[36px] mb-2">👥</div>
          <div className="text-sm">{alunos.length === 0 ? 'Nenhum aluno vinculado ainda. Use a aba Convites para adicionar alunos.' : 'Nenhum aluno com esse filtro.'}</div>
        </div>
      )}

      {filtrados.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-[13px]" style={{ borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                {['Aluno','Pontuação média','Taxa de acerto','Tentativas','Último acesso','Status',''].map(h => (
                  <th key={h} className="text-left px-3 py-2 text-[11px] font-semibold text-gray-400 uppercase tracking-[0.4px] border-b border-gray-200">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtrados.map((a, i) => {
                const st = getStatus(a.pontuacao_media)
                const nome = a.usuario.nome || a.usuario.email
                const ini = nome.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase()
                const corUlt = a.ultimo_acesso ? new Date() - new Date(a.ultimo_acesso) < 86400000 * 2 ? C.green : C.textLight : C.textLight
                return (
                  <tr key={i} className="cursor-pointer"
                    onMouseEnter={e => e.currentTarget.style.background = C.bg}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    onClick={() => setAlunoDetalhe(a)}
                  >
                    <td className="px-3 py-[10px] border-b border-gray-200">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold" style={{ background: STATUS_BG[st], color: STATUS_COLOR[st] }}>{ini}</div>
                        <span className="font-medium text-gray-800">{nome}</span>
                      </div>
                    </td>
                    <td className="px-3 py-[10px] border-b border-gray-200">
                      <div className="flex items-center gap-2">
                        <div className="w-[70px] h-[5px] bg-gray-100 rounded">
                          <div className="h-full rounded" style={{ width: `${Math.min(a.pontuacao_media, 100)}%`, background: STATUS_COLOR[st] }} />
                        </div>
                        <span className="font-semibold text-gray-800">{a.pontuacao_media}</span>
                      </div>
                    </td>
                    <td className="px-3 py-[10px] border-b border-gray-200 text-gray-600">{a.taxa_acerto_pct}%</td>
                    <td className="px-3 py-[10px] border-b border-gray-200 text-gray-600">{a.total_tentativas}</td>
                    <td className="px-3 py-[10px] border-b border-gray-200 text-xs" style={{ color: corUlt }}>
                      {a.ultimo_acesso ? new Date(a.ultimo_acesso).toLocaleDateString('pt-BR') : 'Nunca'}
                    </td>
                    <td className="px-3 py-[10px] border-b border-gray-200">
                      <span className="py-[3px] px-[10px] rounded-full text-[11px] font-semibold" style={{ background: STATUS_BG[st], color: STATUS_COLOR[st] }}>{STATUS_LABEL[st]}</span>
                    </td>
                    <td className="px-3 py-[10px] border-b border-gray-200">
                      <span className="text-[11px] font-semibold text-purple-700">Ver detalhes →</span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
      {alunoDetalhe && <ModalAluno aluno={alunoDetalhe} onClose={() => setAlunoDetalhe(null)} />}
    </div>
  )
}
