// pages/professor/components/TabTurmas.jsx
import { useState, useEffect, useCallback, useRef } from 'react'
import {
  Toast,
  Badge,
  Loader,
  ModalBase,
  FieldB,
  InputB,
  TextareaB,
  BtnB
} from '../../../components/ui/index'
import { useToast } from '../../../hooks/useToast'
import { uploadQuestaoImagem } from '../../../services/uploadService'
import {
  listarTurmasProfessor,
  listarAlunosVinculados,
  criarTurma,
  editarTurma,
  deletarTurma,
  adicionarAlunoTurma,
  removerAlunoTurma,
  criarQuizTurma,
  editarQuizTurma,
  deletarQuizTurma,
  criarQuestaoTurma,
  editarQuestaoTurma,
  deletarQuestaoTurma
} from '../../../services/dataService'

const C = {
  purple: '#7c3aed',
  purpleLight: '#ede9fe',
  green: '#16a34a',
  border: '#e2e8f0',
  white: '#fff',
  textLight: '#94a3b8',
  textMid: '#475569',
  bg: '#f8fafc',
  shadow: '0 1px 4px rgba(0,0,0,0.07)'
}

// ── Upload de imagem ──────────────────────────────────────────────────────────
function ImageUploader({ value, onChange }) {
  const inputRef = useRef(null)
  const [uploading, setUploading] = useState(false)
  const [erro, setErro] = useState('')

  const handleFile = async e => {
    const file = e.target.files?.[0]
    if (!file) return
    if (
      !['image/jpeg', 'image/png', 'image/gif', 'image/webp'].includes(
        file.type
      )
    ) {
      setErro('Use JPEG, PNG, GIF ou WebP.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setErro('Máximo 5 MB.')
      return
    }
    setErro('')
    setUploading(true)
    try {
      const res = await uploadQuestaoImagem(file)
      onChange(res.url)
    } catch {
      setErro('Erro ao enviar imagem. Tente novamente.')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div>
      <div
        style={{
          fontSize: 13,
          fontWeight: 500,
          color: '#374151',
          marginBottom: 6
        }}
      >
        Imagem da questão{' '}
        <span style={{ fontWeight: 400, color: '#9ca3af' }}>(opcional)</span>
      </div>
      {value ? (
        <div
          style={{
            position: 'relative',
            borderRadius: 10,
            overflow: 'hidden',
            border: `1px solid ${C.border}`,
            background: '#f8fafc'
          }}
        >
          <img
            src={value}
            alt="Preview"
            style={{
              width: '100%',
              maxHeight: 180,
              objectFit: 'contain',
              padding: 8,
              display: 'block'
            }}
          />
          <button
            onClick={() => {
              onChange(null)
              if (inputRef.current) inputRef.current.value = ''
            }}
            style={{
              position: 'absolute',
              top: 8,
              right: 8,
              width: 26,
              height: 26,
              borderRadius: '50%',
              background: '#ef4444',
              color: '#fff',
              border: 'none',
              cursor: 'pointer',
              fontSize: 13,
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            ✕
          </button>
        </div>
      ) : (
        <div
          onClick={() => !uploading && inputRef.current?.click()}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            padding: '20px 16px',
            borderRadius: 10,
            border: `2px dashed ${uploading ? C.purple : C.border}`,
            background: uploading ? '#f5f3ff' : '#f8fafc',
            cursor: uploading ? 'wait' : 'pointer',
            transition: 'all .2s'
          }}
        >
          {uploading ? (
            <>
              <div
                style={{
                  width: 22,
                  height: 22,
                  border: `2px solid ${C.purple}`,
                  borderTopColor: 'transparent',
                  borderRadius: '50%',
                  animation: 'spin .7s linear infinite'
                }}
              />
              <span style={{ fontSize: 12, color: C.purple, fontWeight: 500 }}>
                Enviando...
              </span>
            </>
          ) : (
            <>
              <span style={{ fontSize: 24 }}>🖼️</span>
              <span style={{ fontSize: 12, color: '#6b7280', fontWeight: 500 }}>
                Clique para adicionar imagem
              </span>
              <span style={{ fontSize: 11, color: '#9ca3af' }}>
                JPEG, PNG, GIF, WebP · máx 5 MB
              </span>
            </>
          )}
        </div>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/gif,image/webp"
        style={{ display: 'none' }}
        onChange={handleFile}
      />
      {erro && (
        <div style={{ marginTop: 6, fontSize: 12, color: '#ef4444' }}>
          {erro}
        </div>
      )}
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )
}

// ── Modais de formulário ──────────────────────────────────────────────────────
function ModalTurma({ turma, onSave, onClose }) {
  const [nome, setNome] = useState(turma?.nome ?? '')
  const [descricao, setDescricao] = useState(turma?.descricao ?? '')
  return (
    <ModalBase title={turma ? 'Editar turma' : 'Nova turma'} onClose={onClose}>
      <FieldB label="Nome da turma *">
        <InputB
          value={nome}
          onChange={setNome}
          placeholder="Ex: Turma A — 2026/1"
        />
      </FieldB>
      <FieldB label="Descrição">
        <TextareaB
          value={descricao}
          onChange={setDescricao}
          placeholder="Descrição opcional..."
        />
      </FieldB>
      <div className="flex gap-2.5 justify-end mt-2">
        <BtnB variant="ghost" onClick={onClose}>
          Cancelar
        </BtnB>
        <BtnB
          onClick={() =>
            onSave({ nome: nome.trim(), descricao: descricao || null })
          }
          disabled={!nome.trim()}
        >
          {turma ? 'Salvar' : 'Criar turma'}
        </BtnB>
      </div>
    </ModalBase>
  )
}

function ModalQuizTurma({ quiz, onSave, onClose }) {
  const [titulo, setTitulo] = useState(quiz?.titulo ?? '')
  const [descricao, setDescricao] = useState(quiz?.descricao ?? '')
  const [tempo, setTempo] = useState(quiz?.tempo_limite_seg ?? '')
  return (
    <ModalBase title={quiz ? 'Editar quiz' : 'Novo quiz'} onClose={onClose}>
      <FieldB label="Título *">
        <InputB
          value={titulo}
          onChange={setTitulo}
          placeholder="Ex: Avaliação 1"
        />
      </FieldB>
      <FieldB label="Descrição">
        <TextareaB
          value={descricao}
          onChange={setDescricao}
          placeholder="Instruções..."
        />
      </FieldB>
      <FieldB label="Tempo limite (segundos)" hint="Vazio = sem limite">
        <InputB
          value={tempo}
          onChange={setTempo}
          type="number"
          placeholder="Ex: 1800"
        />
      </FieldB>
      <div className="flex gap-2.5 justify-end mt-2">
        <BtnB variant="ghost" onClick={onClose}>
          Cancelar
        </BtnB>
        <BtnB
          onClick={() =>
            onSave({
              titulo: titulo.trim(),
              descricao: descricao || null,
              tempo_limite_seg: tempo ? Number(tempo) : null,
              ativo: true
            })
          }
          disabled={!titulo.trim()}
        >
          {quiz ? 'Salvar' : 'Criar quiz'}
        </BtnB>
      </div>
    </ModalBase>
  )
}

function ModalQuestaoTurma({ questao, onSave, onClose }) {
  const [enunciado, setEnunciado] = useState(questao?.enunciado ?? '')
  const [tipo, setTipo] = useState(questao?.tipo ?? 'multipla_escolha')
  const [pontos, setPontos] = useState(questao?.pontos ?? 1)
  const [imagemUrl, setImagemUrl] = useState(questao?.imagem_url ?? null)
  const [alts, setAlts] = useState(
    questao?.alternativas?.length
      ? questao.alternativas.map(a => ({
          texto: a.texto,
          correta: a.correta,
          explicacao: a.explicacao ?? ''
        }))
      : [
          { texto: '', correta: true, explicacao: '' },
          { texto: '', correta: false, explicacao: '' },
          { texto: '', correta: false, explicacao: '' },
          { texto: '', correta: false, explicacao: '' }
        ]
  )

  const marcarOk = i =>
    setAlts(p => p.map((a, idx) => ({ ...a, correta: idx === i })))
  const setAlt = (i, f, v) =>
    setAlts(p => p.map((a, idx) => (idx === i ? { ...a, [f]: v } : a)))

  const submit = () => {
    if (!enunciado.trim()) return
    onSave({
      enunciado: enunciado.trim(),
      tipo,
      pontos: Number(pontos),
      imagem_url: imagemUrl || null,
      alternativas: alts
        .filter(a => a.texto.trim())
        .map(a => ({
          texto: a.texto.trim(),
          correta: a.correta,
          explicacao: a.explicacao || null
        }))
    })
  }

  const altsRender =
    tipo === 'verdadeiro_falso'
      ? [
          { texto: 'Verdadeiro', correta: alts[0]?.correta ?? true },
          { texto: 'Falso', correta: alts[1]?.correta ?? false }
        ]
      : alts

  return (
    <ModalBase
      title={questao ? 'Editar questão' : 'Nova questão'}
      onClose={onClose}
      width={600}
    >
      <FieldB label="Enunciado *">
        <TextareaB
          value={enunciado}
          onChange={setEnunciado}
          rows={3}
          placeholder="Pergunta..."
        />
      </FieldB>
      <ImageUploader value={imagemUrl} onChange={setImagemUrl} />
      <div className="grid grid-cols-2 gap-3">
        <FieldB label="Tipo">
          <select
            value={tipo}
            onChange={e => setTipo(e.target.value)}
            className="w-full py-[9px] px-3 border-[1.5px] border-gray-200 rounded-lg text-[13px]"
          >
            <option value="multipla_escolha">Múltipla escolha</option>
            <option value="verdadeiro_falso">Verdadeiro / Falso</option>
          </select>
        </FieldB>
        <FieldB label="Pontos">
          <InputB
            value={pontos}
            onChange={setPontos}
            type="number"
            placeholder="1"
          />
        </FieldB>
      </div>
      <FieldB
        label="Alternativas"
        hint="Clique no círculo para marcar a correta"
      >
        <div className="flex flex-col gap-2">
          {altsRender.map((alt, i) => (
            <div key={i} className="flex gap-2 items-center">
              <button
                onClick={() => marcarOk(i)}
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: '50%',
                  flexShrink: 0,
                  border: `2px solid ${alt.correta ? C.green : C.border}`,
                  background: alt.correta ? C.green : C.white,
                  cursor: 'pointer'
                }}
              />
              {tipo === 'verdadeiro_falso' ? (
                <div className="flex-1 py-[9px] px-3 border-[1.5px] border-gray-200 rounded-lg text-[13px] bg-gray-50">
                  {alt.texto}
                </div>
              ) : (
                <InputB
                  value={alt.texto}
                  onChange={v => setAlt(i, 'texto', v)}
                  placeholder={`Alternativa ${String.fromCharCode(65 + i)}`}
                />
              )}
              {tipo === 'multipla_escolha' && alts.length > 2 && (
                <button
                  onClick={() => setAlts(p => p.filter((_, idx) => idx !== i))}
                  className="bg-transparent border-none text-gray-400 cursor-pointer text-lg"
                >
                  ×
                </button>
              )}
            </div>
          ))}
        </div>
        {tipo === 'multipla_escolha' && alts.length < 6 && (
          <button
            onClick={() =>
              setAlts(p => [
                ...p,
                { texto: '', correta: false, explicacao: '' }
              ])
            }
            style={{
              marginTop: 8,
              padding: '5px 12px',
              border: `1px solid ${C.border}`,
              borderRadius: 8,
              background: 'none',
              fontSize: 12,
              cursor: 'pointer',
              color: C.textMid
            }}
          >
            + Alternativa
          </button>
        )}
      </FieldB>
      <div className="flex gap-2.5 justify-end mt-2">
        <BtnB variant="ghost" onClick={onClose}>
          Cancelar
        </BtnB>
        <BtnB onClick={submit} disabled={!enunciado.trim()}>
          {questao ? 'Salvar' : 'Criar questão'}
        </BtnB>
      </div>
    </ModalBase>
  )
}

// ── Componente principal ──────────────────────────────────────────────────────
export default function TabTurmas({ show }) {
  const { toast, show: showToast } = useToast()
  const [turmas, setTurmas] = useState([])
  const [alunosVinculados, setAlunosVinculados] = useState([])
  const [loading, setLoading] = useState(true)
  const [turmaAberta, setTurmaAberta] = useState(null)
  const [quizAberto, setQuizAberto] = useState(null)
  const [modal, setModal] = useState(null)
  const [editTarget, setEditTarget] = useState(null)

  const carregar = useCallback(async () => {
    try {
      const [t, a] = await Promise.all([
        listarTurmasProfessor(),
        listarAlunosVinculados()
      ])
      setTurmas(t)
      setAlunosVinculados(a)
    } catch {
      showToast('Erro ao carregar turmas', 'error')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (show) carregar()
  }, [show, carregar])

  const openModal = (type, target = null) => {
    setModal(type)
    setEditTarget(target)
  }
  const closeModal = () => {
    setModal(null)
    setEditTarget(null)
  }

  // CRUD Turma
  const salvarTurma = async body => {
    try {
      const r = editTarget
        ? await editarTurma(editTarget.id, body)
        : await criarTurma(body)
      setTurmas(p =>
        editTarget ? p.map(t => (t.id === r.id ? r : t)) : [...p, r]
      )
      if (turmaAberta?.id === r.id) setTurmaAberta(r)
      showToast(editTarget ? 'Turma atualizada!' : 'Turma criada!')
      closeModal()
    } catch (e) {
      showToast(e?.detail || 'Erro ao salvar turma', 'error')
    }
  }

  const excluirTurma = async t => {
    if (!confirm(`Excluir turma "${t.nome}"?`)) return
    try {
      await deletarTurma(t.id)
      setTurmas(p => p.filter(x => x.id !== t.id))
      if (turmaAberta?.id === t.id) setTurmaAberta(null)
      showToast('Turma excluída.')
    } catch (e) {
      showToast(e?.detail || 'Erro', 'error')
    }
  }

  // Alunos
  const addAluno = async (turmaId, alunoId) => {
    try {
      await adicionarAlunoTurma(turmaId, alunoId)
      const alunoObj = alunosVinculados.find(a => a.id === alunoId)
      const updated = {
        ...turmaAberta,
        alunos: [
          ...(turmaAberta.alunos || []),
          {
            id: String(Date.now()),
            aluno_id: alunoId,
            aluno: alunoObj || null,
            criado_em: new Date().toISOString()
          }
        ]
      }
      setTurmaAberta(updated)
      setTurmas(p => p.map(t => (t.id === turmaId ? updated : t)))
      showToast('Aluno adicionado!')
    } catch (e) {
      showToast(e?.detail || 'Erro', 'error')
    }
  }

  const remAluno = async (turmaId, alunoId) => {
    if (!confirm('Remover este aluno da turma?')) return
    try {
      await removerAlunoTurma(turmaId, alunoId)
      const updated = {
        ...turmaAberta,
        alunos: turmaAberta.alunos.filter(a => a.aluno_id !== alunoId)
      }
      setTurmaAberta(updated)
      setTurmas(p => p.map(t => (t.id === turmaId ? updated : t)))
      showToast('Aluno removido.')
    } catch (e) {
      showToast(e?.detail || 'Erro', 'error')
    }
  }

  // CRUD Quiz
  const salvarQuiz = async body => {
    try {
      const r = editTarget
        ? await editarQuizTurma(editTarget.id, body)
        : await criarQuizTurma(turmaAberta.id, body)
      r.questoes = r.questoes ?? editTarget?.questoes ?? []
      const updated = {
        ...turmaAberta,
        quizzes: editTarget
          ? turmaAberta.quizzes.map(q => (q.id === r.id ? r : q))
          : [...(turmaAberta.quizzes || []), r]
      }
      setTurmaAberta(updated)
      setTurmas(p => p.map(t => (t.id === turmaAberta.id ? updated : t)))
      showToast(editTarget ? 'Quiz atualizado!' : 'Quiz criado!')
      closeModal()
    } catch (e) {
      showToast(e?.detail || 'Erro', 'error')
    }
  }

  const excluirQuiz = async quiz => {
    if (!confirm(`Excluir quiz "${quiz.titulo}"?`)) return
    try {
      await deletarQuizTurma(quiz.id)
      const updated = {
        ...turmaAberta,
        quizzes: turmaAberta.quizzes.filter(q => q.id !== quiz.id)
      }
      if (quizAberto?.id === quiz.id) setQuizAberto(null)
      setTurmaAberta(updated)
      setTurmas(p => p.map(t => (t.id === turmaAberta.id ? updated : t)))
      showToast('Quiz excluído.')
    } catch (e) {
      showToast(e?.detail || 'Erro', 'error')
    }
  }

  // CRUD Questão
  const salvarQuestao = async body => {
    try {
      const r = editTarget
        ? await editarQuestaoTurma(editTarget.id, body)
        : await criarQuestaoTurma(quizAberto.id, body)
      r.alternativas = r.alternativas ?? body.alternativas
      const quizUp = {
        ...quizAberto,
        questoes: editTarget
          ? quizAberto.questoes.map(q => (q.id === r.id ? r : q))
          : [...(quizAberto.questoes || []), r]
      }
      setQuizAberto(quizUp)
      const turmaUp = {
        ...turmaAberta,
        quizzes: turmaAberta.quizzes.map(q => (q.id === quizUp.id ? quizUp : q))
      }
      setTurmaAberta(turmaUp)
      setTurmas(p => p.map(t => (t.id === turmaAberta.id ? turmaUp : t)))
      showToast(editTarget ? 'Questão atualizada!' : 'Questão criada!')
      closeModal()
    } catch (e) {
      showToast(e?.detail || 'Erro', 'error')
    }
  }

  const excluirQuestao = async q => {
    if (!confirm('Excluir esta questão?')) return
    try {
      await deletarQuestaoTurma(q.id)
      const quizUp = {
        ...quizAberto,
        questoes: quizAberto.questoes.filter(x => x.id !== q.id)
      }
      setQuizAberto(quizUp)
      setTurmaAberta(prev => ({
        ...prev,
        quizzes: prev.quizzes.map(qz => (qz.id === quizUp.id ? quizUp : qz))
      }))
      showToast('Questão excluída.')
    } catch (e) {
      showToast(e?.detail || 'Erro', 'error')
    }
  }

  const alunosDisponiveis = turmaAberta
    ? alunosVinculados.filter(
        a => !(turmaAberta.alunos || []).some(ta => ta.aluno_id === a.id)
      )
    : []

  if (loading) return <Loader />

  // Nível 3: questões do quiz
  if (turmaAberta && quizAberto)
    return (
      <div>
        <button
          onClick={() => setQuizAberto(null)}
          className="bg-transparent border-none text-purple-700 cursor-pointer text-[13px] font-semibold p-0 mb-3 block"
        >
          ← Voltar para {turmaAberta.nome}
        </button>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3
              className="text-base font-bold text-gray-800 m-0"
              style={{ fontFamily: "'Sora',sans-serif" }}
            >
              {quizAberto.titulo}
            </h3>
            <div className="text-xs text-gray-400 mt-0.5">
              {(quizAberto.questoes || []).length} questões
            </div>
          </div>
          <BtnB onClick={() => openModal('questao')}>+ Nova questão</BtnB>
        </div>
        {(quizAberto.questoes || []).length === 0 && (
          <div className="text-center py-12 text-gray-400">
            <div className="text-[32px] mb-2">❓</div>
            <div className="text-sm">Nenhuma questão ainda.</div>
          </div>
        )}
        <div className="flex flex-col gap-3">
          {(quizAberto.questoes || []).map((q, idx) => (
            <div
              key={q.id}
              className="bg-white border border-gray-200 rounded-xl px-[18px] py-[14px]"
            >
              <div className="flex justify-between items-start gap-3">
                <div className="flex-1">
                  <div className="flex gap-2 mb-1.5">
                    <span className="text-[11px] font-bold text-gray-400">
                      Q{idx + 1}
                    </span>
                    <Badge label={q.tipo.replace('_', ' ')} color="#1a6cf6" />
                    <Badge
                      label={`${q.pontos} pt${q.pontos > 1 ? 's' : ''}`}
                      color="#8b5cf6"
                    />
                  </div>
                  <div className="text-sm font-medium text-gray-800 mb-2">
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
                  <div className="flex flex-col gap-1">
                    {(q.alternativas || []).map((a, ai) => (
                      <div key={ai} className="flex items-center gap-2">
                        <span
                          className="w-4 h-4 rounded-full shrink-0"
                          style={{ background: a.correta ? C.green : C.border }}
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
                </div>
                <div className="flex gap-1.5 shrink-0">
                  <BtnB
                    small
                    variant="ghost"
                    onClick={() => openModal('questao', q)}
                  >
                    ✏️
                  </BtnB>
                  <BtnB
                    small
                    variant="danger"
                    onClick={() => excluirQuestao(q)}
                  >
                    🗑️
                  </BtnB>
                </div>
              </div>
            </div>
          ))}
        </div>
        {modal === 'questao' && (
          <ModalQuestaoTurma
            questao={editTarget}
            onSave={salvarQuestao}
            onClose={closeModal}
          />
        )}
        <Toast msg={toast.msg} type={toast.type} />
      </div>
    )

  // Nível 2: detalhe da turma
  if (turmaAberta)
    return (
      <div>
        <button
          onClick={() => {
            setTurmaAberta(null)
            setQuizAberto(null)
          }}
          style={{
            background: 'none',
            border: 'none',
            color: C.purple,
            cursor: 'pointer',
            fontSize: 13,
            fontWeight: 600,
            padding: 0,
            marginBottom: 8,
            display: 'block'
          }}
        >
          ← Voltar para turmas
        </button>
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2
              className="text-lg font-bold text-gray-800 m-0"
              style={{ fontFamily: "'Sora',sans-serif" }}
            >
              {turmaAberta.nome}
            </h2>
            {turmaAberta.descricao && (
              <p className="text-[13px] text-gray-400 mt-1 mb-0">
                {turmaAberta.descricao}
              </p>
            )}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-5">
          {/* Alunos */}
          <div className="bg-white border border-gray-200 rounded-[14px] p-[18px]">
            <div
              className="font-bold text-sm text-gray-800 mb-3.5"
              style={{ fontFamily: "'Sora',sans-serif" }}
            >
              👥 Alunos ({(turmaAberta.alunos || []).length})
            </div>
            {(turmaAberta.alunos || []).map((ta, i) => {
              const nome = ta.aluno?.nome || ta.aluno?.email || '—'
              return (
                <div
                  key={i}
                  className="flex items-center gap-2.5 py-2"
                  style={{
                    borderBottom:
                      i < turmaAberta.alunos.length - 1
                        ? '1px solid #e2e8f0'
                        : 'none'
                  }}
                >
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold"
                    style={{ background: C.purpleLight, color: C.purple }}
                  >
                    {nome.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <div className="text-[13px] font-medium text-gray-800">
                      {nome}
                    </div>
                    <div className="text-[11px] text-gray-400">
                      {ta.aluno?.email}
                    </div>
                  </div>
                  <button
                    onClick={() => remAluno(turmaAberta.id, ta.aluno_id)}
                    className="bg-transparent border border-red-200 rounded-md py-[3px] px-2 text-[11px] text-red-600 cursor-pointer"
                  >
                    Remover
                  </button>
                </div>
              )
            })}
            {(turmaAberta.alunos || []).length === 0 && (
              <div className="text-[13px] text-gray-400 text-center py-4">
                Nenhum aluno ainda.
              </div>
            )}
            {alunosDisponiveis.length > 0 && (
              <div className="mt-3.5">
                <div className="text-[12px] font-semibold text-gray-500 mb-2 uppercase tracking-[.4px]">
                  Adicionar aluno
                </div>
                <div className="flex flex-col gap-1.5">
                  {alunosDisponiveis.map((a, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between px-[10px] py-1.5 rounded-lg bg-gray-50 border border-gray-200"
                    >
                      <div>
                        <div className="text-[13px] font-medium text-gray-800">
                          {a.nome || a.email}
                        </div>
                        <div className="text-[11px] text-gray-400">
                          {a.email}
                        </div>
                      </div>
                      <button
                        onClick={() => addAluno(turmaAberta.id, a.id)}
                        className="bg-green-600 border-none rounded-md py-1 px-[10px] text-[11px] text-white font-semibold cursor-pointer"
                      >
                        + Adicionar
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          {/* Quizzes */}
          <div className="bg-white border border-gray-200 rounded-[14px] p-[18px]">
            <div className="flex items-center justify-between mb-3.5">
              <div
                className="font-bold text-sm text-gray-800"
                style={{ fontFamily: "'Sora',sans-serif" }}
              >
                📝 Quizzes ({(turmaAberta.quizzes || []).length})
              </div>
              <BtnB small onClick={() => openModal('quiz')}>
                + Novo
              </BtnB>
            </div>
            {(turmaAberta.quizzes || []).length === 0 && (
              <div className="text-[13px] text-gray-400 text-center py-4">
                Nenhum quiz ainda.
              </div>
            )}
            {(turmaAberta.quizzes || []).map((q, i) => (
              <div
                key={i}
                className="px-3 py-[10px] rounded-[10px] bg-gray-50 border border-gray-200 mb-2 flex items-center gap-2.5"
              >
                <div className="flex-1">
                  <div className="text-[13px] font-semibold text-gray-800">
                    {q.titulo}
                  </div>
                  <div className="flex gap-1.5 mt-[3px]">
                    <Badge
                      label={`${(q.questoes || []).length} questões`}
                      color={C.purple}
                    />
                    {q.tempo_limite_seg && (
                      <Badge label={`${q.tempo_limite_seg}s`} color="#d97706" />
                    )}
                  </div>
                </div>
                <BtnB small variant="ghost" onClick={() => setQuizAberto(q)}>
                  Ver questões
                </BtnB>
                <BtnB
                  small
                  variant="ghost"
                  onClick={() => openModal('quiz', q)}
                >
                  ✏️
                </BtnB>
                <BtnB small variant="danger" onClick={() => excluirQuiz(q)}>
                  🗑️
                </BtnB>
              </div>
            ))}
          </div>
        </div>
        {modal === 'quiz' && (
          <ModalQuizTurma
            quiz={editTarget}
            onSave={salvarQuiz}
            onClose={closeModal}
          />
        )}
        <Toast msg={toast.msg} type={toast.type} />
      </div>
    )

  // Nível 0: lista de turmas
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2
          className="text-lg font-bold text-gray-800 m-0"
          style={{ fontFamily: "'Sora',sans-serif" }}
        >
          Minhas Turmas
        </h2>
        <BtnB onClick={() => openModal('turma')}>+ Nova turma</BtnB>
      </div>
      <div
        className="grid gap-3.5"
        style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))' }}
      >
        {turmas.length === 0 && (
          <div className="col-span-full text-center py-12 text-gray-400">
            <div className="text-[40px] mb-2">🏫</div>
            <div className="text-sm">
              Nenhuma turma ainda. Clique em "+ Nova turma".
            </div>
          </div>
        )}
        {turmas.map(t => (
          <div
            key={t.id}
            className="bg-white border border-gray-200 rounded-[14px] p-[18px]"
            style={{ boxShadow: C.shadow }}
          >
            <div className="flex items-start justify-between mb-2.5">
              <div
                className="font-bold text-[15px] text-gray-800"
                style={{ fontFamily: "'Sora',sans-serif" }}
              >
                {t.nome}
              </div>
              <div className="flex gap-1.5">
                <BtnB
                  small
                  variant="ghost"
                  onClick={() => openModal('turma', t)}
                >
                  ✏️
                </BtnB>
                <BtnB small variant="danger" onClick={() => excluirTurma(t)}>
                  🗑️
                </BtnB>
              </div>
            </div>
            {t.descricao && (
              <div className="text-xs text-gray-400 mb-2.5">{t.descricao}</div>
            )}
            <div className="flex gap-2 mb-3.5">
              <Badge
                label={`${(t.alunos || []).length} aluno${(t.alunos || []).length !== 1 ? 's' : ''}`}
                color="#1a6cf6"
              />
              <Badge
                label={`${(t.quizzes || []).length} quiz${(t.quizzes || []).length !== 1 ? 'zes' : ''}`}
                color={C.purple}
              />
            </div>
            <button
              onClick={() => {
                setTurmaAberta(t)
                setQuizAberto(null)
              }}
              className="w-full py-2 border-none rounded-lg font-semibold text-[13px] cursor-pointer"
              style={{ background: C.purpleLight, color: C.purple }}
            >
              Abrir turma →
            </button>
          </div>
        ))}
      </div>
      {modal === 'turma' && (
        <ModalTurma
          turma={editTarget}
          onSave={salvarTurma}
          onClose={closeModal}
        />
      )}
      <Toast msg={toast.msg} type={toast.type} />
    </div>
  )
}
