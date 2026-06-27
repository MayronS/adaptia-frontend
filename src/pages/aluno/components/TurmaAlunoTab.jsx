// pages/aluno/components/TurmaAlunoTab.jsx
import { useState } from 'react'
import { submeterTentativaTurma } from '../../../services/dataService'

export default function TurmaAlunoTab({ turma, onBack }) {
  const [quizAtivo, setQuizAtivo] = useState(null)
  const [respostas, setRespostas] = useState({})
  const [resultado, setResultado] = useState(null)
  const [enviando, setEnviando] = useState(false)

  const prof = turma.professor
  const nomeProfessor = prof?.nome || prof?.email || 'Professor'

  const selecionarAlt = (questaoId, altId) =>
    setRespostas(p => ({ ...p, [questaoId]: altId }))

  const submeter = async () => {
    if (!quizAtivo) return
    const rs = quizAtivo.questoes.map(q => ({
      questao_id: q.id,
      alternativa_id: respostas[q.id] || null
    }))
    setEnviando(true)
    try {
      const r = await submeterTentativaTurma({
        quiz_id: quizAtivo.id,
        respostas: rs
      })
      setResultado(r)
    } catch (e) {
      alert(e?.detail || 'Erro ao enviar respostas')
    } finally {
      setEnviando(false)
    }
  }

  if (resultado) {
    const aprovado = resultado.pontuacao >= 75
    return (
      <div
        style={{
          maxWidth: 520,
          margin: '0 auto',
          textAlign: 'center',
          padding: '40px 0'
        }}
      >
        <div className="text-[52px] mb-3">{aprovado ? '🎉' : '📚'}</div>
        <div
          style={{
            fontFamily: "'Sora',sans-serif",
            fontSize: 22,
            fontWeight: 700,
            color: '#1e293b',
            marginBottom: 8
          }}
        >
          {aprovado ? 'Parabéns!' : 'Continue praticando!'}
        </div>
        <div className="text-[15px] text-gray-500 mb-6">
          Você acertou{' '}
          <strong>
            {resultado.acertos}/{resultado.total_questoes}
          </strong>{' '}
          questões
        </div>
        <div
          style={{
            fontFamily: "'Sora',sans-serif",
            fontSize: 48,
            fontWeight: 700,
            color: aprovado ? '#16a34a' : '#dc2626',
            marginBottom: 24
          }}
        >
          {resultado.pontuacao}%
        </div>
        <button
          onClick={() => {
            setResultado(null)
            setQuizAtivo(null)
            setRespostas({})
          }}
          style={{
            padding: '10px 28px',
            background: '#1a6cf6',
            color: '#fff',
            border: 'none',
            borderRadius: 10,
            fontSize: 14,
            fontWeight: 600,
            cursor: 'pointer'
          }}
        >
          Voltar à turma
        </button>
      </div>
    )
  }

  if (quizAtivo) {
    const respondidas = Object.keys(respostas).length
    return (
      <div className="max-w-[640px] mx-auto">
        <button
          onClick={() => {
            setQuizAtivo(null)
            setRespostas({})
          }}
          style={{
            background: 'none',
            border: 'none',
            color: '#1a6cf6',
            cursor: 'pointer',
            fontSize: 13,
            fontWeight: 600,
            padding: 0,
            marginBottom: 16
          }}
        >
          ← Voltar
        </button>
        <div
          style={{
            fontFamily: "'Sora',sans-serif",
            fontSize: 18,
            fontWeight: 700,
            color: '#1e293b',
            marginBottom: 4
          }}
        >
          {quizAtivo.titulo}
        </div>
        {quizAtivo.descricao && (
          <div className="text-[13px] text-gray-500 mb-4">
            {quizAtivo.descricao}
          </div>
        )}
        <div className="text-xs text-gray-400 mb-5">
          {respondidas}/{quizAtivo.questoes?.length || 0} respondidas
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
            marginBottom: 24
          }}
        >
          {(quizAtivo.questoes || []).map((q, idx) => (
            <div
              key={q.id}
              style={{
                background: '#fff',
                border: '1px solid #e2e8f0',
                borderRadius: 12,
                padding: 18
              }}
            >
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: '#1e293b',
                  marginBottom: 12
                }}
              >
                {idx + 1}. {q.enunciado}
              </div>
              {q.imagem_url && (
                <div
                  style={{
                    marginBottom: 12,
                    borderRadius: 8,
                    overflow: 'hidden',
                    border: '1px solid #e2e8f0',
                    background: '#f8fafc'
                  }}
                >
                  <img
                    src={q.imagem_url}
                    alt="Imagem da questão"
                    style={{
                      width: '100%',
                      maxHeight: 200,
                      objectFit: 'contain',
                      padding: 8,
                      display: 'block'
                    }}
                  />
                </div>
              )}
              <div className="flex flex-col gap-2">
                {(q.alternativas || []).map(a => {
                  const sel = respostas[q.id] === a.id
                  return (
                    <div
                      key={a.id}
                      onClick={() => selecionarAlt(q.id, a.id)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        padding: '10px 14px',
                        borderRadius: 8,
                        cursor: 'pointer',
                        border: `1.5px solid ${sel ? '#1a6cf6' : '#e2e8f0'}`,
                        background: sel ? '#eff6ff' : '#f8fafc',
                        transition: 'all .15s'
                      }}
                    >
                      <div
                        style={{
                          width: 18,
                          height: 18,
                          borderRadius: '50%',
                          flexShrink: 0,
                          border: `2px solid ${sel ? '#1a6cf6' : '#cbd5e1'}`,
                          background: sel ? '#1a6cf6' : 'transparent'
                        }}
                      />
                      <span className="text-[13px] text-gray-700">
                        {a.texto}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={submeter}
          disabled={enviando || respondidas === 0}
          style={{
            width: '100%',
            padding: '13px',
            background: '#1a6cf6',
            color: '#fff',
            border: 'none',
            borderRadius: 10,
            fontSize: 15,
            fontWeight: 600,
            cursor: enviando || respondidas === 0 ? 'not-allowed' : 'pointer',
            opacity: enviando || respondidas === 0 ? 0.6 : 1
          }}
        >
          {enviando ? 'Enviando...' : 'Enviar respostas →'}
        </button>
      </div>
    )
  }

  return (
    <div>
      <button
        onClick={onBack}
        style={{
          background: 'none',
          border: 'none',
          color: '#1a6cf6',
          cursor: 'pointer',
          fontSize: 13,
          fontWeight: 600,
          padding: 0,
          marginBottom: 16,
          display: 'block'
        }}
      >
        ← Início
      </button>
      <div
        style={{
          fontFamily: "'Sora',sans-serif",
          fontSize: 20,
          fontWeight: 700,
          color: '#1e293b',
          marginBottom: 4
        }}
      >
        {turma.nome}
      </div>
      {turma.descricao && (
        <div className="text-[13px] text-gray-500 mb-5">{turma.descricao}</div>
      )}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 16,
          marginBottom: 24
        }}
      >
        <div
          style={{
            background: '#fff',
            border: '1px solid #e2e8f0',
            borderRadius: 14,
            padding: 18
          }}
        >
          <div
            style={{
              fontFamily: "'Sora',sans-serif",
              fontWeight: 700,
              fontSize: 14,
              color: '#1e293b',
              marginBottom: 12
            }}
          >
            👩‍🏫 Professor
          </div>
          <div className="flex items-center gap-3">
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: '50%',
                background: '#ede9fe',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 14,
                fontWeight: 700,
                color: '#7c3aed'
              }}
            >
              {nomeProfessor.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="text-sm font-semibold text-gray-800">
                {nomeProfessor}
              </div>
              <div className="text-[11px] text-gray-400">{prof?.email}</div>
            </div>
          </div>
        </div>

        <div
          style={{
            background: '#fff',
            border: '1px solid #e2e8f0',
            borderRadius: 14,
            padding: 18
          }}
        >
          <div
            style={{
              fontFamily: "'Sora',sans-serif",
              fontWeight: 700,
              fontSize: 14,
              color: '#1e293b',
              marginBottom: 12
            }}
          >
            👥 Colegas ({(turma.alunos || []).length})
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(turma.alunos || []).map((ta, i) => {
              const n = ta.aluno?.nome || ta.aluno?.email || '?'
              return (
                <div
                  key={i}
                  title={n}
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    background: '#e8f0fe',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 11,
                    fontWeight: 700,
                    color: '#1a6cf6'
                  }}
                >
                  {n.slice(0, 2).toUpperCase()}
                </div>
              )
            })}
            {(turma.alunos || []).length === 0 && (
              <div style={{ fontSize: 13, color: '#94a3b8' }}>
                Nenhum colega ainda.
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-[14px] p-[18px]">
        <div
          style={{
            fontFamily: "'Sora',sans-serif",
            fontWeight: 700,
            fontSize: 14,
            color: '#1e293b',
            marginBottom: 14
          }}
        >
          📝 Quizzes disponíveis
        </div>
        {(turma.quizzes || []).filter(q => q.ativo).length === 0 && (
          <div
            style={{
              fontSize: 13,
              color: '#94a3b8',
              textAlign: 'center',
              padding: '16px 0'
            }}
          >
            Nenhum quiz disponível ainda.
          </div>
        )}
        <div className="flex flex-col gap-2.5">
          {(turma.quizzes || [])
            .filter(q => q.ativo)
            .map((q, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  padding: '12px 16px',
                  borderRadius: 10,
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0'
                }}
              >
                <div className="flex-1">
                  <div className="text-sm font-semibold text-gray-800">
                    {q.titulo}
                  </div>
                  <div className="text-xs text-gray-400 mt-0.5">
                    {(q.questoes || []).length} questões
                    {q.tempo_limite_seg &&
                      ` · ${Math.floor(q.tempo_limite_seg / 60)}min`}
                  </div>
                </div>
                <button
                  onClick={() => {
                    setQuizAtivo(q)
                    setRespostas({})
                  }}
                  style={{
                    padding: '8px 18px',
                    background: '#1a6cf6',
                    color: '#fff',
                    border: 'none',
                    borderRadius: 8,
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  Responder →
                </button>
              </div>
            ))}
        </div>
      </div>
    </div>
  )
}
