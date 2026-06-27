// pages/admin/components/TabConteudo.jsx
import { useIsMobile } from '../../../hooks/useIsMobile'
import { Toast } from '../../../components/ui/index'
import { useAdminConteudo } from '../hooks/useAdminConteudo'
import {
  ModalMateria,
  ModalTopico,
  ModalQuiz,
  ModalQuestao
} from './ModaisConteudo'

const C = {
  blue: '#1a6cf6',
  blueLight: '#eff6ff',
  green: '#16a34a',
  border: '#e2e8f0',
  white: '#fff',
  textMid: '#475569',
  textLight: '#94a3b8',
  shadow: '0 1px 4px rgba(0,0,0,0.08)'
}

function Badge({ label, color = C.blue }) {
  return (
    <span
      className="text-[11px] font-semibold py-[2px] px-2 rounded-full"
      style={{
        background: color + '18',
        color,
        border: `1px solid ${color}30`
      }}
    >
      {label}
    </span>
  )
}

function Btn({ children, onClick, variant = 'primary', small, disabled }) {
  const styles = {
    primary: { background: C.blue, color: '#fff' },
    danger: { background: '#dc2626', color: '#fff' },
    ghost: {
      background: 'transparent',
      color: C.textMid,
      border: `1px solid ${C.border}`
    }
  }
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="border-none rounded-lg font-semibold inline-flex items-center gap-[5px]"
      style={{
        padding: small ? '5px 12px' : '9px 18px',
        fontSize: small ? 12 : 13,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.6 : 1,
        ...styles[variant]
      }}
    >
      {children}
    </button>
  )
}

export default function TabConteudo() {
  const isMobile = useIsMobile()
  const {
    materias,
    topicos,
    quizzes,
    questoes,
    materiaAtiva,
    topicoAtivo,
    quizAtivo,
    loadingMaterias,
    modal,
    editTarget,
    toast,
    openModal,
    closeModal,
    selecionarMateria,
    selecionarTopico,
    selecionarQuiz,
    onSaveMateria,
    deletarMateria,
    salvarTopico,
    deletarTopico,
    salvarQuiz,
    deletarQuiz,
    salvarQuestao,
    deletarQuestao
  } = useAdminConteudo()

  const colStyle = isMobile
    ? {
        width: '100%',
        background: C.white,
        borderBottom: `1px solid ${C.border}`,
        display: 'flex',
        flexDirection: 'column',
        maxHeight: 320,
        overflow: 'auto'
      }
    : {
        width: 260,
        flexShrink: 0,
        background: C.white,
        borderRight: `1px solid ${C.border}`,
        display: 'flex',
        flexDirection: 'column',
        height: 'calc(100vh - 56px)',
        overflow: 'auto'
      }

  const itemStyle = active => ({
    padding: '10px 16px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    background: active ? C.blueLight : 'transparent',
    borderLeft: `3px solid ${active ? C.blue : 'transparent'}`,
    transition: 'background .15s'
  })

  const ColHeader = ({ title, onAdd }) => (
    <div className="px-4 pt-3.5 pb-2.5 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-white z-10">
      <span className="text-xs font-bold text-gray-600 uppercase tracking-[0.5px]">
        {title}
      </span>
      {onAdd && (
        <Btn small onClick={onAdd}>
          + Nova
        </Btn>
      )}
    </div>
  )

  return (
    <>
      {isMobile && (
        <div className="flex border-b border-gray-200 bg-white overflow-x-auto px-2">
          {['Matérias', 'Tópicos', 'Quizzes', 'Questões'].map((label, i) => {
            const active =
              (!materiaAtiva && i === 0) ||
              (materiaAtiva && !topicoAtivo && i === 1) ||
              (topicoAtivo && !quizAtivo && i === 2) ||
              (quizAtivo && i === 3)
            return (
              <button
                key={i}
                className="py-2.5 px-3.5 border-none bg-transparent cursor-pointer text-[13px] whitespace-nowrap"
                style={{
                  fontWeight: active ? 700 : 400,
                  color: active ? C.blue : '#64748b',
                  borderBottom: `2px solid ${active ? C.blue : 'transparent'}`
                }}
              >
                {label}
              </button>
            )
          })}
        </div>
      )}

      <div
        className="flex"
        style={{ flexDirection: isMobile ? 'column' : 'row' }}
      >
        {/* Col 1 — Matérias */}
        <div
          className="bg-white border-gray-200 flex flex-col overflow-auto"
          style={colStyle}
        >
          <ColHeader title="Matérias" onAdd={() => openModal('materia')} />
          {loadingMaterias && (
            <div className="p-4 text-gray-400 text-[13px]">Carregando...</div>
          )}
          {materias.map(m => (
            <div
              key={m.id}
              style={itemStyle(materiaAtiva?.id === m.id)}
              onClick={() => selecionarMateria(m)}
            >
              <div className="flex items-center gap-2 overflow-hidden">
                <span className="text-lg">{m.icone || '📚'}</span>
                <span className="text-[13px] font-medium text-gray-800 overflow-hidden text-ellipsis whitespace-nowrap">
                  {m.nome}
                </span>
              </div>
              <div
                className="flex gap-1 shrink-0"
                onClick={e => e.stopPropagation()}
              >
                <Btn
                  small
                  variant="ghost"
                  onClick={() => openModal('materia', m)}
                >
                  ✏️
                </Btn>
                <Btn small variant="danger" onClick={() => deletarMateria(m)}>
                  🗑️
                </Btn>
              </div>
            </div>
          ))}
          {!loadingMaterias && materias.length === 0 && (
            <div className="p-4 text-gray-400 text-[13px] text-center">
              Nenhuma matéria.
              <br />
              Clique em "+ Nova".
            </div>
          )}
        </div>

        {/* Col 2 — Tópicos */}
        <div
          className="bg-white border-gray-200 flex flex-col overflow-auto"
          style={colStyle}
        >
          <ColHeader
            title={materiaAtiva ? `Tópicos — ${materiaAtiva.nome}` : 'Tópicos'}
            onAdd={materiaAtiva ? () => openModal('topico') : null}
          />
          {!materiaAtiva && (
            <div className="p-4 text-gray-400 text-[13px] text-center">
              ← Selecione uma matéria
            </div>
          )}
          {topicos.map(t => (
            <div
              key={t.id}
              style={itemStyle(topicoAtivo?.id === t.id)}
              onClick={() => selecionarTopico(t)}
            >
              <div className="overflow-hidden">
                <div className="text-[13px] font-medium text-gray-800 overflow-hidden text-ellipsis whitespace-nowrap">
                  {t.titulo}
                </div>
                <div className="flex gap-1.5 mt-[3px]">
                  <Badge
                    label={`Nível ${t.nivel_dificuldade}`}
                    color="#f97316"
                  />
                  {t.prerequisito_id && (
                    <Badge label="Pré-req." color={C.textLight} />
                  )}
                </div>
              </div>
              <div
                className="flex gap-1 shrink-0"
                onClick={e => e.stopPropagation()}
              >
                <Btn
                  small
                  variant="ghost"
                  onClick={() => openModal('topico', t)}
                >
                  ✏️
                </Btn>
                <Btn small variant="danger" onClick={() => deletarTopico(t)}>
                  🗑️
                </Btn>
              </div>
            </div>
          ))}
        </div>

        {/* Col 3 — Quizzes */}
        <div
          className="bg-white border-gray-200 flex flex-col overflow-auto"
          style={colStyle}
        >
          <ColHeader
            title={topicoAtivo ? `Quizzes — ${topicoAtivo.titulo}` : 'Quizzes'}
            onAdd={topicoAtivo ? () => openModal('quiz') : null}
          />
          {!topicoAtivo && (
            <div className="p-4 text-gray-400 text-[13px] text-center">
              ← Selecione um tópico
            </div>
          )}
          {quizzes.map(q => (
            <div
              key={q.id}
              style={itemStyle(quizAtivo?.id === q.id)}
              onClick={() => selecionarQuiz(q)}
            >
              <div className="overflow-hidden">
                <div className="text-[13px] font-medium text-gray-800 overflow-hidden text-ellipsis whitespace-nowrap">
                  {q.titulo}
                </div>
                <div className="flex gap-1.5 mt-[3px]">
                  <Badge
                    label={`${(q.questoes ?? []).length} questões`}
                    color={C.blue}
                  />
                  {q.questoes_por_tentativa && (
                    <Badge
                      label={`${q.questoes_por_tentativa}/tent.`}
                      color={C.green}
                    />
                  )}
                  {q.tempo_limite_seg && (
                    <Badge label={`${q.tempo_limite_seg}s`} color="#8b5cf6" />
                  )}
                </div>
              </div>
              <div
                className="flex gap-1 shrink-0"
                onClick={e => e.stopPropagation()}
              >
                <Btn small variant="ghost" onClick={() => openModal('quiz', q)}>
                  ✏️
                </Btn>
                <Btn small variant="danger" onClick={() => deletarQuiz(q)}>
                  🗑️
                </Btn>
              </div>
            </div>
          ))}
        </div>

        {/* Col 4 — Questões */}
        <div
          className="flex-1 flex flex-col overflow-auto"
          style={{ height: isMobile ? 'auto' : 'calc(100vh - 56px)' }}
        >
          <div className="px-5 pt-3.5 pb-2.5 border-b border-gray-200 flex items-center justify-between sticky top-0 bg-gray-50 z-10">
            <span className="text-xs font-bold text-gray-600 uppercase tracking-[0.5px]">
              {quizAtivo ? `Questões — ${quizAtivo.titulo}` : 'Questões'}
            </span>
            {quizAtivo && (
              <Btn onClick={() => openModal('questao')}>+ Nova questão</Btn>
            )}
          </div>

          {!quizAtivo && (
            <div className="flex-1 flex items-center justify-center flex-col gap-3 text-gray-400">
              <div className="text-[40px]">📝</div>
              <div
                className="text-base font-bold text-gray-800"
                style={{ fontFamily: "'Sora', sans-serif" }}
              >
                Selecione um quiz
              </div>
              <div className="text-[13px]">
                para ver e gerenciar suas questões
              </div>
            </div>
          )}

          <div className="px-5 py-4 flex flex-col gap-3">
            {questoes.map((q, idx) => (
              <div
                key={q.id}
                className="bg-white rounded-xl px-[18px] py-4 border border-gray-200"
                style={{ boxShadow: C.shadow }}
              >
                <div className="flex justify-between items-start gap-3">
                  <div className="flex-1">
                    <div className="flex gap-2 items-center mb-2">
                      <span className="text-[11px] font-bold text-gray-400">
                        Q{idx + 1}
                      </span>
                      <Badge label={q.tipo.replace('_', ' ')} color={C.blue} />
                      <Badge
                        label={`${q.pontos} pt${q.pontos > 1 ? 's' : ''}`}
                        color="#8b5cf6"
                      />
                    </div>
                    <div className="text-sm text-gray-800 font-medium mb-2.5">
                      {q.enunciado}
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
                            maxHeight: 160,
                            objectFit: 'contain',
                            padding: 6,
                            display: 'block'
                          }}
                        />
                      </div>
                    )}
                    {q.alternativas?.length > 0 && (
                      <div className="flex flex-col gap-[5px]">
                        {q.alternativas.map((a, ai) => (
                          <div key={ai} className="flex items-center gap-2">
                            <span
                              className="w-[18px] h-[18px] rounded-full shrink-0 inline-block"
                              style={{
                                background: a.correta ? C.green : C.border
                              }}
                            />
                            <span
                              className="text-[13px]"
                              style={{
                                color: a.correta ? C.green : C.textMid,
                                fontWeight: a.correta ? 600 : 400
                              }}
                            >
                              {a.texto}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex gap-1.5 shrink-0">
                    <Btn
                      small
                      variant="ghost"
                      onClick={() => openModal('questao', q)}
                    >
                      ✏️ Editar
                    </Btn>
                    <Btn
                      small
                      variant="danger"
                      onClick={() => deletarQuestao(q)}
                    >
                      🗑️
                    </Btn>
                  </div>
                </div>
              </div>
            ))}
            {quizAtivo && questoes.length === 0 && (
              <div className="text-center py-8 text-gray-400">
                <div className="text-[32px] mb-2">❓</div>
                <div className="text-sm">
                  Nenhuma questão ainda. Clique em "+ Nova questão".
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {modal === 'materia' && (
        <ModalMateria
          materia={editTarget}
          onSave={onSaveMateria}
          onClose={closeModal}
        />
      )}
      {modal === 'topico' && (
        <ModalTopico
          topico={editTarget}
          topicos={topicos}
          onSave={salvarTopico}
          onClose={closeModal}
        />
      )}
      {modal === 'quiz' && (
        <ModalQuiz quiz={editTarget} onSave={salvarQuiz} onClose={closeModal} />
      )}
      {modal === 'questao' && (
        <ModalQuestao
          questao={editTarget}
          onSave={salvarQuestao}
          onClose={closeModal}
        />
      )}
      <Toast msg={toast.msg} type={toast.type} />
    </>
  )
}
