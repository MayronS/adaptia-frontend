// pages/professor/components/TabMaterias.jsx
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
  getMateriasProf,
  criarMateriaProf,
  editarMateriaProf,
  deletarMateriaProf,
  getTopicosProf,
  criarTopicoProf,
  editarTopicoProf,
  deletarTopicoProf,
  getQuizzesProf,
  criarQuizProf,
  editarQuizProf,
  deletarQuizProf,
  criarQuestaoProf,
  editarQuestaoProf,
  deletarQuestaoProf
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
  amber: '#d97706',
  shadow: '0 1px 4px rgba(0,0,0,0.07)'
}
const EMOJIS = [
  '📚',
  '🔬',
  '🧮',
  '🌍',
  '🎨',
  '🏛️',
  '💻',
  '⚗️',
  '🧬',
  '🎭',
  '📐',
  '🌱',
  '🔭',
  '📝',
  '🏆'
]
const CORES = [
  '#ef4444',
  '#f97316',
  '#eab308',
  '#22c55e',
  '#14b8a6',
  '#3b82f6',
  '#8b5cf6',
  '#ec4899',
  '#64748b',
  '#0ea5e9'
]
const AREAS = [
  'Exatas',
  'Humanas',
  'Biológicas',
  'Tecnologia',
  'Jurídico',
  'Saúde',
  'Negócios',
  'Linguagens',
  'Geral'
]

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
    <div style={{ marginBottom: 16 }}>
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
            border: '1px solid #e2e8f0',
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
              fontWeight: 700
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
            padding: '18px 16px',
            borderRadius: 10,
            border: `2px dashed ${uploading ? C.purple : C.border}`,
            background: uploading ? C.purpleLight : '#f8fafc',
            cursor: uploading ? 'wait' : 'pointer'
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
              <span style={{ fontSize: 22 }}>🖼️</span>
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

function ModalMateria({ materia, onSave, onClose }) {
  const [nome, setNome] = useState(materia?.nome ?? '')
  const [descricao, setDescricao] = useState(materia?.descricao ?? '')
  const [icone, setIcone] = useState(materia?.icone ?? '📚')
  const [cor, setCor] = useState(materia?.cor ?? '#3b82f6')
  const [area, setArea] = useState(materia?.area ?? 'Geral')
  const [loading, setLoading] = useState(false)

  const submit = async () => {
    if (!nome.trim()) return
    setLoading(true)
    try {
      await onSave({
        nome: nome.trim(),
        descricao: descricao || null,
        icone,
        cor,
        area: area || 'Geral',
        ordem: materia?.ordem ?? 0,
        ativo: true
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <ModalBase
      title={materia ? 'Editar matéria' : 'Nova matéria'}
      onClose={onClose}
    >
      <FieldB label="Nome *">
        <InputB value={nome} onChange={setNome} placeholder="Ex: Matemática" />
      </FieldB>
      <FieldB label="Descrição">
        <TextareaB
          value={descricao}
          onChange={setDescricao}
          placeholder="Descreva a matéria..."
        />
      </FieldB>
      <FieldB label="Área / Tema">
        <div className="flex flex-wrap gap-2">
          {AREAS.map(a => (
            <button
              key={a}
              onClick={() => setArea(a)}
              className="px-3 py-1.5 rounded-lg text-[12px] font-semibold cursor-pointer border-2"
              style={{
                borderColor: area === a ? C.purple : C.border,
                background: area === a ? C.purpleLight : C.white,
                color: area === a ? C.purple : C.textMid
              }}
            >
              {a}
            </button>
          ))}
        </div>
      </FieldB>
      <FieldB label="Ícone">
        <div className="flex flex-wrap gap-2">
          {EMOJIS.map(e => (
            <button
              key={e}
              onClick={() => setIcone(e)}
              className="w-9 h-9 rounded-lg text-lg flex items-center justify-center border-2 cursor-pointer"
              style={{
                borderColor: icone === e ? C.purple : C.border,
                background: icone === e ? C.purpleLight : C.white
              }}
            >
              {e}
            </button>
          ))}
        </div>
      </FieldB>
      <FieldB label="Cor">
        <div className="flex flex-wrap gap-2">
          {CORES.map(c => (
            <button
              key={c}
              onClick={() => setCor(c)}
              className="w-7 h-7 rounded-full border-2 cursor-pointer"
              style={{
                background: c,
                borderColor: cor === c ? '#1e293b' : 'transparent',
                outline: cor === c ? `2px solid ${c}` : 'none',
                outlineOffset: 2
              }}
            />
          ))}
        </div>
      </FieldB>
      <div className="flex gap-2.5 justify-end mt-2">
        <BtnB variant="ghost" onClick={onClose}>
          Cancelar
        </BtnB>
        <BtnB onClick={submit} disabled={loading || !nome.trim()}>
          {loading ? 'Salvando...' : materia ? 'Salvar' : 'Criar matéria'}
        </BtnB>
      </div>
    </ModalBase>
  )
}

function ModalTopico({ topico, onSave, onClose }) {
  const [titulo, setTitulo] = useState(topico?.titulo ?? '')
  const [descricao, setDescricao] = useState(topico?.descricao ?? '')
  const [nivel, setNivel] = useState(topico?.nivel_dificuldade ?? 1)
  const [loading, setLoading] = useState(false)

  const submit = async () => {
    if (!titulo.trim()) return
    setLoading(true)
    try {
      await onSave({
        titulo: titulo.trim(),
        descricao: descricao || null,
        nivel_dificuldade: Number(nivel),
        ordem: topico?.ordem ?? 0,
        ativo: true
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <ModalBase
      title={topico ? 'Editar tópico' : 'Novo tópico'}
      onClose={onClose}
    >
      <FieldB label="Título *">
        <InputB
          value={titulo}
          onChange={setTitulo}
          placeholder="Ex: Equações do 1º grau"
        />
      </FieldB>
      <FieldB label="Descrição">
        <TextareaB
          value={descricao}
          onChange={setDescricao}
          placeholder="Descreva o tópico..."
        />
      </FieldB>
      <FieldB label="Nível de dificuldade (1–5)">
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map(n => (
            <button
              key={n}
              onClick={() => setNivel(n)}
              className="w-9 h-9 rounded-lg border-2 text-sm font-bold cursor-pointer"
              style={{
                borderColor: nivel === n ? C.purple : C.border,
                background: nivel === n ? C.purpleLight : C.white,
                color: nivel === n ? C.purple : C.textMid
              }}
            >
              {n}
            </button>
          ))}
        </div>
      </FieldB>
      <div className="flex gap-2.5 justify-end mt-2">
        <BtnB variant="ghost" onClick={onClose}>
          Cancelar
        </BtnB>
        <BtnB onClick={submit} disabled={loading || !titulo.trim()}>
          {loading ? 'Salvando...' : topico ? 'Salvar' : 'Criar tópico'}
        </BtnB>
      </div>
    </ModalBase>
  )
}

function ModalQuiz({ quiz, onSave, onClose }) {
  const [titulo, setTitulo] = useState(quiz?.titulo ?? '')
  const [descricao, setDescricao] = useState(quiz?.descricao ?? '')
  const [tempo, setTempo] = useState(quiz?.tempo_limite_seg ?? '')
  const [loading, setLoading] = useState(false)
  const submit = async () => {
    if (!titulo.trim()) return
    setLoading(true)
    try {
      await onSave({
        titulo: titulo.trim(),
        descricao: descricao || null,
        tempo_limite_seg: tempo ? Number(tempo) : null,
        ativo: true
      })
    } finally {
      setLoading(false)
    }
  }
  return (
    <ModalBase title={quiz ? 'Editar quiz' : 'Novo quiz'} onClose={onClose}>
      <FieldB label="Título *">
        <InputB
          value={titulo}
          onChange={setTitulo}
          placeholder="Ex: Quiz 1 — Fundamentos"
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
        <BtnB onClick={submit} disabled={loading || !titulo.trim()}>
          {loading ? 'Salvando...' : quiz ? 'Salvar' : 'Criar quiz'}
        </BtnB>
      </div>
    </ModalBase>
  )
}

function ModalQuestao({ questao, onSave, onClose }) {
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

  const submit = async () => {
    if (!enunciado.trim()) return
    await onSave({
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
            <div key={i} className="flex gap-2 items-start">
              <button
                onClick={() => marcarOk(i)}
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: '50%',
                  flexShrink: 0,
                  marginTop: 9,
                  border: `2px solid ${alt.correta ? C.green : C.border}`,
                  background: alt.correta ? C.green : C.white,
                  cursor: 'pointer'
                }}
              />
              <div className="flex-1 flex flex-col gap-1.5">
                {tipo === 'verdadeiro_falso' ? (
                  <div className="py-[9px] px-3 border-[1.5px] border-gray-200 rounded-lg text-[13px] bg-gray-50">
                    {alt.texto}
                  </div>
                ) : (
                  <InputB
                    value={alt.texto}
                    onChange={v => setAlt(i, 'texto', v)}
                    placeholder={`Alternativa ${String.fromCharCode(65 + i)}`}
                  />
                )}
                <input
                  value={alt.explicacao ?? ''}
                  onChange={e => setAlt(i, 'explicacao', e.target.value)}
                  placeholder={
                    alt.correta
                      ? '💡 Por que está correta? (opcional)'
                      : '💡 Por que está errada? (opcional)'
                  }
                  className="w-full py-2 px-[10px] rounded-md text-[12px] text-gray-700 outline-none box-border"
                  style={{
                    border: `1.5px solid ${alt.correta ? '#86efac' : '#e2e8f0'}`,
                    background: alt.correta ? '#f0fdf4' : '#f8fafc',
                    borderLeft: `3px solid ${alt.correta ? C.green : '#cbd5e1'}`
                  }}
                />
              </div>
              {tipo === 'multipla_escolha' && alts.length > 2 && (
                <button
                  onClick={() => setAlts(p => p.filter((_, idx) => idx !== i))}
                  className="bg-transparent border-none text-gray-400 cursor-pointer text-lg mt-1.5"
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
export default function TabMaterias({ show, user }) {
  const { toast, show: showToast } = useToast()
  const [materias, setMaterias] = useState([])
  const [loading, setLoading] = useState(true)
  const [materiaAberta, setMateriaAberta] = useState(null)
  const [topicoAberto, setTopicoAberto] = useState(null)
  const [quizAberto, setQuizAberto] = useState(null)
  const [modal, setModal] = useState(null)
  const [editTarget, setEditTarget] = useState(null)

  const ehMinha = m => m?.criado_por_id != null && m?.criado_por_id === user?.id
  const openModal = (type, target = null) => {
    setModal(type)
    setEditTarget(target)
  }
  const closeModal = () => {
    setModal(null)
    setEditTarget(null)
  }

  const carregar = useCallback(async () => {
    try {
      const data = await getMateriasProf()
      setMaterias(data)
    } catch {
      showToast('Erro ao carregar matérias', 'error')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (show) carregar()
  }, [show, carregar])

  const abrirMateria = async m => {
    setMateriaAberta({ ...m, topicos: null })
    setTopicoAberto(null)
    setQuizAberto(null)
    try {
      const topicos = await getTopicosProf(m.id)
      setMateriaAberta(p => (p ? { ...p, topicos } : null))
    } catch {
      showToast('Erro ao carregar tópicos', 'error')
    }
  }

  const abrirTopico = async t => {
    setTopicoAberto({ ...t, quizzes: null })
    setQuizAberto(null)
    if (!ehMinha(materiaAberta)) return
    try {
      const quizzes = await getQuizzesProf(t.id)
      setTopicoAberto(p => (p ? { ...p, quizzes } : null))
    } catch {
      showToast('Erro ao carregar quizzes', 'error')
    }
  }

  // CRUD Matéria
  const salvarMateria = async body => {
    try {
      const r = editTarget
        ? await editarMateriaProf(editTarget.id, body)
        : await criarMateriaProf(body)
      setMaterias(p =>
        editTarget ? p.map(m => (m.id === r.id ? r : m)) : [...p, r]
      )
      showToast(editTarget ? 'Matéria atualizada!' : 'Matéria criada!')
      closeModal()
    } catch (e) {
      showToast(e?.detail || 'Erro ao salvar matéria', 'error')
    }
  }
  const excluirMateria = async m => {
    if (!confirm(`Excluir matéria "${m.nome}"?`)) return
    try {
      await deletarMateriaProf(m.id)
      setMaterias(p => p.filter(x => x.id !== m.id))
      showToast('Matéria excluída.')
    } catch (e) {
      showToast(e?.detail || 'Erro', 'error')
    }
  }

  // CRUD Tópico
  const salvarTopico = async body => {
    try {
      const r = editTarget
        ? await editarTopicoProf(editTarget.id, body)
        : await criarTopicoProf(materiaAberta.id, body)
      setMateriaAberta(p => ({
        ...p,
        topicos: editTarget
          ? p.topicos.map(t => (t.id === r.id ? r : t))
          : [...(p.topicos || []), r]
      }))
      showToast(editTarget ? 'Tópico atualizado!' : 'Tópico criado!')
      closeModal()
    } catch (e) {
      showToast(e?.detail || 'Erro ao salvar tópico', 'error')
    }
  }
  const excluirTopico = async t => {
    if (!confirm(`Excluir tópico "${t.titulo}"?`)) return
    try {
      await deletarTopicoProf(t.id)
      setMateriaAberta(p => ({
        ...p,
        topicos: p.topicos.filter(x => x.id !== t.id)
      }))
      if (topicoAberto?.id === t.id) {
        setTopicoAberto(null)
        setQuizAberto(null)
      }
      showToast('Tópico excluído.')
    } catch (e) {
      showToast(e?.detail || 'Erro', 'error')
    }
  }

  // CRUD Quiz
  const salvarQuiz = async body => {
    try {
      const r = editTarget
        ? await editarQuizProf(editTarget.id, body)
        : await criarQuizProf(topicoAberto.id, body)
      r.questoes = r.questoes ?? editTarget?.questoes ?? []
      setTopicoAberto(p => ({
        ...p,
        quizzes: editTarget
          ? p.quizzes.map(q => (q.id === r.id ? r : q))
          : [...(p.quizzes || []), r]
      }))
      showToast(editTarget ? 'Quiz atualizado!' : 'Quiz criado!')
      closeModal()
    } catch (e) {
      showToast(e?.detail || 'Erro ao salvar quiz', 'error')
    }
  }
  const excluirQuiz = async q => {
    if (!confirm(`Excluir quiz "${q.titulo}"?`)) return
    try {
      await deletarQuizProf(q.id)
      setTopicoAberto(p => ({
        ...p,
        quizzes: p.quizzes.filter(x => x.id !== q.id)
      }))
      if (quizAberto?.id === q.id) setQuizAberto(null)
      showToast('Quiz excluído.')
    } catch (e) {
      showToast(e?.detail || 'Erro', 'error')
    }
  }

  // CRUD Questão
  const salvarQuestao = async body => {
    try {
      const r = editTarget
        ? await editarQuestaoProf(editTarget.id, body)
        : await criarQuestaoProf(quizAberto.id, body)
      r.alternativas = r.alternativas ?? body.alternativas
      const quizUp = {
        ...quizAberto,
        questoes: editTarget
          ? quizAberto.questoes.map(q => (q.id === r.id ? r : q))
          : [...(quizAberto.questoes || []), r]
      }
      setQuizAberto(quizUp)
      setTopicoAberto(p => ({
        ...p,
        quizzes: p.quizzes.map(q => (q.id === quizUp.id ? quizUp : q))
      }))
      showToast(editTarget ? 'Questão atualizada!' : 'Questão criada!')
      closeModal()
    } catch (e) {
      showToast(e?.detail || 'Erro ao salvar questão', 'error')
    }
  }
  const excluirQuestao = async q => {
    if (!confirm('Excluir esta questão?')) return
    try {
      await deletarQuestaoProf(q.id)
      const quizUp = {
        ...quizAberto,
        questoes: quizAberto.questoes.filter(x => x.id !== q.id)
      }
      setQuizAberto(quizUp)
      setTopicoAberto(p => ({
        ...p,
        quizzes: p.quizzes.map(qz => (qz.id === quizUp.id ? quizUp : qz))
      }))
      showToast('Questão excluída.')
    } catch (e) {
      showToast(e?.detail || 'Erro', 'error')
    }
  }

  const materiasMinhas = materias.filter(m => m.criado_por_id === user?.id)
  const materiasAdmin = materias.filter(m => !m.criado_por_id)

  const BreadCrumb = ({ items }) => (
    <div className="flex items-center gap-1 text-[13px] text-gray-400 mb-4">
      {items.map((item, i) => (
        <span key={i} className="flex items-center gap-1">
          {i > 0 && <span>›</span>}
          {item.onClick ? (
            <button
              onClick={item.onClick}
              className="bg-transparent border-none cursor-pointer text-purple-600 font-semibold p-0"
            >
              {item.label}
            </button>
          ) : (
            <span className="text-gray-800 font-semibold">{item.label}</span>
          )}
        </span>
      ))}
    </div>
  )

  const QuestaoCard = ({ q, idx }) => (
    <div className="bg-white border border-gray-200 rounded-xl px-[18px] py-[14px]">
      <div className="flex justify-between items-start gap-3">
        <div className="flex-1">
          <div className="flex gap-2 mb-1.5">
            <span className="text-[11px] font-bold text-gray-400">
              Q{idx + 1}
            </span>
            <Badge label={q.tipo.replace('_', ' ')} color="#1a6cf6" />
            <Badge
              label={`${q.pontos} pt${q.pontos > 1 ? 's' : ''}`}
              color={C.purple}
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
          <div className="flex flex-col gap-1.5">
            {(q.alternativas || []).map((a, ai) => (
              <div key={ai}>
                <div className="flex items-center gap-2">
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
                {a.explicacao && (
                  <div
                    className="ml-6 mt-0.5 text-[11px] px-2 py-1 rounded"
                    style={{
                      color: a.correta ? '#15803d' : '#64748b',
                      background: a.correta ? '#f0fdf4' : '#f8fafc',
                      borderLeft: `2px solid ${a.correta ? C.green : '#cbd5e1'}`
                    }}
                  >
                    💡 {a.explicacao}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
        <div className="flex gap-1.5 shrink-0">
          <BtnB small variant="ghost" onClick={() => openModal('questao', q)}>
            ✏️
          </BtnB>
          <BtnB small variant="danger" onClick={() => excluirQuestao(q)}>
            🗑️
          </BtnB>
        </div>
      </div>
    </div>
  )

  if (loading) return <Loader />

  // Nível 3: Questões
  if (materiaAberta && topicoAberto && quizAberto)
    return (
      <div>
        <BreadCrumb
          items={[
            {
              label: 'Matérias',
              onClick: () => {
                setMateriaAberta(null)
                setTopicoAberto(null)
                setQuizAberto(null)
              }
            },
            {
              label: materiaAberta.nome,
              onClick: () => {
                setTopicoAberto(null)
                setQuizAberto(null)
              }
            },
            { label: topicoAberto.titulo, onClick: () => setQuizAberto(null) },
            { label: quizAberto.titulo }
          ]}
        />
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
            <div className="text-4xl mb-2">❓</div>
            <div className="text-sm">Nenhuma questão ainda.</div>
          </div>
        )}
        <div className="flex flex-col gap-3">
          {(quizAberto.questoes || []).map((q, idx) => (
            <QuestaoCard key={q.id} q={q} idx={idx} />
          ))}
        </div>
        {modal === 'questao' && (
          <ModalQuestao
            questao={editTarget}
            onSave={salvarQuestao}
            onClose={closeModal}
          />
        )}
        <Toast msg={toast.msg} type={toast.type} />
      </div>
    )

  // Nível 2: Quizzes do tópico
  if (materiaAberta && topicoAberto) {
    const podeEditar = ehMinha(materiaAberta)
    return (
      <div>
        <BreadCrumb
          items={[
            {
              label: 'Matérias',
              onClick: () => {
                setMateriaAberta(null)
                setTopicoAberto(null)
              }
            },
            { label: materiaAberta.nome, onClick: () => setTopicoAberto(null) },
            { label: topicoAberto.titulo }
          ]}
        />
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3
              className="text-lg font-bold text-gray-800 m-0"
              style={{ fontFamily: "'Sora',sans-serif" }}
            >
              {topicoAberto.titulo}
            </h3>
            {topicoAberto.descricao && (
              <p className="text-[13px] text-gray-400 mt-0.5 mb-0">
                {topicoAberto.descricao}
              </p>
            )}
            <div className="flex gap-2 mt-1.5">
              <Badge
                label={`Nível ${topicoAberto.nivel_dificuldade}`}
                color={C.amber}
              />
              {podeEditar ? (
                <Badge label="Sua matéria" color={C.green} />
              ) : (
                <Badge label="Somente leitura" color={C.textLight} />
              )}
            </div>
          </div>
          {podeEditar && (
            <BtnB onClick={() => openModal('quiz')}>+ Novo quiz</BtnB>
          )}
        </div>
        {podeEditar && topicoAberto.quizzes === null && (
          <div className="text-center py-8 text-gray-400 text-sm">
            Carregando quizzes...
          </div>
        )}
        {!podeEditar && (
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-[13px] text-blue-700">
            ℹ️ Esta matéria foi criada pelo administrador. Somente visualização.
          </div>
        )}
        {podeEditar &&
          topicoAberto.quizzes !== null &&
          (topicoAberto.quizzes || []).length === 0 && (
            <div className="text-center py-12 text-gray-400">
              <div className="text-4xl mb-2">📝</div>
              <div className="text-sm">Nenhum quiz ainda.</div>
            </div>
          )}
        {podeEditar && (
          <div className="flex flex-col gap-3">
            {(topicoAberto.quizzes || []).map(q => (
              <div
                key={q.id}
                className="bg-white border border-gray-200 rounded-xl px-[18px] py-[14px] flex items-center gap-3"
              >
                <div className="flex-1">
                  <div className="font-semibold text-[14px] text-gray-800">
                    {q.titulo}
                  </div>
                  {q.descricao && (
                    <div className="text-xs text-gray-400 mt-0.5">
                      {q.descricao}
                    </div>
                  )}
                  <div className="flex gap-1.5 mt-1.5">
                    <Badge
                      label={`${(q.questoes || []).length} questões`}
                      color={C.purple}
                    />
                    {q.tempo_limite_seg && (
                      <Badge label={`${q.tempo_limite_seg}s`} color={C.amber} />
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
        )}
        {modal === 'quiz' && (
          <ModalQuiz
            quiz={editTarget}
            onSave={salvarQuiz}
            onClose={closeModal}
          />
        )}
        <Toast msg={toast.msg} type={toast.type} />
      </div>
    )
  }

  // Nível 1: Tópicos da matéria
  if (materiaAberta) {
    const podeEditar = ehMinha(materiaAberta)
    return (
      <div>
        <BreadCrumb
          items={[
            { label: 'Matérias', onClick: () => setMateriaAberta(null) },
            { label: materiaAberta.nome }
          ]}
        />
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl"
              style={{ background: (materiaAberta.cor || '#3b82f6') + '20' }}
            >
              {materiaAberta.icone || '📚'}
            </div>
            <div>
              <h2
                className="text-lg font-bold text-gray-800 m-0"
                style={{ fontFamily: "'Sora',sans-serif" }}
              >
                {materiaAberta.nome}
              </h2>
              {materiaAberta.descricao && (
                <p className="text-[13px] text-gray-400 mt-0.5 mb-0">
                  {materiaAberta.descricao}
                </p>
              )}
              {materiaAberta.criado_por_nome && (
                <span className="text-[11px] bg-purple-100 text-purple-700 font-semibold px-2 py-0.5 rounded-full mt-1 inline-block">
                  ✍️ Criado por {materiaAberta.criado_por_nome}
                </span>
              )}
            </div>
          </div>
          {podeEditar && (
            <BtnB onClick={() => openModal('topico')}>+ Novo tópico</BtnB>
          )}
        </div>
        {materiaAberta.topicos === null && (
          <div className="text-center py-8 text-gray-400 text-sm">
            Carregando tópicos...
          </div>
        )}
        {materiaAberta.topicos !== null &&
          (materiaAberta.topicos || []).length === 0 && (
            <div className="text-center py-12 text-gray-400">
              <div className="text-4xl mb-2">📖</div>
              <div className="text-sm">
                {podeEditar
                  ? 'Nenhum tópico ainda. Crie o primeiro!'
                  : 'Esta matéria ainda não tem tópicos.'}
              </div>
            </div>
          )}
        <div className="flex flex-col gap-3">
          {(materiaAberta.topicos || []).map(t => (
            <div
              key={t.id}
              className="bg-white border border-gray-200 rounded-xl px-[18px] py-[14px] flex items-center gap-3 cursor-pointer hover:border-purple-300 transition-colors"
              onClick={() => abrirTopico(t)}
            >
              <div className="flex-1">
                <div className="font-semibold text-[14px] text-gray-800">
                  {t.titulo}
                </div>
                {t.descricao && (
                  <div className="text-xs text-gray-400 mt-0.5">
                    {t.descricao}
                  </div>
                )}
                <div className="mt-1.5">
                  <Badge
                    label={`Nível ${t.nivel_dificuldade}`}
                    color={C.amber}
                  />
                </div>
              </div>
              {podeEditar && (
                <div
                  className="flex gap-1.5 shrink-0"
                  onClick={e => e.stopPropagation()}
                >
                  <BtnB
                    small
                    variant="ghost"
                    onClick={() => openModal('topico', t)}
                  >
                    ✏️
                  </BtnB>
                  <BtnB small variant="danger" onClick={() => excluirTopico(t)}>
                    🗑️
                  </BtnB>
                </div>
              )}
              <span className="text-[12px] text-purple-600 font-semibold shrink-0">
                Ver →
              </span>
            </div>
          ))}
        </div>
        {modal === 'topico' && (
          <ModalTopico
            topico={editTarget}
            onSave={salvarTopico}
            onClose={closeModal}
          />
        )}
        <Toast msg={toast.msg} type={toast.type} />
      </div>
    )
  }

  // Nível 0: Lista de matérias
  const MateriaCard = ({ m, isAdmin }) => (
    <div
      className="bg-white border border-gray-200 rounded-[14px] p-[18px]"
      style={{ boxShadow: C.shadow, opacity: isAdmin ? 0.9 : 1 }}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center text-xl shrink-0"
            style={{ background: (m.cor || '#3b82f6') + '20' }}
          >
            {m.icone || '📚'}
          </div>
          <div>
            <div
              className="font-bold text-[14px] text-gray-800"
              style={{ fontFamily: "'Sora',sans-serif" }}
            >
              {m.nome}
            </div>
            {m.descricao && (
              <div className="text-[11px] text-gray-400 mt-0.5 line-clamp-1">
                {m.descricao}
              </div>
            )}
          </div>
        </div>
        {!isAdmin && (
          <div className="flex gap-1 shrink-0">
            <BtnB small variant="ghost" onClick={() => openModal('materia', m)}>
              ✏️
            </BtnB>
            <BtnB small variant="danger" onClick={() => excluirMateria(m)}>
              🗑️
            </BtnB>
          </div>
        )}
      </div>
      <div className="mb-3">
        {isAdmin ? (
          <span className="text-[11px] bg-gray-100 text-gray-500 font-medium px-2 py-1 rounded-full">
            🔒 Criado pela plataforma
          </span>
        ) : (
          <span className="text-[11px] bg-purple-50 text-purple-600 font-semibold px-2 py-1 rounded-full border border-purple-200">
            ✍️ Criado por {m.criado_por_nome || user?.nome || 'você'}
          </span>
        )}
      </div>
      <button
        onClick={() => abrirMateria(m)}
        className="w-full py-2 rounded-lg font-semibold text-[13px] cursor-pointer border"
        style={
          isAdmin
            ? { background: C.bg, color: C.textMid, borderColor: C.border }
            : {
                background: C.purpleLight,
                color: C.purple,
                borderColor: 'transparent'
              }
        }
      >
        {isAdmin ? 'Visualizar tópicos →' : 'Abrir matéria →'}
      </button>
    </div>
  )

  return (
    <div>
      <div className="mb-6">
        <h2
          className="text-lg font-bold text-gray-800 mb-1"
          style={{ fontFamily: "'Sora',sans-serif" }}
        >
          📚 Matérias
        </h2>
        <p className="text-[13px] text-gray-400 m-0">
          Gerencie suas matérias ou explore as do site.
        </p>
      </div>

      <div className="flex items-center justify-between mb-3">
        <h3
          className="text-sm font-bold text-gray-700 m-0"
          style={{ fontFamily: "'Sora',sans-serif" }}
        >
          Minhas matérias ({materiasMinhas.length})
        </h3>
        <BtnB onClick={() => openModal('materia')}>+ Nova matéria</BtnB>
      </div>
      {materiasMinhas.length === 0 && (
        <div className="text-center py-8 mb-6 bg-white border border-dashed border-gray-300 rounded-2xl text-gray-400">
          <div className="text-3xl mb-2">✏️</div>
          <div className="text-sm">Você ainda não criou nenhuma matéria.</div>
        </div>
      )}
      <div
        className="grid gap-3.5 mb-8"
        style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(270px,1fr))' }}
      >
        {materiasMinhas.map(m => (
          <MateriaCard key={m.id} m={m} isAdmin={false} />
        ))}
      </div>

      <div className="mb-3">
        <h3
          className="text-sm font-bold text-gray-700 m-0"
          style={{ fontFamily: "'Sora',sans-serif" }}
        >
          Matérias do site ({materiasAdmin.length})
        </h3>
        <p className="text-[11px] text-gray-400 mt-0.5">
          Criadas pelo administrador — somente visualização.
        </p>
      </div>
      {materiasAdmin.length === 0 && (
        <div className="text-center py-6 text-gray-400 text-sm">
          Nenhuma matéria do administrador ainda.
        </div>
      )}
      <div
        className="grid gap-3.5"
        style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(270px,1fr))' }}
      >
        {materiasAdmin.map(m => (
          <MateriaCard key={m.id} m={m} isAdmin={true} />
        ))}
      </div>

      {modal === 'materia' && (
        <ModalMateria
          materia={editTarget}
          onSave={salvarMateria}
          onClose={closeModal}
        />
      )}
      <Toast msg={toast.msg} type={toast.type} />
    </div>
  )
}
