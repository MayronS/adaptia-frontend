import { api } from './api'

export async function loginApi(email, password, perfil = null) {
  // Envia o perfil desejado quando informado (usuários com múltiplos perfis)
  const body = { email, password }
  if (perfil) body.perfil = perfil

  const data = await api.post('/auth/login', body)

  // Backend retorna requer_selecao_perfil quando o usuário tem múltiplos perfis
  // e não informou qual quer usar — propaga para o chamador tratar
  if (data?.requer_selecao_perfil) {
    const err = new Error('SELECAO_PERFIL')
    err.perfisDisponiveis = data.perfis_disponiveis
    throw err
  }

  // Decodifica o payload do JWT para pegar id e perfil_ativo
  const payload = JSON.parse(atob(data.access_token.split('.')[1]))

  const user = {
    id: payload.sub,
    perfil: payload.perfil_ativo, // ← campo correto do novo backend
    role: payload.perfil_ativo, // compatibilidade com App.jsx
    perfis: data.perfis ?? [], // todos os perfis ativos da conta
    name: '',
    initials: '',
    token: data.access_token
  }

  localStorage.setItem('adaptia_token', data.access_token)
  localStorage.setItem('adaptia_user', JSON.stringify(user))
  return user
}

export async function registerApi({
  nome,
  email,
  password,
  perfil = 'aluno',
  palavra_chave,
  palavra_chave_dica
}) {
  return api.post('/auth/register', {
    nome,
    email,
    password,
    perfil,
    palavra_chave,
    palavra_chave_dica
  })
}

export function logoutApi() {
  localStorage.removeItem('adaptia_token')
  localStorage.removeItem('adaptia_user')
  window.dispatchEvent(new Event('adaptia:logout'))
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem('adaptia_user')
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export async function recuperarSenhaApi({
  nome,
  email,
  palavraChave,
  novaSenha
}) {
  return api.post('/auth/recuperar-senha', {
    nome,
    email,
    palavra_chave: palavraChave,
    nova_senha: novaSenha
  })
}

export async function obterDicaPalavraChaveApi(email) {
  return api.get(`/auth/palavra-chave-dica?email=${encodeURIComponent(email)}`)
}
