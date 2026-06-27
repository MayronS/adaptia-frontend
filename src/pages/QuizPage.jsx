import { useState, useEffect, useRef } from 'react'

const QUIZ_DATA = [
  {
    id: 1,
    subject: 'Matemática',
    question: 'Qual é o valor de x na equação x² - 5x + 6 = 0?',
    options: [
      'x = 2 e x = 3',
      'x = 1 e x = 6',
      'x = -2 e x = -3',
      'x = 0 e x = 5'
    ],
    correct: 0,
    explanation: 'Fatorando: (x-2)(x-3) = 0, portanto x = 2 ou x = 3.'
  },
  {
    id: 2,
    subject: 'Física',
    question:
      'Um objeto é lançado verticalmente para cima com velocidade inicial de 20 m/s. Qual é a altura máxima atingida? (g = 10 m/s²)',
    options: ['10 m', '20 m', '40 m', '80 m'],
    correct: 1,
    explanation: 'h = v²/2g = (20²)/(2×10) = 400/20 = 20 m.'
  },
  {
    id: 3,
    subject: 'Química',
    question:
      'Na reação de combustão completa do metano (CH₄), quais são os produtos formados?',
    options: ['CO + H₂', 'CO₂ + H₂O', 'C + H₂O', 'CO₂ + H₂'],
    correct: 1,
    explanation: 'CH₄ + 2O₂ → CO₂ + 2H₂O. Combustão completa gera CO₂ e H₂O.'
  },
  {
    id: 4,
    subject: 'Português',
    question: 'Em qual alternativa há emprego correto da crase?',
    options: [
      'Fui à Paris nas férias.',
      'Ela dedicou o livro à sua mãe.',
      'Vou à comprar pão.',
      'Refiro-me à ele diretamente.'
    ],
    correct: 1,
    explanation:
      "Crase ocorre antes de substantivo feminino + artigo. 'à sua mãe' = a + a mãe."
  },
  {
    id: 5,
    subject: 'Matemática',
    question: 'Qual é a derivada de f(x) = 3x³ - 2x² + 5x - 1?',
    options: ['9x² - 4x + 5', '9x² - 2x + 5', '3x² - 4x + 5', '9x³ - 4x + 5'],
    correct: 0,
    explanation: "f'(x) = 3·3x² - 2·2x + 5 = 9x² - 4x + 5."
  }
]

const TOTAL_TIME = 60
const LETTERS = ['A', 'B', 'C', 'D']

export default function QuizPage({ user, onBack }) {
  const [current, setCurrent] = useState(0)
  const [selected, setSelected] = useState(null)
  const [answers, setAnswers] = useState([])
  const [showFeedback, setShowFeedback] = useState(false)
  const [finished, setFinished] = useState(false)
  const [timeLeft, setTimeLeft] = useState(TOTAL_TIME)
  const [showReview, setShowReview] = useState(false)
  const timerRef = useRef(null)

  useEffect(() => {
    if (!finished) {
      timerRef.current = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 1) {
            clearInterval(timerRef.current)
            setFinished(true)
            return 0
          }
          return t - 1
        })
      }, 1000)
    }
    return () => clearInterval(timerRef.current)
  }, [finished])

  const q = QUIZ_DATA[current]
  const score = answers.filter(a => a.correct).length
  const pct = Math.round((score / QUIZ_DATA.length) * 100)

  const timerColor =
    timeLeft > 30
      ? 'text-green-600'
      : timeLeft > 10
        ? 'text-amber-600'
        : 'text-red-600'
  const timerBg =
    timeLeft > 30
      ? 'bg-green-100'
      : timeLeft > 10
        ? 'bg-amber-100'
        : 'bg-red-100'
  const scoreColor = pct >= 80 ? '#16a34a' : pct >= 60 ? '#d97706' : '#dc2626'

  const handleSelect = idx => {
    if (showFeedback) return
    setSelected(idx)
    setShowFeedback(true)
    clearInterval(timerRef.current)
    setAnswers(prev => [
      ...prev,
      { qid: q.id, chosen: idx, correct: idx === q.correct }
    ])
  }

  const handleNext = () => {
    if (current + 1 >= QUIZ_DATA.length) {
      setFinished(true)
    } else {
      setCurrent(c => c + 1)
      setSelected(null)
      setShowFeedback(false)
      setTimeLeft(TOTAL_TIME)
      timerRef.current = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 1) {
            clearInterval(timerRef.current)
            return 0
          }
          return t - 1
        })
      }, 1000)
    }
  }

  const getOptionClass = idx => {
    const base =
      'quiz-alt w-full py-3.5 px-[18px] border-[1.5px] rounded-xl bg-white text-left text-sm text-gray-700 cursor-pointer transition-all flex items-center gap-3'
    if (!showFeedback)
      return selected === idx
        ? `${base} border-blue-600 bg-blue-50`
        : `${base} border-gray-200`
    if (idx === q.correct) return `${base} border-green-500 bg-green-50`
    if (idx === selected) return `${base} border-red-500 bg-red-50`
    return `${base} border-gray-200 opacity-50`
  }

  const getLetterClass = idx => {
    const base =
      'w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 transition-all'
    if (!showFeedback)
      return selected === idx
        ? `${base} bg-blue-600 text-white`
        : `${base} bg-gray-100 text-gray-500`
    if (idx === q.correct) return `${base} bg-green-600 text-white`
    if (idx === selected) return `${base} bg-red-600 text-white`
    return `${base} bg-gray-100 text-gray-500`
  }

  const resultEmoji = pct >= 80 ? '🏆' : pct >= 60 ? '👍' : '📚'
  const resultMsg =
    pct >= 80
      ? 'Excelente desempenho!'
      : pct >= 60
        ? 'Bom trabalho!'
        : 'Continue praticando!'

  if (finished) {
    return (
      <div className="min-h-screen bg-gray-50 font-sans flex flex-col">
        <div className="quiz-header bg-white border-b border-gray-200 px-6 h-14 flex items-center justify-between">
          <div className="font-sora text-lg font-bold text-blue-600">
            AdaptIA
          </div>
          <button
            onClick={onBack}
            className="px-3.5 py-1.5 border border-gray-200 rounded-lg bg-white text-sm text-gray-600 cursor-pointer"
          >
            ← Voltar ao painel
          </button>
        </div>
        <div className="flex-1 flex flex-col items-center px-4 py-8">
          <div className="w-full max-w-[560px] bg-white rounded-[24px] border border-gray-200 p-10 text-center animate-scale">
            <div className="text-[56px] mb-4">{resultEmoji}</div>
            <div className="font-sora text-[26px] font-bold text-gray-800 mb-2">
              {resultMsg}
            </div>
            <div className="text-[15px] text-gray-500 mb-8">
              Quiz de {QUIZ_DATA[0].subject} concluído
            </div>

            <div
              className="w-[120px] h-[120px] rounded-full border-[6px] flex flex-col items-center justify-center mx-auto mb-7"
              style={{ borderColor: scoreColor }}
            >
              <div
                className="font-sora text-[32px] font-bold leading-none"
                style={{ color: scoreColor }}
              >
                {pct}%
              </div>
              <div className="text-[11px] text-gray-400 mt-0.5">pontuação</div>
            </div>

            <div className="grid grid-cols-3 gap-3 mb-7">
              {[
                { n: score, l: 'Corretas' },
                { n: QUIZ_DATA.length - score, l: 'Erradas' },
                { n: QUIZ_DATA.length, l: 'Total' }
              ].map((s, i) => (
                <div
                  key={i}
                  className="py-3.5 px-2 bg-gray-50 rounded-xl text-center"
                >
                  <div className="font-sora text-xl font-bold text-gray-800">
                    {s.n}
                  </div>
                  <div className="text-[11px] text-gray-400 mt-0.5">{s.l}</div>
                </div>
              ))}
            </div>

            {showReview && (
              <div className="mb-6 text-left">
                {answers.map((a, i) => (
                  <div
                    key={i}
                    className={`px-4 py-3.5 rounded-[10px] mb-2 text-[13px] ${a.correct ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}
                  >
                    <strong>
                      {a.correct ? '✅' : '❌'} Questão {i + 1}:
                    </strong>{' '}
                    {QUIZ_DATA[i].question.slice(0, 60)}...
                    {!a.correct && (
                      <div className="mt-1 text-xs text-gray-500">
                        💡 {QUIZ_DATA[i].explanation}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="flex gap-2.5 justify-center flex-wrap">
              <button
                onClick={() => setShowReview(r => !r)}
                className="py-[11px] px-[22px] border-[1.5px] border-gray-200 rounded-[10px] bg-white text-sm font-medium text-gray-600 cursor-pointer"
              >
                {showReview ? 'Ocultar revisão' : 'Ver revisão'}
              </button>
              <button
                onClick={onBack}
                className="py-[11px] px-[22px] border-[1.5px] border-gray-200 rounded-[10px] bg-white text-sm font-medium text-gray-600 cursor-pointer"
              >
                Voltar ao painel
              </button>
              <button
                onClick={() => {
                  setCurrent(0)
                  setSelected(null)
                  setAnswers([])
                  setShowFeedback(false)
                  setFinished(false)
                  setTimeLeft(TOTAL_TIME)
                  setShowReview(false)
                }}
                className="py-[11px] px-[22px] border-none rounded-[10px] text-sm font-semibold text-white cursor-pointer font-sora"
                style={{
                  background: 'linear-gradient(135deg,#1a6cf6,#4b8aff)'
                }}
              >
                Tentar novamente
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans flex flex-col">
      <div className="quiz-header bg-white border-b border-gray-200 px-6 h-14 flex items-center justify-between">
        <div className="font-sora text-lg font-bold text-blue-600">AdaptIA</div>
        <div className="flex items-center gap-3">
          <div
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-semibold font-sora ${timerBg} ${timerColor}`}
          >
            ⏱ {timeLeft}s
          </div>
          <button
            onClick={onBack}
            className="px-3.5 py-1.5 border border-gray-200 rounded-lg bg-white text-sm text-gray-600 cursor-pointer"
          >
            ✕ Sair do quiz
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center px-4 py-8">
        <div className="w-full max-w-[680px] mb-8">
          <div className="flex justify-between text-[13px] text-gray-500 mb-2">
            <span>
              Questão {current + 1} de {QUIZ_DATA.length}
            </span>
            <span>{score} corretas até agora</span>
          </div>
          <div className="h-1.5 bg-gray-200 rounded overflow-hidden">
            <div
              className="h-full rounded bg-blue-600 transition-all duration-400"
              style={{ width: `${(current / QUIZ_DATA.length) * 100}%` }}
            />
          </div>
        </div>

        <div
          className="quiz-question-card w-full max-w-[680px] bg-white rounded-[20px] border border-gray-200 p-8 animate-slide"
          key={current}
        >
          <span className="inline-block py-1 px-3 rounded-full text-xs font-semibold bg-blue-100 text-blue-600 mb-4">
            {q.subject}
          </span>
          <div className="font-sora text-[18px] font-semibold text-gray-800 leading-snug mb-6">
            {q.question}
          </div>

          <div className="flex flex-col gap-2.5">
            {q.options.map((opt, idx) => (
              <button
                key={idx}
                className={getOptionClass(idx)}
                onClick={() => handleSelect(idx)}
              >
                <div className={getLetterClass(idx)}>{LETTERS[idx]}</div>
                <span>{opt}</span>
              </button>
            ))}
          </div>

          {showFeedback && (
            <>
              <div
                className={`mt-5 px-[18px] py-3.5 rounded-xl text-sm leading-relaxed animate-fade ${selected === q.correct ? 'bg-green-100 border border-green-300 text-green-800' : 'bg-red-100 border border-red-300 text-red-800'}`}
              >
                {selected === q.correct ? '✅ Correto! ' : '❌ Incorreto. '}
                {q.explanation}
              </div>
              <div className="flex justify-end mt-4">
                <button
                  onClick={handleNext}
                  className="py-3 px-7 border-none rounded-[10px] text-[15px] font-semibold text-white cursor-pointer font-sora"
                  style={{
                    background: 'linear-gradient(135deg,#1a6cf6,#4b8aff)'
                  }}
                >
                  {current + 1 >= QUIZ_DATA.length
                    ? 'Ver resultado →'
                    : 'Próxima →'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
