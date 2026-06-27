// components/modals/ModalAlterarSenha.jsx
import { useState } from 'react'
import Modal from '../ui/Modal'
import { alterarSenha } from '../../services/dataService'

export default function ModalAlterarSenha({ onClose }) {
  const [senhaAtual, setSenhaAtual] = useState('')
  const [novaSenha, setNovaSenha] = useState('')
  const [confirmar, setConfirmar] = useState('')
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState(false)
  const [mostrarAtual, setMostrarAtual] = useState(false)
  const [mostrarNova, setMostrarNova] = useState(false)

  const handleSubmit = async () => {
    setErro('')
    if (!senhaAtual || !novaSenha || !confirmar) { setErro('Preencha todos os campos.'); return }
    if (novaSenha.length < 6) { setErro('A nova senha deve ter pelo menos 6 caracteres.'); return }
    if (novaSenha !== confirmar) { setErro('As senhas não coincidem.'); return }
    setLoading(true)
    try {
      await alterarSenha(senhaAtual, novaSenha)
      setSucesso(true)
      setTimeout(onClose, 2000)
    } catch (e) {
      setErro(e?.detail ?? e?.message ?? 'Erro ao alterar senha.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal onClose={onClose}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <div style={{ fontFamily: "'Sora',sans-serif", fontSize: 18, fontWeight: 700, color: '#1e293b' }}>
            🔑 Alterar senha
          </div>
          <div style={{ fontSize: 13, color: '#94a3b8', marginTop: 2 }}>Escolha uma senha forte</div>
        </div>
        <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: 22, cursor: 'pointer', color: '#94a3b8' }}>×</button>
      </div>

      {sucesso ? (
        <div className="text-center py-6">
          <div className="text-[48px] mb-3">✅</div>
          <div style={{ fontFamily: "'Sora',sans-serif", fontSize: 16, fontWeight: 600, color: '#16a34a' }}>
            Senha alterada com sucesso!
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-3.5">
          {[
            { label: 'Senha atual', value: senhaAtual, setter: setSenhaAtual, show: mostrarAtual, toggle: () => setMostrarAtual(v => !v), placeholder: 'Digite sua senha atual' },
            { label: 'Nova senha', value: novaSenha, setter: setNovaSenha, show: mostrarNova, toggle: () => setMostrarNova(v => !v), placeholder: 'Mínimo 6 caracteres', showStrength: true }
          ].map(field => (
            <div key={field.label}>
              <label style={{ fontSize: 13, fontWeight: 500, color: '#475569', display: 'block', marginBottom: 6 }}>
                {field.label}
              </label>
              <div className="relative">
                <input
                  type={field.show ? 'text' : 'password'}
                  placeholder={field.placeholder}
                  value={field.value}
                  onChange={e => field.setter(e.target.value)}
                  className="w-full py-[11px] px-[14px] border-[1.5px] border-gray-200 rounded-[10px] text-sm text-gray-800 outline-none box-border"
                />
                <button
                  onClick={field.toggle}
                  className="absolute right-3 top-1/2 -translate-y-1/2 bg-transparent border-none cursor-pointer text-base text-gray-400"
                >
                  {field.show ? '🙈' : '👁️'}
                </button>
              </div>
              {field.showStrength && novaSenha.length > 0 && (
                <div className="mt-1.5 flex gap-1 items-center">
                  {[1,2,3,4].map(i => (
                    <div key={i} className="flex-1 h-[3px] rounded-sm" style={{
                      background: novaSenha.length >= i * 3
                        ? i <= 1 ? '#dc2626' : i <= 2 ? '#f59e0b' : i <= 3 ? '#3b82f6' : '#16a34a'
                        : '#e2e8f0'
                    }} />
                  ))}
                  <span className="text-[11px] text-gray-400 ml-1">
                    {novaSenha.length < 4 ? 'Fraca' : novaSenha.length < 7 ? 'Média' : novaSenha.length < 10 ? 'Boa' : 'Forte'}
                  </span>
                </div>
              )}
            </div>
          ))}

          <div>
            <label style={{ fontSize: 13, fontWeight: 500, color: '#475569', display: 'block', marginBottom: 6 }}>
              Confirmar nova senha
            </label>
            <input
              type="password"
              placeholder="Repita a nova senha"
              value={confirmar}
              onChange={e => setConfirmar(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              className="w-full py-[11px] px-[14px] rounded-[10px] text-sm text-gray-800 outline-none box-border border-[1.5px]"
              style={{ borderColor: confirmar && confirmar !== novaSenha ? '#dc2626' : '#e2e8f0' }}
            />
            {confirmar && confirmar !== novaSenha && (
              <div style={{ fontSize: 12, color: '#dc2626', marginTop: 4 }}>As senhas não coincidem</div>
            )}
          </div>

          {erro && (
            <div style={{ background: '#fee2e2', border: '1px solid #fca5a5', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: '#dc2626' }}>
              {erro}
            </div>
          )}

          <button
            onClick={handleSubmit}
            disabled={loading}
            style={{
              marginTop: 4, width: '100%', padding: '13px',
              background: loading ? '#e2e8f0' : 'linear-gradient(135deg, #1a6cf6, #4b8aff)',
              color: loading ? '#94a3b8' : '#fff', border: 'none', borderRadius: 10,
              fontSize: 14, fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer',
              fontFamily: "'Sora', sans-serif", transition: 'all 0.2s'
            }}
          >
            {loading ? 'Alterando...' : 'Alterar senha'}
          </button>
        </div>
      )}
    </Modal>
  )
}
