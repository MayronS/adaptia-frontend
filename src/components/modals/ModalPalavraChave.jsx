// components/modals/ModalPalavraChave.jsx
import { useState } from 'react'
import Modal from '../ui/Modal'
import { salvarPalavraChave } from '../../services/dataService'

export default function ModalPalavraChave({ user, onClose, onSave }) {
  const [palavraChave, setPalavraChave] = useState('')
  const [dica, setDica] = useState(user?.palavra_chave_dica ?? '')
  const [mostrar, setMostrar] = useState(false)
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState(false)

  const handleSalvar = async () => {
    setErro('')
    if (!palavraChave) { setErro('Informe a palavra-chave.'); return }
    if (palavraChave.length < 3) { setErro('A palavra-chave deve ter pelo menos 3 caracteres.'); return }
    setLoading(true)
    try {
      const updated = await salvarPalavraChave(palavraChave, dica)
      setSucesso(true)
      if (onSave) onSave(updated)
      setTimeout(onClose, 1800)
    } catch (e) {
      setErro(e?.detail ?? e?.message ?? 'Erro ao salvar.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal onClose={onClose}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <div style={{ fontFamily: "'Sora',sans-serif", fontSize: 18, fontWeight: 700, color: '#1e293b' }}>
            🗝️ Palavra-chave de recuperação
          </div>
          <div style={{ fontSize: 13, color: '#94a3b8', marginTop: 2 }}>
            {user?.tem_palavra_chave ? 'Atualizar palavra-chave' : 'Criar palavra-chave'}
          </div>
        </div>
        <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: 22, cursor: 'pointer', color: '#94a3b8' }}>×</button>
      </div>

      {sucesso ? (
        <div className="text-center py-5">
          <div className="text-[44px] mb-2.5">✅</div>
          <div style={{ fontFamily: "'Sora',sans-serif", fontSize: 16, fontWeight: 600, color: '#16a34a' }}>
            Salvo com sucesso!
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {user?.tem_palavra_chave && (
            <div style={{ background: '#f0fdf4', border: '1px solid #86efac', borderRadius: 10, padding: '12px 14px', fontSize: 13 }}>
              <div className="font-semibold text-green-600 mb-1">✓ Você já tem uma palavra-chave cadastrada</div>
              {user?.palavra_chave_dica && (
                <div className="text-gray-500">Dica atual: <strong>{user.palavra_chave_dica}</strong></div>
              )}
            </div>
          )}

          <div>
            <label style={{ fontSize: 13, fontWeight: 500, color: '#475569', display: 'block', marginBottom: 6 }}>
              {user?.tem_palavra_chave ? 'Nova palavra-chave' : 'Palavra-chave'}
            </label>
            <div className="relative">
              <input
                type={mostrar ? 'text' : 'password'}
                placeholder="Mínimo 3 caracteres"
                value={palavraChave}
                onChange={e => setPalavraChave(e.target.value)}
                className="w-full py-[11px] pl-[14px] pr-11 border-[1.5px] border-gray-200 rounded-[10px] text-sm text-gray-800 outline-none box-border"
              />
              <button
                onClick={() => setMostrar(v => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 bg-transparent border-none cursor-pointer text-base text-gray-400"
              >
                {mostrar ? '🙈' : '👁️'}
              </button>
            </div>
          </div>

          <div>
            <label style={{ fontSize: 13, fontWeight: 500, color: '#475569', display: 'block', marginBottom: 6 }}>
              Dica para lembrar
              <span className="text-gray-400 font-normal ml-1.5">(ficará visível no perfil)</span>
            </label>
            <input
              type="text"
              placeholder="Ex: Animal favorito de infância"
              value={dica}
              onChange={e => setDica(e.target.value)}
              maxLength={200}
              onKeyDown={e => e.key === 'Enter' && handleSalvar()}
              className="w-full py-[11px] px-[14px] border-[1.5px] border-gray-200 rounded-[10px] text-sm text-gray-800 outline-none box-border"
            />
          </div>

          {erro && (
            <div style={{ background: '#fee2e2', border: '1px solid #fca5a5', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: '#dc2626' }}>
              {erro}
            </div>
          )}

          <button
            onClick={handleSalvar}
            disabled={loading}
            style={{
              width: '100%', padding: '13px',
              background: loading ? '#e2e8f0' : 'linear-gradient(135deg,#1a6cf6,#4b8aff)',
              color: loading ? '#94a3b8' : '#fff', border: 'none', borderRadius: 10,
              fontSize: 14, fontWeight: 600,
              cursor: loading ? 'not-allowed' : 'pointer',
              fontFamily: "'Sora',sans-serif"
            }}
          >
            {loading ? 'Salvando...' : 'Salvar palavra-chave'}
          </button>
        </div>
      )}
    </Modal>
  )
}
