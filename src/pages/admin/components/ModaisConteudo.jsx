// pages/admin/components/ModaisConteudo.jsx
import { useState, useRef } from 'react'
import { api } from '../../../services/api'
import { uploadQuestaoImagem } from '../../../services/uploadService'

const C = {
  blue: '#1a6cf6',
  blueLight: '#eff6ff',
  green: '#16a34a',
  border: '#e2e8f0',
  white: '#fff',
  text: '#1e293b',
  textMid: '#475569',
  textLight: '#94a3b8'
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
  '🌱'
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
            border: `2px dashed ${uploading ? C.blue : C.border}`,
            background: uploading ? C.blueLight : '#f8fafc',
            cursor: uploading ? 'wait' : 'pointer'
          }}
        >
          {uploading ? (
            <>
              <div
                style={{
                  width: 22,
                  height: 22,
                  border: `2px solid ${C.blue}`,
                  borderTopColor: 'transparent',
                  borderRadius: '50%',
                  animation: 'spin .7s linear infinite'
                }}
              />
              <span style={{ fontSize: 12, color: C.blue, fontWeight: 500 }}>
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

function Modal({ title, onClose, children, width = 540 }) {
  return (
    <div className="fixed inset-0 bg-black/40 z-[200] flex items-center justify-center p-4">
      <div
        className="bg-white rounded-[14px] w-full max-h-[90vh] overflow-auto"
        style={{ maxWidth: width, boxShadow: '0 4px 16px rgba(0,0,0,.10)' }}
      >
        <div className="px-6 py-[18px] border-b border-gray-200 flex items-center justify-between">
          <span
            className="font-bold text-base text-gray-800"
            style={{ fontFamily: "'Sora', sans-serif" }}
          >
            {title}
          </span>
          <button
            onClick={onClose}
            className="bg-transparent border-none text-xl cursor-pointer text-gray-400"
          >
            ×
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  )
}

function Field({ label, children, hint }) {
  return (
    <div className="mb-4">
      <label className="block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-[0.4px]">
        {label}
      </label>
      {children}
      {hint && <div className="text-[11px] text-gray-400 mt-1">{hint}</div>}
    </div>
  )
}

function Input({ value, onChange, placeholder, type = 'text' }) {
  return (
    <input
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      type={type}
      className="w-full py-[9px] px-3 border-[1.5px] border-gray-200 rounded-lg text-[13px] text-gray-800 bg-white outline-none box-border"
    />
  )
}

function Textarea({ value, onChange, placeholder, rows = 3 }) {
  return (
    <textarea
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      className="w-full py-[9px] px-3 border-[1.5px] border-gray-200 rounded-lg text-[13px] text-gray-800 bg-white outline-none box-border resize-y"
    />
  )
}

function Btn({ children, onClick, variant = 'primary', small, disabled }) {
  const styles = {
    primary: { background: C.blue, color: '#fff' },
    ghost: {
      background: 'transparent',
      color: C.textMid,
      border: `1px solid ${C.border}`
    },
    danger: { background: '#dc2626', color: '#fff' }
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

export function ModalMateria({ materia, onSave, onClose }) {
  const [nome, setNome] = useState(materia?.nome ?? '')
  const [descricao, setDescricao] = useState(materia?.descricao ?? '')
  const [icone, setIcone] = useState(materia?.icone ?? '📚')
  const [cor, setCor] = useState(materia?.cor ?? '#3b82f6')
  const [area, setArea] = useState(materia?.area ?? 'Geral')
  const [ordem, setOrdem] = useState(materia?.ordem ?? 0)
  const [loading, setLoading] = useState(false)

  const submit = async () => {
    if (!nome.trim()) return
    setLoading(true)
    try {
      const body = {
        nome: nome.trim(),
        descricao: descricao || null,
        icone,
        cor,
        area: area || 'Geral',
        ordem: Number(ordem),
        ativo: true
      }
      const result = materia
        ? await api.put(`/admin/materias/${materia.id}`, body)
        : await api.post('/admin/materias', body)
      onSave(result, !materia)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      title={materia ? 'Editar matéria' : 'Nova matéria'}
      onClose={onClose}
    >
      <Field label="Nome da matéria *">
        <Input value={nome} onChange={setNome} placeholder="Ex: Matemática" />
      </Field>
      <Field label="Descrição">
        <Textarea
          value={descricao}
          onChange={setDescricao}
          placeholder="Descrição opcional..."
        />
      </Field>
      <Field label="Ícone (emoji)">
        <div className="flex gap-2 flex-wrap mb-2">
          {EMOJIS.map(e => (
            <button
              key={e}
              onClick={() => setIcone(e)}
              className="text-xl py-1 px-2 rounded-lg cursor-pointer"
              style={{
                border: `2px solid ${icone === e ? C.blue : C.border}`,
                background: icone === e ? C.blueLight : C.white
              }}
            >
              {e}
            </button>
          ))}
        </div>
      </Field>
      <Field label="Cor">
        <div className="flex gap-2 flex-wrap">
          {CORES.map(c => (
            <button
              key={c}
              onClick={() => setCor(c)}
              className="w-7 h-7 rounded-full cursor-pointer"
              style={{
                background: c,
                border: `3px solid ${cor === c ? C.text : 'transparent'}`
              }}
            />
          ))}
        </div>
      </Field>
      <Field label="Área / Tema">
        <div className="flex gap-2 flex-wrap">
          {AREAS.map(a => (
            <button
              key={a}
              onClick={() => setArea(a)}
              className="px-3 py-1.5 rounded-lg text-[12px] font-semibold cursor-pointer border"
              style={{
                borderColor: area === a ? C.blue : C.border,
                background: area === a ? C.blueLight : C.white,
                color: area === a ? C.blue : C.textMid
              }}
            >
              {a}
            </button>
          ))}
        </div>
      </Field>
      <Field label="Ordem de exibição">
        <Input
          value={ordem}
          onChange={setOrdem}
          type="number"
          placeholder="0"
        />
      </Field>
      <div className="flex gap-2.5 justify-end mt-2">
        <Btn variant="ghost" onClick={onClose}>
          Cancelar
        </Btn>
        <Btn onClick={submit} disabled={loading || !nome.trim()}>
          {loading
            ? 'Salvando...'
            : materia
              ? 'Salvar alterações'
              : 'Criar matéria'}
        </Btn>
      </div>
    </Modal>
  )
}

export function ModalTopico({ topico, topicos, onSave, onClose }) {
  const [titulo, setTitulo] = useState(topico?.titulo ?? '')
  const [descricao, setDescricao] = useState(topico?.descricao ?? '')
  const [nivel, setNivel] = useState(topico?.nivel_dificuldade ?? 1)
  const [prereq, setPrereq] = useState(topico?.prerequisito_id ?? '')
  const [ordem, setOrdem] = useState(topico?.ordem ?? 0)
  const outros = (topicos || []).filter(t => t.id !== topico?.id)

  const submit = () => {
    if (!titulo.trim()) return
    onSave({
      titulo: titulo.trim(),
      descricao: descricao || null,
      nivel_dificuldade: Number(nivel),
      ordem: Number(ordem),
      prerequisito_id: prereq || null,
      ativo: true
    })
  }

  return (
    <Modal title={topico ? 'Editar tópico' : 'Novo tópico'} onClose={onClose}>
      <Field label="Título do tópico *">
        <Input
          value={titulo}
          onChange={setTitulo}
          placeholder="Ex: Equações do 2º grau"
        />
      </Field>
      <Field label="Descrição">
        <Textarea
          value={descricao}
          onChange={setDescricao}
          placeholder="Descrição opcional..."
        />
      </Field>
      <Field label="Nível de dificuldade (1–5)">
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map(n => (
            <button
              key={n}
              onClick={() => setNivel(n)}
              className="w-9 h-9 rounded-lg cursor-pointer font-bold"
              style={{
                border: `2px solid ${nivel === n ? C.blue : C.border}`,
                background: nivel === n ? C.blueLight : C.white,
                color: nivel === n ? C.blue : C.textMid
              }}
            >
              {n}
            </button>
          ))}
        </div>
      </Field>
      <Field
        label="Pré-requisito"
        hint="Tópico que deve ser concluído antes deste"
      >
        <select
          value={prereq}
          onChange={e => setPrereq(e.target.value)}
          className="w-full py-[9px] px-3 border-[1.5px] border-gray-200 rounded-lg text-[13px]"
        >
          <option value="">Nenhum (disponível desde o início)</option>
          {outros.map(t => (
            <option key={t.id} value={t.id}>
              {t.titulo}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Ordem de exibição">
        <Input
          value={ordem}
          onChange={setOrdem}
          type="number"
          placeholder="0"
        />
      </Field>
      <div className="flex gap-2.5 justify-end mt-2">
        <Btn variant="ghost" onClick={onClose}>
          Cancelar
        </Btn>
        <Btn onClick={submit} disabled={!titulo.trim()}>
          {topico ? 'Salvar alterações' : 'Criar tópico'}
        </Btn>
      </div>
    </Modal>
  )
}

export function ModalQuiz({ quiz, onSave, onClose }) {
  const [titulo, setTitulo] = useState(quiz?.titulo ?? '')
  const [descricao, setDescricao] = useState(quiz?.descricao ?? '')
  const [tempo, setTempo] = useState(quiz?.tempo_limite_seg ?? '')
  const [maxTent, setMaxTent] = useState(quiz?.tentativas_max ?? '')
  const [qtdQuestoes, setQtdQuestoes] = useState(
    quiz?.questoes_por_tentativa ?? ''
  )
  const [loading, setLoading] = useState(false)

  const submit = async () => {
    if (!titulo.trim()) return
    setLoading(true)
    try {
      onSave({
        titulo: titulo.trim(),
        descricao: descricao || null,
        tempo_limite_seg: tempo ? Number(tempo) : null,
        tentativas_max: maxTent ? Number(maxTent) : null,
        questoes_por_tentativa: qtdQuestoes ? Number(qtdQuestoes) : null,
        pontuacao_maxima: 100,
        ativo: true
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal title={quiz ? 'Editar quiz' : 'Novo quiz'} onClose={onClose}>
      <Field label="Título do quiz *">
        <Input
          value={titulo}
          onChange={setTitulo}
          placeholder="Ex: Quiz — Equações do 2º grau"
        />
      </Field>
      <Field label="Descrição">
        <Textarea
          value={descricao}
          onChange={setDescricao}
          placeholder="Instrução para o aluno..."
        />
      </Field>
      <div className="grid grid-cols-1 gap-3">
        <Field
          label="Questões por tentativa"
          hint="Quantas sortear por vez. Vazio = todas"
        >
          <Input
            value={qtdQuestoes}
            onChange={setQtdQuestoes}
            type="number"
            placeholder="Ex: 4"
          />
        </Field>
        <Field
          label="Tempo limite (segundos)"
          hint="Deixe vazio para sem limite"
        >
          <Input
            value={tempo}
            onChange={setTempo}
            type="number"
            placeholder="Ex: 600"
          />
        </Field>
        <Field label="Máx. tentativas" hint="Deixe vazio para ilimitado">
          <Input
            value={maxTent}
            onChange={setMaxTent}
            type="number"
            placeholder="Ex: 3"
          />
        </Field>
      </div>
      <div className="flex gap-2.5 justify-end mt-2">
        <Btn variant="ghost" onClick={onClose}>
          Cancelar
        </Btn>
        <Btn onClick={submit} disabled={loading || !titulo.trim()}>
          {loading ? 'Salvando...' : quiz ? 'Salvar alterações' : 'Criar quiz'}
        </Btn>
      </div>
    </Modal>
  )
}

export function ModalQuestao({ questao, onSave, onClose }) {
  const defaultAlts = tipo =>
    tipo === 'verdadeiro_falso'
      ? [
          { texto: 'Verdadeiro', correta: true, explicacao: '' },
          { texto: 'Falso', correta: false, explicacao: '' }
        ]
      : [
          { texto: '', correta: true, explicacao: '' },
          { texto: '', correta: false, explicacao: '' },
          { texto: '', correta: false, explicacao: '' },
          { texto: '', correta: false, explicacao: '' }
        ]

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
      : defaultAlts(questao?.tipo ?? 'multipla_escolha')
  )

  const setAlt = (i, field, val) =>
    setAlts(p => p.map((a, idx) => (idx === i ? { ...a, [field]: val } : a)))
  const marcarOk = i =>
    setAlts(p => p.map((a, idx) => ({ ...a, correta: idx === i })))
  const addAlt = () =>
    setAlts(p => [...p, { texto: '', correta: false, explicacao: '' }])
  const removeAlt = i => setAlts(p => p.filter((_, idx) => idx !== i))

  const changeTipo = v => {
    setTipo(v)
    setAlts(defaultAlts(v))
  }

  const submit = () => {
    if (!enunciado.trim()) return
    const altsParaSalvar =
      tipo === 'verdadeiro_falso'
        ? [
            {
              texto: 'Verdadeiro',
              correta: alts[0]?.correta ?? true,
              explicacao: alts[0]?.explicacao || null
            },
            {
              texto: 'Falso',
              correta: alts[1]?.correta ?? false,
              explicacao: alts[1]?.explicacao || null
            }
          ]
        : alts
            .filter(a => a.texto.trim())
            .map(a => ({
              texto: a.texto.trim(),
              correta: a.correta,
              explicacao: a.explicacao || null
            }))
    onSave({
      enunciado: enunciado.trim(),
      tipo,
      pontos: Number(pontos),
      imagem_url: imagemUrl || null,
      alternativas: altsParaSalvar
    })
  }

  const altsRender =
    tipo === 'verdadeiro_falso'
      ? [
          {
            texto: 'Verdadeiro',
            correta: alts[0]?.correta ?? true,
            explicacao: alts[0]?.explicacao ?? ''
          },
          {
            texto: 'Falso',
            correta: alts[1]?.correta ?? false,
            explicacao: alts[1]?.explicacao ?? ''
          }
        ]
      : alts

  return (
    <Modal
      title={questao ? 'Editar questão' : 'Nova questão'}
      onClose={onClose}
      width={620}
    >
      <Field label="Enunciado *">
        <Textarea
          value={enunciado}
          onChange={setEnunciado}
          rows={3}
          placeholder="Digite a pergunta..."
        />
      </Field>
      <ImageUploader value={imagemUrl} onChange={setImagemUrl} />
      <div className="grid grid-cols-2 gap-3">
        <Field label="Tipo">
          <select
            value={tipo}
            onChange={e => changeTipo(e.target.value)}
            className="w-full py-[9px] px-3 border-[1.5px] border-gray-200 rounded-lg text-[13px]"
          >
            <option value="multipla_escolha">Múltipla escolha</option>
            <option value="verdadeiro_falso">Verdadeiro / Falso</option>
            <option value="dissertativa">Dissertativa</option>
          </select>
        </Field>
        <Field label="Pontos">
          <Input
            value={pontos}
            onChange={setPontos}
            type="number"
            placeholder="1"
          />
        </Field>
      </div>
      {(tipo === 'multipla_escolha' || tipo === 'verdadeiro_falso') && (
        <Field
          label="Alternativas"
          hint="Clique no círculo para marcar a correta"
        >
          <div className="flex flex-col gap-2">
            {altsRender.map((alt, i) => (
              <div key={i} className="flex gap-2 items-start">
                <button
                  onClick={() => marcarOk(i)}
                  className="w-[22px] h-[22px] rounded-full shrink-0 mt-[9px] cursor-pointer"
                  style={{
                    border: `2px solid ${alt.correta ? C.green : C.border}`,
                    background: alt.correta ? C.green : C.white
                  }}
                />
                <div className="flex-1 flex flex-col gap-1.5">
                  {tipo === 'verdadeiro_falso' ? (
                    <div
                      style={{
                        padding: '9px 12px',
                        border: `1.5px solid ${C.border}`,
                        borderRadius: 8,
                        fontSize: 13,
                        color: C.text,
                        background: '#f8fafc'
                      }}
                    >
                      {alt.texto}
                    </div>
                  ) : (
                    <Input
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
                    onClick={() => removeAlt(i)}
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
              onClick={addAlt}
              className="mt-2 py-[5px] px-3 border border-gray-200 rounded-lg bg-transparent text-[12px] cursor-pointer text-gray-600"
            >
              + Adicionar alternativa
            </button>
          )}
        </Field>
      )}
      <div className="flex gap-2.5 justify-end mt-2">
        <Btn variant="ghost" onClick={onClose}>
          Cancelar
        </Btn>
        <Btn onClick={submit} disabled={!enunciado.trim()}>
          {questao ? 'Salvar alterações' : 'Criar questão'}
        </Btn>
      </div>
    </Modal>
  )
}
