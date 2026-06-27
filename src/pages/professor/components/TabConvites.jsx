// pages/professor/components/TabConvites.jsx
import { useState, useEffect, useCallback } from 'react'
import { Toast, Loader } from '../../../components/ui/index'
import { useToast } from '../../../hooks/useToast'
import { enviarConvite, listarConvitesEnviados, cancelarConvite } from '../../../services/dataService'

const STATUS_INFO = {
  pendente:  { label: 'Aguardando', color: '#d97706', bg: '#fef3c7' },
  aceito:    { label: 'Na turma',   color: '#16a34a', bg: '#dcfce7' },
  recusado:  { label: 'Recusado',  color: '#dc2626', bg: '#fee2e2' }
}

export default function TabConvites({ show }) {
  const { toast, show: showToast } = useToast()
  const [email, setEmail]     = useState('')
  const [convites, setConvites] = useState([])
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)

  const carregar = useCallback(async () => {
    try {
      const data = await listarConvitesEnviados()
      setConvites(data)
    } catch {
      showToast('Erro ao carregar convites', 'error')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { if (show) carregar() }, [show, carregar])

  const enviar = async () => {
    if (!email.trim()) return
    setSending(true)
    try {
      await enviarConvite(email.trim())
      showToast(`Convite enviado para ${email}!`)
      setEmail('')
      await carregar()
    } catch (err) {
      showToast(err.detail || err.message || 'Erro ao enviar convite', 'error')
    } finally { setSending(false) }
  }

  const cancelar = async id => {
    if (!confirm('Cancelar este convite/vínculo?')) return
    try {
      await cancelarConvite(id)
      showToast('Removido com sucesso.')
      setConvites(prev => prev.filter(c => c.id !== id))
    } catch { showToast('Erro ao cancelar', 'error') }
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-lg font-bold text-gray-800 mb-1" style={{ fontFamily: "'Sora', sans-serif" }}>Convidar aluno</h2>
        <p className="text-[13px] text-gray-400 m-0">O aluno receberá uma notificação e poderá aceitar ou recusar o convite.</p>
      </div>

      <div className="bg-white border border-gray-200 rounded-[14px] p-5 mb-6">
        <div className="flex gap-2.5">
          <input
            value={email} onChange={e => setEmail(e.target.value)} onKeyDown={e => e.key === 'Enter' && enviar()}
            placeholder="E-mail do aluno (ex: aluno@escola.com)"
            className="flex-1 py-[10px] px-[14px] border-[1.5px] border-gray-200 rounded-[10px] text-[13px] text-gray-800 outline-none"
          />
          <button onClick={enviar} disabled={sending || !email.trim()}
            className="py-[10px] px-[22px] border-none rounded-[10px] text-[13px] font-semibold text-white"
            style={{ background: '#7c3aed', cursor: sending ? 'not-allowed' : 'pointer', opacity: sending ? 0.7 : 1 }}
          >{sending ? 'Enviando...' : 'Enviar convite'}</button>
        </div>
      </div>

      <h3 className="text-sm font-bold text-gray-800 mb-3" style={{ fontFamily: "'Sora', sans-serif" }}>
        Convites enviados ({convites.length})
      </h3>

      {loading && <Loader />}

      {!loading && convites.length === 0 && (
        <div className="text-center py-10 text-gray-400">
          <div className="text-[36px] mb-2">📨</div>
          <div className="text-sm">Nenhum convite enviado ainda.</div>
        </div>
      )}

      <div className="flex flex-col gap-2.5">
        {convites.map((c, i) => {
          const st = STATUS_INFO[c.status] ?? STATUS_INFO.pendente
          const nome = c.aluno?.nome || c.aluno?.email || '—'
          return (
            <div key={i} className="bg-white border border-gray-200 rounded-xl px-[18px] py-[14px] flex items-center gap-3.5">
              <div className="w-[38px] h-[38px] rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                style={{ background: st.bg, color: st.color }}>
                {nome.slice(0, 2).toUpperCase()}
              </div>
              <div className="flex-1">
                <div className="text-[13px] font-semibold text-gray-800">{nome}</div>
                <div className="text-[11px] text-gray-400 mt-0.5">
                  {c.aluno?.email} · Enviado em {new Date(c.criado_em).toLocaleDateString('pt-BR')}
                  {c.respondido_em && ` · Respondido em ${new Date(c.respondido_em).toLocaleDateString('pt-BR')}`}
                </div>
              </div>
              <span className="py-[3px] px-[10px] rounded-full text-[11px] font-bold" style={{ background: st.bg, color: st.color }}>{st.label}</span>
              <button onClick={() => cancelar(c.id)}
                className={`bg-transparent rounded-lg py-[5px] px-[10px] text-[11px] cursor-pointer ${c.status === 'aceito' ? 'border border-red-200 text-red-600' : 'border border-gray-200 text-gray-600'}`}
              >{c.status === 'pendente' ? 'Cancelar' : 'Remover'}</button>
            </div>
          )
        })}
      </div>
      <Toast msg={toast.msg} type={toast.type} />
    </div>
  )
}
