import { useState, useEffect, useCallback } from 'react'
import { useIsMobile } from '../hooks/useIsMobile'
import {
  getAnaliseErros,
  gerarQuizIA,
  concluirQuizIA
} from '../services/dataService'

const C = {
  blue: '#1a6cf6',
  blueLight: '#eff6ff',
  blueBorder: '#bfdbfe',
  green: '#16a34a',
  greenLight: '#dcfce7',
  red: '#dc2626',
  redLight: '#fee2e2',
  amber: '#d97706',
  amberLight: '#fef3c7',
  purple: '#7c3aed',
  purpleLight: '#ede9fe',
  border: '#e2e8f0',
  bg: '#f8fafc',
  white: '#fff',
  text: '#1e293b',
  textMid: '#475569',
  textLight: '#94a3b8',
  shadow: '0 1px 4px rgba(0,0,0,0.07)'
}

function getCorTaxa(taxa) {
  if (taxa >= 70)
    return { cor: C.red, bg: C.redLight, label: 'Alta dificuldade' }
  if (taxa >= 40)
    return { cor: C.amber, bg: C.amberLight, label: 'Dificuldade média' }
  return { cor: C.green, bg: C.greenLight, label: 'Bem!' }
}

// ── Tela de quiz ──────────────────────────────────────────────────────────────
function TelaQuiz({ quiz, topicoId, onVoltar }) {
  const [respostas, setRespostas] = useState({})
  const [enviado, setEnviado] = useState(false)
  const [resultado, setResultado] = useState(null)
  const [tempoInicio] = useState(() => Date.now())

  const total = quiz.questoes.length
  const respondidas = Object.keys(respostas).length

  const selecionar = (questaoId, altId) => {
    if (enviado) return
    setRespostas(p => ({ ...p, [questaoId]: altId }))
  }

  const submeter = async () => {
    let acertos = 0
    const detalhes = quiz.questoes.map(q => {
      const altEscolhida = q.alternativas.find(a => a.id === respostas[q.id])
      const altCorreta = q.alternativas.find(a => a.correta)
      const acertou = altEscolhida?.correta === true
      if (acertou) acertos++
      return {
        enunciado: q.enunciado,
        acertou,
        textoEscolhido: altEscolhida?.texto || 'Não respondida',
        textoCorreto: altCorreta?.texto || '',
        explicacao: altCorreta?.explicacao || ''
      }
    })
    setResultado({
      acertos,
      total,
      pontuacao: Math.round((acertos / total) * 100),
      detalhes
    })
    setEnviado(true)

    // Registra resultado no backend para contabilizar nas métricas
    try {
      const tempoSeg = Math.round((Date.now() - tempoInicio) / 1000)
      await concluirQuizIA({
        acertos,
        total,
        topico_id: topicoId,
        tempo_seg: tempoSeg
      })
    } catch {
      // falha silenciosa
    }
  }

  // Tela de resultado
  if (resultado) {
    const aprovado = resultado.pontuacao >= 60
    return (
      <div style={{ maxWidth: 600, margin: '0 auto' }}>
        <button
          onClick={onVoltar}
          className="bg-transparent border-none text-blue-600 cursor-pointer text-[13px] font-semibold p-0 mb-5"
        >
          ← Voltar à análise
        </button>
        <div className="quiz-rec-card bg-white rounded-2xl p-7 border border-gray-200 text-center mb-5">
          <div className="text-[48px] mb-2">{aprovado ? '🎉' : '📚'}</div>
          <div
            className="text-[22px] font-bold text-gray-800 mb-1"
            style={{ fontFamily: "'Sora', sans-serif" }}
          >
            {aprovado ? 'Ótimo trabalho!' : 'Continue praticando!'}
          </div>
          <div className="text-sm text-gray-600 mb-4">
            {resultado.acertos} de {resultado.total} questões corretas
          </div>
          <div
            className="text-[52px] font-bold"
            style={{
              fontFamily: "'Sora', sans-serif",
              color: aprovado
                ? C.green
                : resultado.pontuacao >= 40
                  ? C.amber
                  : C.red
            }}
          >
            {resultado.pontuacao}%
          </div>
          <div className="text-xs text-gray-400 mt-1">
            Revisão de <strong>{quiz.topico}</strong> — gerada por IA ✨
          </div>
        </div>

        <div
          className="text-sm font-bold text-gray-800 mb-3"
          style={{ fontFamily: "'Sora', sans-serif" }}
        >
          Gabarito comentado
        </div>
        <div className="flex flex-col gap-3">
          {resultado.detalhes.map((d, i) => (
            <div
              key={i}
              className="quiz-rec-card bg-white rounded-xl p-4"
              style={{
                border: `1px solid ${d.acertou ? C.greenLight : C.redLight}`,
                borderLeft: `4px solid ${d.acertou ? C.green : C.red}`
              }}
            >
              <div className="text-[13px] font-semibold text-gray-800 mb-2">
                {i + 1}. {d.enunciado}
              </div>
              <div
                className="text-xs"
                style={{ marginBottom: d.explicacao ? 6 : 0 }}
              >
                <span
                  className="font-semibold"
                  style={{ color: d.acertou ? C.green : C.red }}
                >
                  {d.acertou ? '✓ Você acertou' : '✗ Você respondeu: '}
                  {!d.acertou && `"${d.textoEscolhido}"`}
                </span>
              </div>
              {!d.acertou && (
                <div className="text-xs text-green-600 font-medium">
                  ✓ Correto: "{d.textoCorreto}"
                </div>
              )}
              {d.explicacao && (
                <div className="text-xs text-gray-600 mt-1.5 py-1.5 px-[10px] bg-gray-50 rounded-lg">
                  💡 {d.explicacao}
                </div>
              )}
            </div>
          ))}
        </div>
        <button
          onClick={onVoltar}
          className="mt-5 w-full py-3 bg-blue-600 text-white border-none rounded-[10px] text-sm font-semibold cursor-pointer"
        >
          Voltar à análise
        </button>
      </div>
    )
  }

  // Tela de perguntas
  return (
    <div style={{ maxWidth: 640, margin: '0 auto' }}>
      <button
        onClick={onVoltar}
        className="bg-transparent border-none text-blue-600 cursor-pointer text-[13px] font-semibold p-0 mb-4"
      >
        ← Voltar
      </button>

      <div className="quiz-rec-card bg-white rounded-[14px] p-[18px] border border-gray-200 mb-5">
        <div className="flex items-center gap-2.5">
          <span className="text-xl">✨</span>
          <div>
            <div
              style={{
                fontFamily: "'Sora',sans-serif",
                fontSize: 16,
                fontWeight: 700,
                color: C.text
              }}
            >
              {quiz.titulo}
            </div>
            <div className="text-xs text-gray-400">
              {quiz.materia} · Gerado por IA · {total} questões
            </div>
          </div>
          <div className="ml-auto text-xs text-gray-600">
            {respondidas}/{total} respondidas
          </div>
        </div>
        <div className="mt-2.5 h-[5px] bg-gray-100 rounded">
          <div
            className="h-full bg-blue-600 rounded transition-[width] duration-300"
            style={{ width: `${(respondidas / total) * 100}%` }}
          />
        </div>
      </div>

      <div className="flex flex-col gap-3.5 mb-5">
        {quiz.questoes.map((q, idx) => (
          <div
            key={q.id}
            style={{
              background: C.white,
              border: `1px solid ${respostas[q.id] ? C.blueBorder : C.border}`,
              borderRadius: 12,
              padding: 18,
              transition: 'border .2s'
            }}
          >
            <div className="text-sm font-semibold text-gray-800 mb-3">
              {idx + 1}. {q.enunciado}
            </div>
            {q.imagem_url && (
              <div
                style={{
                  marginBottom: 12,
                  borderRadius: 10,
                  overflow: 'hidden',
                  border: '1px solid var(--border-color,#e2e8f0)',
                  background: 'var(--surface-bg,#f8fafc)'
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
              {q.alternativas.map(a => {
                const sel = respostas[q.id] === a.id
                return (
                  <div
                    key={a.id}
                    onClick={() => selecionar(q.id, a.id)}
                    className="flex items-center gap-2.5 px-[14px] py-[10px] rounded-lg cursor-pointer transition-all"
                    style={{
                      border: `1.5px solid ${sel ? '#1a6cf6' : 'var(--border-color,#e2e8f0)'}`,
                      background: sel
                        ? 'var(--selected-bg,#eff6ff)'
                        : 'var(--surface-bg,#f8fafc)'
                    }}
                  >
                    <div
                      className="w-[18px] h-[18px] rounded-full shrink-0"
                      style={{
                        border: `2px solid ${sel ? '#1a6cf6' : '#cbd5e1'}`,
                        background: sel ? '#1a6cf6' : 'transparent'
                      }}
                    />
                    <span className="text-[13px] text-gray-700">{a.texto}</span>
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={submeter}
        disabled={respondidas === 0}
        style={{
          width: '100%',
          padding: '13px',
          background: C.blue,
          color: '#fff',
          border: 'none',
          borderRadius: 10,
          fontSize: 15,
          fontWeight: 600,
          cursor: respondidas === 0 ? 'not-allowed' : 'pointer',
          opacity: respondidas === 0 ? 0.6 : 1,
          fontFamily: 'inherit'
        }}
      >
        Enviar respostas →
      </button>
    </div>
  )
}

// ── Tela principal ────────────────────────────────────────────────────────────
export default function RecomendacoesPage() {
  const isMobile = useIsMobile()
  const [analise, setAnalise] = useState(null)
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState('')
  const [gerando, setGerando] = useState(null) // topico_id sendo gerado
  const [quizAtivo, setQuizAtivo] = useState(null)

  const carregar = useCallback(async () => {
    setLoading(true)
    setErro('')
    try {
      const data = await getAnaliseErros()
      setAnalise(data)
    } catch {
      setErro('Não foi possível carregar a análise. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    carregar()
  }, [])

  const gerarQuiz = async topico => {
    setGerando(topico.topico_id)
    try {
      const quiz = await gerarQuizIA(
        topico.topico,
        topico.materia,
        topico.nivel
      )
      // Preserva o topico_id para registrar a tentativa no backend ao concluir
      quiz._topico_id = topico.topico_id
      setQuizAtivo(quiz)
    } catch {
      alert(
        'Erro ao gerar quiz com IA. Verifique se a chave do Gemini está configurada.'
      )
    } finally {
      setGerando(null)
    }
  }

  if (quizAtivo) {
    return (
      <TelaQuiz
        quiz={quizAtivo}
        topicoId={quizAtivo._topico_id}
        onVoltar={() => setQuizAtivo(null)}
      />
    )
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-2.5 mb-1">
          <span className="text-2xl">✨</span>
          <h1
            className="text-[22px] font-bold text-gray-800 m-0"
            style={{ fontFamily: "'Sora', sans-serif" }}
          >
            Revisão Inteligente
          </h1>
        </div>
        <p className="text-sm text-gray-600 m-0">
          A IA analisa seus erros e gera quizzes personalizados para você
          revisar os tópicos com mais dificuldade.
        </p>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex flex-col items-center py-[60px] gap-4">
          <div className="text-[36px]">🔍</div>
          <div
            className="text-base font-semibold text-gray-800"
            style={{ fontFamily: "'Sora', sans-serif" }}
          >
            Analisando seu desempenho...
          </div>
          <div className="text-[13px] text-gray-400">
            Identificando os tópicos que precisam de mais atenção
          </div>
        </div>
      )}

      {/* Erro */}
      {erro && (
        <div className="bg-red-100 border border-red-200 rounded-xl p-4 mb-5">
          <div className="text-sm text-red-800 font-medium">{erro}</div>
          <button
            onClick={carregar}
            className="mt-2.5 py-1.5 px-3.5 bg-red-600 text-white border-none rounded-lg text-xs font-semibold cursor-pointer"
          >
            Tentar novamente
          </button>
        </div>
      )}

      {/* Sem dados */}
      {!loading && !erro && analise && analise.total_tentativas === 0 && (
        <div className="text-center py-[60px] text-gray-400">
          <div className="text-[48px] mb-3">📝</div>
          <div
            className="text-lg font-bold text-gray-800 mb-2"
            style={{ fontFamily: "'Sora', sans-serif" }}
          >
            Nenhum dado ainda
          </div>
          <div className="text-sm">
            Responda alguns quizzes nas matérias para que a IA possa analisar
            seu desempenho.
          </div>
        </div>
      )}

      {/* Análise */}
      {!loading && !erro && analise && analise.total_tentativas > 0 && (
        <>
          {/* Resumo */}
          <div
            className="grid gap-3 mb-7"
            style={{ gridTemplateColumns: isMobile ? '1fr' : 'repeat(3,1fr)' }}
          >
            <div className="quiz-rec-card bg-white border border-gray-200 rounded-xl p-4">
              <div className="text-[11px] text-gray-400 uppercase tracking-[0.5px] mb-1.5">
                Tentativas analisadas
              </div>
              <div
                className="text-[28px] font-bold text-blue-600"
                style={{ fontFamily: "'Sora', sans-serif" }}
              >
                {analise.total_tentativas}
              </div>
            </div>
            <div className="quiz-rec-card bg-white border border-gray-200 rounded-xl p-4">
              <div className="text-[11px] text-gray-400 uppercase tracking-[0.5px] mb-1.5">
                Tópicos para revisar
              </div>
              <div
                className="text-[28px] font-bold text-amber-600"
                style={{ fontFamily: "'Sora', sans-serif" }}
              >
                {analise.topicos_fracos.length}
              </div>
            </div>
          </div>

          {analise.topicos_fracos.length === 0 && (
            <div className="text-center py-10 text-gray-400">
              <div className="text-[40px] mb-3">🏆</div>
              <div
                className="text-lg font-bold text-gray-800 mb-2"
                style={{ fontFamily: "'Sora', sans-serif" }}
              >
                Excelente desempenho!
              </div>
              <div className="text-sm">
                Não foram detectados tópicos com dificuldade significativa.
                Continue assim!
              </div>
            </div>
          )}

          {analise.topicos_fracos.length > 0 && (
            <>
              <div
                className="text-[15px] font-bold text-gray-800 mb-3.5"
                style={{ fontFamily: "'Sora', sans-serif" }}
              >
                Tópicos que precisam de revisão
              </div>
              <div className="flex flex-col gap-3">
                {analise.topicos_fracos.map((t, i) => {
                  const info = getCorTaxa(t.taxa_erro)
                  const carregando = gerando === t.topico_id
                  return (
                    <div
                      key={t.topico_id}
                      className="quiz-rec-card bg-white border border-gray-200 rounded-[14px] p-[18px]"
                      style={{
                        boxShadow: C.shadow,
                        borderLeft: `4px solid ${info.cor}`
                      }}
                    >
                      <div className="flex items-start gap-3.5">
                        <div
                          className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold shrink-0"
                          style={{ background: info.bg, color: info.cor }}
                        >
                          {i + 1}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <span
                              className="text-[15px] font-bold text-gray-800"
                              style={{ fontFamily: "'Sora', sans-serif" }}
                            >
                              {t.topico}
                            </span>
                            <span
                              className="text-[11px] font-semibold py-[2px] px-2 rounded-full"
                              style={{ background: info.bg, color: info.cor }}
                            >
                              {info.label}
                            </span>
                          </div>
                          <div className="text-xs text-gray-600 mb-2.5">
                            {t.materia} · Nível {t.nivel}/5 ·{' '}
                            {t.total_respondidas} questões respondidas
                          </div>
                          <div className="flex items-center gap-2.5 mb-3">
                            <div className="flex-1 h-2 bg-gray-100 rounded">
                              <div
                                className="h-full rounded transition-[width] duration-500"
                                style={{
                                  width: `${t.taxa_erro}%`,
                                  background: info.cor
                                }}
                              />
                            </div>
                            <div
                              className="text-sm font-bold min-w-[50px]"
                              style={{ color: info.cor }}
                            >
                              {t.taxa_erro}% erros
                            </div>
                          </div>
                          <button
                            onClick={() => gerarQuiz(t)}
                            disabled={carregando}
                            className="py-2 px-[18px] border-none rounded-lg bg-blue-600 text-white text-[13px] font-semibold flex items-center gap-1.5"
                            style={{
                              cursor: carregando ? 'not-allowed' : 'pointer',
                              opacity: carregando ? 0.7 : 1
                            }}
                          >
                            {carregando ? (
                              <>⏳ Gerando quiz...</>
                            ) : (
                              <>✨ Gerar quiz</>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>

              <div
                className="mt-5 px-[18px] py-[14px] rounded-xl"
                style={{
                  background: C.purpleLight,
                  border: `1px solid ${C.purpleLight}`
                }}
              >
                <div className="flex gap-2.5 items-start">
                  <span className="text-lg">🤖</span>
                  <div>
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 600,
                        color: C.purple,
                        marginBottom: 2
                      }}
                    >
                      Como funciona
                    </div>
                    <div className="text-xs text-purple-900">
                      A IA analisa seus erros e gera 5 questões personalizadas
                      para cada tópico com dificuldade. Cada quiz é único e
                      focado nos conceitos que você mais erra.
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </>
      )}
    </div>
  )
}
