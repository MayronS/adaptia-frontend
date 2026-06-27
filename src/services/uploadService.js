import { ApiError } from './api'

const BASE_URL =
  import.meta.env.VITE_API_URL ?? 'https://laribot.pythonanywhere.com'

/**
 * Faz upload de uma imagem de questão para o Cloudinary via backend.
 * @param {File} file
 * @returns {Promise<{url: string, public_id: string}>}
 */
export async function uploadQuestaoImagem(file) {
  const token = localStorage.getItem('adaptia_token')
  const formData = new FormData()
  formData.append('file', file)

  const res = await fetch(`${BASE_URL}/upload/questao-imagem`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData
  })

  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new ApiError(res.status, data.detail ?? 'Erro ao fazer upload')
  }

  return res.json()
}
