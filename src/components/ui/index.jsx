// components/ui/index.jsx — primitivos reutilizáveis em toda a aplicação

export function Toast({ msg, type }) {
  if (!msg) return null
  return (
    <div
      className="fixed bottom-6 right-6 z-[999] py-3 px-[18px] rounded-[10px] text-[13px] font-medium max-w-[340px]"
      style={{
        background: type === 'error' ? '#fee2e2' : '#dcfce7',
        color: type === 'error' ? '#991b1b' : '#166534',
        border: `1px solid ${type === 'error' ? '#fecaca' : '#86efac'}`,
        boxShadow: '0 4px 16px rgba(0,0,0,.1)'
      }}
    >
      {msg}
    </div>
  )
}

export function Badge({ label, color = '#1a6cf6' }) {
  return (
    <span
      className="text-[11px] font-semibold py-[2px] px-[9px] rounded-full"
      style={{ background: color + '18', color, border: `1px solid ${color}30` }}
    >
      {label}
    </span>
  )
}

export function Loader({ text = 'Carregando...' }) {
  return (
    <div className="flex items-center justify-center py-12 text-gray-400">
      <div className="text-[13px]">{text}</div>
    </div>
  )
}

export function ModalBase({ title, onClose, children, width = 500 }) {
  return (
    <div className="fixed inset-0 bg-black/40 z-[300] flex items-center justify-center p-4">
      <div
        className="bg-white rounded-[14px] w-full max-h-[90vh] overflow-auto"
        style={{ maxWidth: width, boxShadow: '0 8px 32px rgba(0,0,0,.15)' }}
      >
        <div className="px-[22px] py-4 border-b border-gray-200 flex items-center justify-between">
          <span className="font-bold text-[15px] text-gray-800" style={{ fontFamily: "'Sora', sans-serif" }}>
            {title}
          </span>
          <button onClick={onClose} className="bg-transparent border-none text-[22px] cursor-pointer text-gray-400">×</button>
        </div>
        <div className="p-[22px]">{children}</div>
      </div>
    </div>
  )
}

export function FieldB({ label, children, hint }) {
  return (
    <div className="mb-3.5">
      <label className="block text-xs font-semibold text-gray-600 mb-[5px] uppercase tracking-[0.4px]">{label}</label>
      {children}
      {hint && <div className="text-[11px] text-gray-400 mt-[3px]">{hint}</div>}
    </div>
  )
}

export function InputB({ value, onChange, placeholder, type = 'text' }) {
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

export function TextareaB({ value, onChange, placeholder, rows = 3 }) {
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

const VARIANT_STYLES = {
  primary: { background: '#7c3aed', color: '#fff' },
  ghost:   { background: 'transparent', color: '#475569', border: '1px solid #e2e8f0' },
  danger:  { background: '#dc2626', color: '#fff' },
  blue:    { background: '#1a6cf6', color: '#fff' },
}

export function BtnB({ children, onClick, variant = 'primary', disabled, style: sx }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="border-none rounded-lg font-semibold py-[9px] px-[18px] text-[13px] inline-flex items-center gap-[5px]"
      style={{
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.6 : 1,
        ...VARIANT_STYLES[variant],
        ...sx
      }}
    >
      {children}
    </button>
  )
}

export function ModalQuestao({ questao, onSave, onClose, accentColor = '#7c3aed' }) {
  const { useState } = require('react')
  const C = { green: '#16a34a', border: '#e2e8f0', white: '#fff' }

  const [enunciado, setEnunciado] = useState(questao?.enunciado ?? '')
  const [tipo, setTipo] = useState(questao?.tipo ?? 'multipla_escolha')
  const [pontos, setPontos] = useState(questao?.pontos ?? 1)
  const [alts, setAlts] = useState(
    questao?.alternativas?.length
      ? questao.alternativas.map(a => ({ texto: a.texto, correta: a.correta, explicacao: a.explicacao ?? '' }))
      : [
          { texto: '', correta: true,  explicacao: '' },
          { texto: '', correta: false, explicacao: '' },
          { texto: '', correta: false, explicacao: '' },
          { texto: '', correta: false, explicacao: '' }
        ]
  )

  const setAlt    = (i, f, v) => setAlts(p => p.map((a, idx) => idx === i ? { ...a, [f]: v } : a))
  const marcarOk  = i => setAlts(p => p.map((a, idx) => ({ ...a, correta: idx === i })))
  const addAlt    = () => setAlts(p => [...p, { texto: '', correta: false, explicacao: '' }])
  const remAlt    = i => setAlts(p => p.filter((_, idx) => idx !== i))

  const submit = () => {
    if (!enunciado.trim()) return
    onSave({
      enunciado: enunciado.trim(),
      tipo,
      pontos: Number(pontos),
      alternativas: alts
        .filter(a => a.texto.trim())
        .map(a => ({ texto: a.texto.trim(), correta: a.correta, explicacao: a.explicacao || null }))
    })
  }

  const altsRender = tipo === 'verdadeiro_falso'
    ? [{ texto: 'Verdadeiro', correta: alts[0]?.correta ?? true }, { texto: 'Falso', correta: alts[1]?.correta ?? false }]
    : alts

  return (
    <ModalBase title={questao ? 'Editar questão' : 'Nova questão'} onClose={onClose} width={600}>
      <FieldB label="Enunciado *">
        <TextareaB value={enunciado} onChange={setEnunciado} rows={3} placeholder="Pergunta..." />
      </FieldB>
      <div className="grid grid-cols-2 gap-3">
        <FieldB label="Tipo">
          <select value={tipo} onChange={e => setTipo(e.target.value)}
            className="w-full py-[9px] px-3 border-[1.5px] border-gray-200 rounded-lg text-[13px]">
            <option value="multipla_escolha">Múltipla escolha</option>
            <option value="verdadeiro_falso">Verdadeiro / Falso</option>
          </select>
        </FieldB>
        <FieldB label="Pontos">
          <InputB value={pontos} onChange={setPontos} type="number" placeholder="1" />
        </FieldB>
      </div>
      <FieldB label="Alternativas" hint="Clique no círculo para marcar a correta">
        <div className="flex flex-col gap-2">
          {altsRender.map((alt, i) => (
            <div key={i} className="flex gap-2 items-center">
              <button onClick={() => marcarOk(i)} style={{ width: 22, height: 22, borderRadius: '50%', flexShrink: 0, border: `2px solid ${alt.correta ? C.green : C.border}`, background: alt.correta ? C.green : C.white, cursor: 'pointer' }} />
              {tipo === 'verdadeiro_falso'
                ? <div className="flex-1 py-[9px] px-3 border-[1.5px] border-gray-200 rounded-lg text-[13px] bg-gray-50">{alt.texto}</div>
                : <InputB value={alt.texto} onChange={v => setAlt(i, 'texto', v)} placeholder={`Alternativa ${String.fromCharCode(65 + i)}`} />
              }
              {tipo === 'multipla_escolha' && alts.length > 2 && (
                <button onClick={() => remAlt(i)} className="bg-transparent border-none text-gray-400 cursor-pointer text-lg">×</button>
              )}
            </div>
          ))}
        </div>
        {tipo === 'multipla_escolha' && alts.length < 6 && (
          <button onClick={addAlt} style={{ marginTop: 8, padding: '5px 12px', border: '1px solid #e2e8f0', borderRadius: 8, background: 'none', fontSize: 12, cursor: 'pointer', color: '#475569' }}>
            + Alternativa
          </button>
        )}
      </FieldB>
      <div className="flex gap-2.5 justify-end mt-2">
        <BtnB variant="ghost" onClick={onClose}>Cancelar</BtnB>
        <BtnB onClick={submit} disabled={!enunciado.trim()} style={VARIANT_STYLES[accentColor === '#1a6cf6' ? 'blue' : 'primary']}>
          {questao ? 'Salvar' : 'Criar questão'}
        </BtnB>
      </div>
    </ModalBase>
  )
}
