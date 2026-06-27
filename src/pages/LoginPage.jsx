import { useState, useEffect } from 'react'
import { useIsMobile } from '../hooks/useIsMobile'
import { useAuth } from '../context/AuthContext'
import {
  registerApi,
  recuperarSenhaApi,
  obterDicaPalavraChaveApi
} from '../services/authService'
import { ApiError } from '../services/api'

export default function LoginPage({ onLogin }) {
  const { login } = useAuth()
  const isMobile = useIsMobile()

  const [mode, setMode] = useState('login')
  const [role, setRole] = useState('aluno')
  const [nome, setNome] = useState('')
  const [palavraChave, setPalavraChave] = useState('')
  const [palavraChaveDica, setPalavraChaveDica] = useState('')
  const [mostrarPalavraChave, setMostrarPalavraChave] = useState(false)
  const [nomeRecupera, setNomeRecupera] = useState('')
  const [emailRecupera, setEmailRecupera] = useState('')
  const [palavraChaveRecupera, setPalavraChaveRecupera] = useState('')
  const [novaSenhaRecupera, setNovaSenhaRecupera] = useState('')
  const [recoverySuccess, setRecoverySuccess] = useState(false)
  const [dicaPalavraChave, setDicaPalavraChave] = useState(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showConfirmPass, setShowConfirmPass] = useState(false)

  const passwordRules = [
    { id: 'len', label: 'Mínimo 8 caracteres', test: p => p.length >= 8 },
    { id: 'number', label: 'Pelo menos 1 número', test: p => /[0-9]/.test(p) }
  ]
  const passwordValid =
    mode === 'register' ? passwordRules.every(r => r.test(password)) : true
  const passwordsMatch =
    mode === 'register'
      ? confirmPassword === '' || password === confirmPassword
      : true
  const [focusField, setFocusField] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const [perfisDisponiveis, setPerfisDisponiveis] = useState(null)
  const [perfilSelecionado, setPerfilSelecionado] = useState(null)

  const handleSubmit = async e => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)
    try {
      if (mode === 'login') {
        const isAdmin = email.trim().endsWith('/admin')
        const perfilParaLogin = isAdmin ? null : role
        const user = await login(email.trim(), password, perfilParaLogin)
        if (onLogin) onLogin(user)
      } else {
        if (!passwordRules.every(r => r.test(password))) {
          setError('A senha não atende aos requisitos mínimos de segurança.')
          setLoading(false)
          return
        }
        if (password !== confirmPassword) {
          setError('As senhas não coincidem.')
          setLoading(false)
          return
        }
        await registerApi({
          nome,
          email,
          password,
          perfil: role,
          palavra_chave: palavraChave || undefined,
          palavra_chave_dica: palavraChaveDica || undefined
        })
        setSuccess('Conta criada! Fazendo login...')
        const user = await login(email, password, role)
        if (onLogin) onLogin(user)
      }
    } catch (err) {
      if (err.message === 'SELECAO_PERFIL') {
        setPerfisDisponiveis(err.perfisDisponiveis)
        setPerfilSelecionado(err.perfisDisponiveis[0])
        setError('')
        setLoading(false)
        return
      }
      if (
        err instanceof ApiError &&
        (err.status === 401 || err.status === 404 || err.status === 400)
      ) {
        setError('Usuário ou senha incorreta.')
      } else {
        setError(
          err instanceof ApiError
            ? err.detail
            : 'Erro de conexão com o servidor.'
        )
      }
    } finally {
      setLoading(false)
    }
  }

  const confirmarPerfilELogin = async () => {
    if (!perfilSelecionado) return
    setLoading(true)
    setError('')
    try {
      const user = await login(email, password, perfilSelecionado)
      setPerfisDisponiveis(null)
      if (onLogin) onLogin(user)
    } catch (err) {
      setError(
        err instanceof ApiError &&
          (err.status === 401 || err.status === 404 || err.status === 400)
          ? 'Usuário ou senha incorreta.'
          : err instanceof ApiError
            ? err.detail
            : 'Erro ao entrar.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const n = nomeRecupera.trim()
    const e = emailRecupera.trim()
    if (!n || !e || mode !== 'recovery') return
    const timer = setTimeout(() => {
      obterDicaPalavraChaveApi(e)
        .then(res => {
          if (res?.dica) setDicaPalavraChave(res.dica)
        })
        .catch(() => {})
    }, 600)
    return () => clearTimeout(timer)
  }, [nomeRecupera, emailRecupera, mode])

  const handleRecuperarSenha = async () => {
    setError('')
    if (
      !nomeRecupera ||
      !emailRecupera ||
      !palavraChaveRecupera ||
      !novaSenhaRecupera
    ) {
      setError('Preencha todos os campos.')
      return
    }
    if (novaSenhaRecupera.length < 6) {
      setError('A nova senha deve ter pelo menos 6 caracteres.')
      return
    }
    setLoading(true)
    try {
      await recuperarSenhaApi({
        nome: nomeRecupera,
        email: emailRecupera,
        palavraChave: palavraChaveRecupera,
        novaSenha: novaSenhaRecupera
      })
      setRecoverySuccess(true)
      setDicaPalavraChave(null)
    } catch (err) {
      setError(
        err instanceof ApiError ? err.detail : 'Erro ao recuperar senha.'
      )
    } finally {
      setLoading(false)
    }
  }

  if (mode === 'recovery') {
    return (
      <div className="min-h-screen flex flex-col font-sans bg-gray-50">
        <div className="flex-1 flex items-center justify-center px-4 py-6">
          <div className="w-full max-w-[420px] bg-white rounded-[20px] px-8 py-10 border border-gray-200 shadow-[0_4px_24px_rgba(0,0,0,0.06)]">
            <div className="text-center mb-7">
              <div className="font-sora text-[26px] font-bold text-blue-600">
                AdaptIA
              </div>
            </div>

            {recoverySuccess ? (
              <div className="text-center py-4">
                <div className="text-[52px] mb-4">✅</div>
                <div className="font-sora text-[18px] font-bold text-green-600 mb-2">
                  Senha redefinida!
                </div>
                <p className="text-sm text-gray-500 mb-6">
                  Sua senha foi alterada com sucesso. Faça login com a nova
                  senha.
                </p>
                <button
                  onClick={() => {
                    setMode('login')
                    setRecoverySuccess(false)
                    setNomeRecupera('')
                    setEmailRecupera('')
                    setPalavraChaveRecupera('')
                    setNovaSenhaRecupera('')
                    setError('')
                  }}
                  className="py-3 px-8 text-white border-none rounded-[10px] text-sm font-semibold cursor-pointer font-sora"
                  style={{
                    background: 'linear-gradient(135deg,#1a6cf6,#4b8aff)'
                  }}
                >
                  Ir para o login →
                </button>
              </div>
            ) : (
              <>
                <h2 className="font-sora text-xl font-bold text-gray-800 mb-1.5">
                  Recuperar senha
                </h2>
                <p className="text-[13px] text-gray-500 mb-6 leading-relaxed">
                  Informe seus dados e a palavra-chave de recuperação para
                  redefinir sua senha.
                </p>
                <div className="flex flex-col gap-3.5">
                  <div>
                    <label className="text-[13px] font-medium text-gray-600 block mb-1.5">
                      Nome completo
                    </label>
                    <input
                      type="text"
                      placeholder="Como cadastrado na conta"
                      value={nomeRecupera}
                      onChange={e => {
                        setNomeRecupera(e.target.value)
                        setDicaPalavraChave(null)
                      }}
                      className="w-full py-[11px] px-[14px] border-[1.5px] border-gray-200 rounded-[10px] text-sm text-gray-800 outline-none box-border"
                    />
                  </div>
                  <div>
                    <label className="text-[13px] font-medium text-gray-600 block mb-1.5">
                      E-mail de cadastro
                    </label>
                    <input
                      type="email"
                      placeholder="seu@email.com"
                      value={emailRecupera}
                      onChange={e => {
                        setEmailRecupera(e.target.value)
                        setDicaPalavraChave(null)
                      }}
                      className="w-full py-[11px] px-[14px] border-[1.5px] border-gray-200 rounded-[10px] text-sm text-gray-800 outline-none box-border"
                    />
                  </div>
                  {dicaPalavraChave && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-[10px] px-[14px] py-3 text-[13px] text-yellow-800">
                      💡 <strong>Dica da palavra-chave:</strong>{' '}
                      {dicaPalavraChave}
                    </div>
                  )}
                  <div>
                    <label className="text-[13px] font-medium text-gray-600 block mb-1.5">
                      Palavra-chave de recuperação
                    </label>
                    <input
                      type="password"
                      placeholder="Sua palavra-chave secreta"
                      value={palavraChaveRecupera}
                      onChange={e => setPalavraChaveRecupera(e.target.value)}
                      className="w-full py-[11px] px-[14px] border-[1.5px] border-gray-200 rounded-[10px] text-sm text-gray-800 outline-none box-border"
                    />
                  </div>
                  <div>
                    <label className="text-[13px] font-medium text-gray-600 block mb-1.5">
                      Nova senha
                    </label>
                    <input
                      type="password"
                      placeholder="Mínimo 6 caracteres"
                      value={novaSenhaRecupera}
                      onChange={e => setNovaSenhaRecupera(e.target.value)}
                      onKeyDown={e =>
                        e.key === 'Enter' && handleRecuperarSenha()
                      }
                      className="w-full py-[11px] px-[14px] border-[1.5px] border-gray-200 rounded-[10px] text-sm text-gray-800 outline-none box-border"
                    />
                  </div>
                  {error && (
                    <div className="bg-red-100 border border-red-300 rounded-lg px-[14px] py-[10px] text-[13px] text-red-600">
                      {error}
                    </div>
                  )}
                  <button
                    onClick={handleRecuperarSenha}
                    disabled={loading}
                    className={`w-full p-[13px] border-none rounded-[10px] text-sm font-semibold font-sora transition-colors ${loading ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'text-white cursor-pointer'}`}
                    style={{
                      background: loading
                        ? undefined
                        : 'linear-gradient(135deg,#1a6cf6,#4b8aff)'
                    }}
                  >
                    {loading ? 'Verificando...' : 'Redefinir senha →'}
                  </button>
                </div>
                <div className="text-center mt-5">
                  <button
                    onClick={() => {
                      setMode('login')
                      setError('')
                    }}
                    className="bg-transparent border-none cursor-pointer text-[13px] text-gray-400 p-0"
                  >
                    ← Voltar para o login
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div
      className={`min-h-screen font-sans bg-gray-50 flex ${isMobile ? 'flex-col' : 'flex-row'}`}
    >
      {!isMobile && (
        <div
          className="w-[45%] flex flex-col justify-between p-12 relative overflow-hidden"
          style={{
            background:
              'linear-gradient(145deg, #1251c0 0%, #1a6cf6 50%, #4b8aff 100%)'
          }}
        >
          <div className="absolute w-[320px] h-[320px] rounded-full bg-white/[0.06] top-[-80px] right-[-80px]" />
          <div className="absolute w-[200px] h-[200px] rounded-full bg-white/[0.05] bottom-20 left-[-60px]" />
          <div className="absolute w-[120px] h-[120px] rounded-full bg-white/[0.07] bottom-[200px] right-[60px]" />
          <div className="relative z-10">
            <div className="font-sora text-[28px] font-bold text-white tracking-[-0.5px]">
              AdaptIA
            </div>
            <div className="text-[13px] text-white/65 mt-1">
              Plataforma de Conteúdo Adaptativo
            </div>
          </div>
          <div className="relative z-10">
            <div className="font-sora text-[36px] font-bold text-white leading-tight mb-4">
              Aprenda no
              <br />
              seu próprio
              <br />
              ritmo.
            </div>
            <div className="text-[15px] text-white/75 leading-[1.7] max-w-[340px]">
              Nossa IA analisa seu desempenho e recomenda o caminho de estudo
              ideal para cada aluno.
            </div>
            <div className="mt-8 flex flex-col gap-3.5">
              {[
                { icon: '🎯', text: 'Recomendações personalizadas por IA' },
                { icon: '📊', text: 'Progresso em tempo real' },
                { icon: '🔔', text: 'Alertas inteligentes para professores' },
                { icon: '🏆', text: 'Sistema de conquistas e sequências' }
              ].map((f, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center text-[13px] shrink-0">
                    {f.icon}
                  </div>
                  <div className="text-sm text-white/85">{f.text}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="relative z-10 text-[12px] text-white/40">
            Faculdade Uniessa · Sistemas de Informação · 2026/1
          </div>
        </div>
      )}

      <div
        className={`flex-1 flex items-center justify-center ${isMobile ? 'px-5 py-8' : 'px-8 py-12'}`}
      >
        <div className={`w-full ${isMobile ? 'max-w-full' : 'max-w-[420px]'}`}>
          {isMobile && (
            <div className="text-center mb-6">
              <div className="font-sora text-[26px] font-bold text-blue-600">
                AdaptIA
              </div>
              <div className="text-[12px] text-gray-400 mt-0.5">
                Plataforma de Conteúdo Adaptativo
              </div>
            </div>
          )}

          <div className="font-sora text-[26px] font-bold text-gray-800 mb-2">
            {mode === 'login' ? 'Bem-vindo de volta' : 'Criar conta'}
          </div>
          <div className="text-sm text-gray-500 mb-9">
            {mode === 'login'
              ? 'Selecione seu perfil e acesse sua conta'
              : 'Preencha os dados para se cadastrar'}
          </div>

          <div className="flex bg-gray-100 rounded-[10px] p-1 mb-7">
            {['aluno', 'professor'].map(r => (
              <button
                key={r}
                className={`flex-1 py-[9px] border-none rounded-lg text-[13px] font-medium cursor-pointer transition-all ${role === r ? 'bg-white text-blue-600 shadow-[0_1px_4px_rgba(0,0,0,0.1)]' : 'bg-transparent text-gray-500'}`}
                onClick={() => {
                  setRole(r)
                  setError('')
                  setPerfisDisponiveis(null)
                }}
                type="button"
              >
                {r === 'aluno' ? '👨‍🎓 Sou Aluno' : '👩‍🏫 Sou Professor'}
              </button>
            ))}
          </div>

          {error && (
            <div className="bg-red-100 text-red-800 text-[13px] px-[14px] py-[10px] rounded-lg mb-4 border border-red-200">
              {error}
            </div>
          )}
          {success && (
            <div className="bg-green-100 text-green-800 text-[13px] px-[14px] py-[10px] rounded-lg mb-4 border border-green-300">
              {success}
            </div>
          )}

          {perfisDisponiveis && (
            <div className="bg-white border-[1.5px] border-gray-200 rounded-xl p-5 mb-4">
              <div className="text-sm font-semibold text-gray-800 mb-3">
                Esta conta tem múltiplos perfis. Com qual deseja entrar?
              </div>
              <div className="flex gap-2.5">
                {perfisDisponiveis.map(p => (
                  <button
                    key={p}
                    type="button"
                    className={`flex-1 py-[10px] border-[1.5px] rounded-lg text-[13px] font-medium cursor-pointer transition-all ${perfilSelecionado === p ? 'border-blue-600 bg-blue-50 text-blue-600' : 'border-gray-200 bg-gray-50 text-gray-700'}`}
                    onClick={() => setPerfilSelecionado(p)}
                  >
                    {p === 'aluno'
                      ? '👨‍🎓 Aluno'
                      : p === 'professor'
                        ? '👩‍🏫 Professor'
                        : p}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className={`w-full mt-3.5 p-[13px] border-none rounded-[10px] text-sm font-semibold font-sora text-white cursor-pointer ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
                style={{
                  background: 'linear-gradient(135deg,#1a6cf6,#4b8aff)'
                }}
                onClick={confirmarPerfilELogin}
                disabled={loading}
              >
                {loading ? 'Entrando...' : 'Confirmar e entrar →'}
              </button>
            </div>
          )}

          {!perfisDisponiveis && (
            <form onSubmit={handleSubmit}>
              {mode === 'register' && (
                <div className="mb-[18px]">
                  <label className="block text-[13px] font-medium text-gray-700 mb-[7px]">
                    Nome completo
                  </label>
                  <input
                    className={`w-full py-[11px] px-[14px] border-[1.5px] rounded-[10px] text-sm text-gray-800 bg-white outline-none transition-colors box-border ${focusField === 'nome' ? 'border-blue-600' : 'border-gray-200'}`}
                    value={nome}
                    onChange={e => setNome(e.target.value)}
                    onFocus={() => setFocusField('nome')}
                    onBlur={() => setFocusField(null)}
                    placeholder="Seu nome completo"
                    required
                    minLength={2}
                  />
                </div>
              )}
              <div className="mb-[18px]">
                <label className="block text-[13px] font-medium text-gray-700 mb-[7px]">
                  E-mail
                </label>
                <input
                  className={`w-full py-[11px] px-[14px] border-[1.5px] rounded-[10px] text-sm text-gray-800 bg-white outline-none transition-colors box-border ${focusField === 'email' ? 'border-blue-600' : 'border-gray-200'}`}
                  type="text"
                  placeholder="seu@escola.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  onFocus={() => setFocusField('email')}
                  onBlur={() => setFocusField(null)}
                  required
                />
              </div>
              <div className="mb-[18px]">
                <label className="block text-[13px] font-medium text-gray-700 mb-[7px]">
                  Senha
                </label>
                <div className="relative">
                  <input
                    className={`w-full py-[11px] pl-[14px] pr-11 border-[1.5px] rounded-[10px] text-sm text-gray-800 bg-white outline-none transition-colors box-border ${focusField === 'pass' ? 'border-blue-600' : 'border-gray-200'}`}
                    type={showPass ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    onFocus={() => setFocusField('pass')}
                    onBlur={() => setFocusField(null)}
                    required
                    minLength={8}
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 bg-transparent border-none cursor-pointer text-base text-gray-400 p-1"
                    onClick={() => setShowPass(!showPass)}
                  >
                    {showPass ? '🙈' : '👁'}
                  </button>
                </div>
                {mode === 'register' && password.length > 0 && (
                  <div className="mt-2.5 flex flex-col gap-1.5">
                    {passwordRules.map(r => {
                      const ok = r.test(password)
                      return (
                        <div key={r.id} className="flex items-center gap-1.5">
                          <span
                            style={{
                              fontSize: 12,
                              color: ok ? '#16a34a' : '#94a3b8'
                            }}
                          >
                            {ok ? '✓' : '○'}
                          </span>
                          <span
                            style={{
                              fontSize: 11,
                              color: ok ? '#16a34a' : '#94a3b8',
                              transition: 'color .2s'
                            }}
                          >
                            {r.label}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>

              {mode === 'register' && (
                <div className="mb-[18px]">
                  <label className="block text-[13px] font-medium text-gray-700 mb-[7px]">
                    Confirmar senha
                  </label>
                  <div className="relative">
                    <input
                      className={`w-full py-[11px] pl-[14px] pr-11 border-[1.5px] rounded-[10px] text-sm text-gray-800 bg-white outline-none transition-colors box-border ${
                        confirmPassword.length > 0 &&
                        password !== confirmPassword
                          ? 'border-red-400'
                          : focusField === 'confirmPass'
                            ? 'border-blue-600'
                            : 'border-gray-200'
                      }`}
                      type={showConfirmPass ? 'text' : 'password'}
                      placeholder="••••••••"
                      value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)}
                      onFocus={() => setFocusField('confirmPass')}
                      onBlur={() => setFocusField(null)}
                      required
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 -translate-y-1/2 bg-transparent border-none cursor-pointer text-base text-gray-400 p-1"
                      onClick={() => setShowConfirmPass(v => !v)}
                    >
                      {showConfirmPass ? '🙈' : '👁'}
                    </button>
                  </div>
                  {confirmPassword.length > 0 &&
                    password !== confirmPassword && (
                      <p className="text-[11px] text-red-500 mt-1.5">
                        As senhas não coincidem.
                      </p>
                    )}
                  {confirmPassword.length > 0 &&
                    password === confirmPassword && (
                      <p className="text-[11px] text-green-600 mt-1.5">
                        ✓ Senhas coincidem.
                      </p>
                    )}
                </div>
              )}

              {mode === 'register' && (
                <>
                  <div className="mb-[18px]">
                    <label className="block text-[13px] font-medium text-gray-700 mb-[7px]">
                      Palavra-chave de recuperação
                      <span className="text-gray-400 font-normal ml-1.5">
                        (opcional, mas recomendada)
                      </span>
                    </label>
                    <div className="relative">
                      <input
                        className={`w-full py-[11px] pl-[14px] pr-11 border-[1.5px] rounded-[10px] text-sm text-gray-800 bg-white outline-none transition-colors box-border ${focusField === 'pchave' ? 'border-blue-600' : 'border-gray-200'}`}
                        type={mostrarPalavraChave ? 'text' : 'password'}
                        placeholder="Ex: nome do seu pet, escola primária..."
                        value={palavraChave}
                        onChange={e => setPalavraChave(e.target.value)}
                        onFocus={() => setFocusField('pchave')}
                        onBlur={() => setFocusField(null)}
                        minLength={3}
                      />
                      <button
                        type="button"
                        className="absolute right-3 top-1/2 -translate-y-1/2 bg-transparent border-none cursor-pointer text-base text-gray-400 p-1"
                        onClick={() => setMostrarPalavraChave(v => !v)}
                      >
                        {mostrarPalavraChave ? '🙈' : '👁'}
                      </button>
                    </div>
                  </div>
                  {palavraChave && (
                    <div className="mb-[18px]">
                      <label className="block text-[13px] font-medium text-gray-700 mb-[7px]">
                        Dica para lembrar a palavra-chave
                        <span className="text-gray-400 font-normal ml-1.5">
                          (visível no perfil)
                        </span>
                      </label>
                      <input
                        className={`w-full py-[11px] px-[14px] border-[1.5px] rounded-[10px] text-sm text-gray-800 bg-white outline-none transition-colors box-border ${focusField === 'dica' ? 'border-blue-600' : 'border-gray-200'}`}
                        placeholder="Ex: Animal favorito de infância"
                        value={palavraChaveDica}
                        onChange={e => setPalavraChaveDica(e.target.value)}
                        onFocus={() => setFocusField('dica')}
                        onBlur={() => setFocusField(null)}
                        maxLength={200}
                      />
                    </div>
                  )}
                </>
              )}

              {mode === 'login' && (
                <div className="flex justify-end -mt-2.5 mb-5">
                  <span
                    className="text-xs text-blue-600 cursor-pointer"
                    onClick={() => {
                      setMode('recovery')
                      setError('')
                      setSuccess('')
                    }}
                    role="button"
                  >
                    Esqueci minha senha
                  </span>
                </div>
              )}

              <button
                type="submit"
                className={`w-full p-[13px] border-none rounded-[10px] text-[15px] font-semibold font-sora text-white cursor-pointer transition-opacity ${loading ? 'opacity-70 cursor-not-allowed' : ''} ${mode === 'register' ? 'mt-2' : ''}`}
                style={{
                  background: 'linear-gradient(135deg,#1a6cf6,#4b8aff)'
                }}
                disabled={loading}
              >
                {loading
                  ? mode === 'login'
                    ? 'Entrando...'
                    : 'Criando conta...'
                  : mode === 'login'
                    ? 'Entrar na plataforma →'
                    : 'Criar conta →'}
              </button>
            </form>
          )}

          <div className="flex items-center gap-3 my-6 text-gray-400 text-xs">
            <div className="flex-1 h-px bg-gray-200" />
            <span>{mode === 'login' ? 'ou' : 'já tem conta?'}</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          <div
            className="text-center mt-5 text-[13px] text-gray-500 cursor-pointer"
            onClick={() => {
              setMode(m => (m === 'login' ? 'register' : 'login'))
              setError('')
              setSuccess('')
              setPerfisDisponiveis(null)
            }}
          >
            {mode === 'login'
              ? 'Não tem conta? Cadastre-se gratuitamente'
              : 'Voltar para o login'}
          </div>
        </div>
      </div>
    </div>
  )
}
