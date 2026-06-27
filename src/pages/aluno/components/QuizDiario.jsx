// pages/aluno/components/QuizDiario.jsx
import { useQuizDiario } from '../hooks/useQuizDiario'

export default function QuizDiario({ onDashboardUpdate }) {
  const {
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
  } = useQuizDiario(onDashboardUpdate)

  // Banner disponível / loading
  if ((loadingQuiz || quizDisponivel) && !mostrarQuiz) {
    return (
      <div
        className="rounded-2xl px-6 py-5 mb-6 flex items-center justify-between"
        style={{ background: 'linear-gradient(135deg, #1251c0, #4b8aff)' }}
      >
        <div>
          <div
            className="text-base font-bold text-white"
            style={{ fontFamily: "'Sora', sans-serif" }}
          >
            Quiz diário disponível
          </div>
          <div
            className="text-[13px] mt-1"
            style={{ color: 'rgba(255,255,255,0.75)' }}
          >
            {loadingQuiz
              ? 'Preparando seu quiz…'
              : quizDiario
                ? `${quizDiario.topico_nome}${quizDiario.taxa_erro_pct ? ` · ${quizDiario.taxa_erro_pct}% de erro recente` : ' · Pratique seus conhecimentos'}`
                : 'Pratique seus conhecimentos · Questões disponíveis'}
          </div>
        </div>
        <button
          onClick={iniciarQuiz}
          disabled={loadingQuiz}
          className="py-2.5 px-[22px] bg-white text-blue-600 border-none rounded-[10px] font-bold text-sm whitespace-nowrap"
          style={{
            cursor: loadingQuiz ? 'not-allowed' : 'pointer',
            opacity: loadingQuiz ? 0.7 : 1,
            fontFamily: "'Sora', sans-serif"
          }}
        >
          {loadingQuiz ? 'Carregando…' : 'Iniciar quiz →'}
        </button>
      </div>
    )
  }

  // Mensagem de quiz já feito ou erro
  if (!loadingQuiz && !quizDisponivel && quizErro && !mostrarQuiz) {
    return (
      <div
        className="rounded-2xl px-6 py-4 mb-6 text-[13px]"
        style={{
          background: quizErro.includes('amanhã') ? '#f0fdf4' : '#fff7ed',
          border: `1px solid ${quizErro.includes('amanhã') ? '#86efac' : '#fdba74'}`,
          color: quizErro.includes('amanhã') ? '#166534' : '#9a3412'
        }}
      >
        {quizErro.includes('amanhã') ? '✅' : '⚠️'} {quizErro}
      </div>
    )
  }

  // Quiz inline
  if (mostrarQuiz && quizDiario) {
    return (
      <div className="bg-white border border-gray-200 rounded-2xl p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <div
              style={{
                fontFamily: "'Sora',sans-serif",
                fontSize: 16,
                fontWeight: 700,
                color: '#1e293b'
              }}
            >
              🗓️ Quiz diário — {quizDiario.topico_nome}
            </div>
            <div className="text-xs text-gray-400 mt-0.5">
              {quizDiario.questoes.length} questões ·{' '}
              {quizDiario.taxa_erro_pct
                ? `Tópico com ${quizDiario.taxa_erro_pct}% de erro recente`
                : 'Pratique seus conhecimentos'}
            </div>
          </div>
          {!quizEnviado && (
            <div className="text-xs text-gray-400">
              {Object.keys(quizRespostas).length}/{quizDiario.questoes.length}{' '}
              respondidas
            </div>
          )}
        </div>

        {quizEnviado && quizResultado ? (
          <ResultadoQuiz resultado={quizResultado} onFechar={fecharQuiz} />
        ) : (
          <QuestoesQuiz
            questoes={quizDiario.questoes}
            respostas={quizRespostas}
            onSelecionar={selecionarAlt}
            onSubmeter={submeterQuizDiario}
          />
        )}
      </div>
    )
  }

  return null
}

function ResultadoQuiz({ resultado, onFechar }) {
  return (
    <div>
      <div className="text-center py-4 pb-5">
        <div className="text-[40px] mb-2">
          {resultado.pontuacao >= 60 ? '🎉' : '📚'}
        </div>
        <div
          className="text-xl font-bold text-gray-800"
          style={{ fontFamily: "'Sora', sans-serif" }}
        >
          {resultado.acertos}/{resultado.total} corretas · {resultado.pontuacao}
          %
        </div>
        <div className="text-[13px] text-gray-500 mt-1">
          {resultado.pontuacao >= 75
            ? 'Excelente! Continue assim 🚀'
            : resultado.pontuacao >= 50
              ? 'Bom trabalho! Revise os erros 📖'
              : 'Continue praticando! Use a Revisão Inteligente ✨'}
        </div>
      </div>
      <div className="flex flex-col gap-2 mb-4">
        {resultado.detalhes.map((d, i) => (
          <div
            key={i}
            className="px-[14px] py-[10px] rounded-[10px]"
            style={{
              background: d.acertou ? '#dcfce7' : '#fee2e2',
              border: `1px solid ${d.acertou ? '#86efac' : '#fecaca'}`,
              borderLeft: `4px solid ${d.acertou ? '#16a34a' : '#dc2626'}`
            }}
          >
            <div className="text-xs font-semibold text-gray-800 mb-1">
              {i + 1}. {d.enunciado}
            </div>
            {d.acertou ? (
              <div className="text-[11px] text-green-600">✓ Correto!</div>
            ) : (
              <div className="text-[11px] text-red-600">
                ✗ Você: "{d.textoEscolhido}" · ✓ Correto: "{d.textoCorreto}"
              </div>
            )}
          </div>
        ))}
      </div>
      <button
        onClick={onFechar}
        className="w-full py-2.5 bg-blue-600 text-white border-none rounded-[10px] text-sm font-semibold cursor-pointer"
      >
        Fechar · Volta amanhã ✓
      </button>
    </div>
  )
}

function QuestoesQuiz({ questoes, respostas, onSelecionar, onSubmeter }) {
  const respondidas = Object.keys(respostas).length
  return (
    <div>
      <div className="flex flex-col gap-3 mb-4">
        {questoes.map((q, idx) => (
          <div
            key={q.id}
            className="quiz-question-card rounded-[10px] p-[14px]"
            style={{
              border: `1px solid ${respostas[q.id] ? '#bfdbfe' : 'var(--border-color, #e2e8f0)'}`
            }}
          >
            <div className="text-[13px] font-semibold text-gray-800 mb-2.5">
              {idx + 1}. {q.enunciado}
            </div>
            {q.imagem_url && (
              <div
                style={{
                  marginBottom: 10,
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
            <div className="flex flex-col gap-1.5">
              {q.alternativas.map(a => {
                const sel = respostas[q.id] === a.id
                return (
                  <div
                    key={a.id}
                    onClick={() => onSelecionar(q.id, a.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '8px 12px',
                      borderRadius: 8,
                      cursor: 'pointer',
                      border: `1.5px solid ${sel ? '#1a6cf6' : 'var(--border-color, #e2e8f0)'}`,
                      background: sel
                        ? '#eff6ff'
                        : 'var(--surface-bg, #f8fafc)',
                      transition: 'all .15s'
                    }}
                  >
                    <div
                      style={{
                        width: 16,
                        height: 16,
                        borderRadius: '50%',
                        flexShrink: 0,
                        border: `2px solid ${sel ? '#1a6cf6' : '#cbd5e1'}`,
                        background: sel ? '#1a6cf6' : 'transparent'
                      }}
                    />
                    <span className="text-xs text-gray-700">{a.texto}</span>
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>
      <button
        onClick={onSubmeter}
        disabled={respondidas === 0}
        className="w-full py-[11px] bg-blue-600 text-white border-none rounded-[10px] text-sm font-semibold"
        style={{
          cursor: respondidas === 0 ? 'not-allowed' : 'pointer',
          opacity: respondidas === 0 ? 0.6 : 1
        }}
      >
        Enviar respostas →
      </button>
    </div>
  )
}
