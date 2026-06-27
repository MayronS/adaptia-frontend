import { api } from './api'

// ── Aluno ─────────────────────────────────────────────────────────────────────

export function getDashboardAluno() {
  return api.get('/aluno/dashboard')
}

export function getMaterias() {
  return api.get('/aluno/materias')
}

export function adicionarMateria(materiaId) {
  return api.post(`/aluno/materias/${materiaId}/adicionar`)
}

export function getTopicos(materiaId = null) {
  const query = materiaId ? `?materia_id=${materiaId}` : ''
  return api.get(`/aluno/topicos${query}`)
}

export function getMelhoresTentativas() {
  return api.get('/aluno/tentativas/melhores')
}

export function getQuizCompleto(quizId) {
  return api.get(`/aluno/quizzes/${quizId}`)
}

export function getQuizzesTopico(topicoId) {
  return api.get(`/aluno/topicos/${topicoId}/quizzes`)
}

export function submeterTentativa(body) {
  return api.post('/aluno/tentativas', body)
}

export function gerarRecomendacoes() {
  return api.post('/aluno/recomendacoes/gerar')
}

export function marcarRecomendacaoVista(recId) {
  return api.patch(`/aluno/recomendacoes/${recId}/visualizar`)
}

// ── Professor ─────────────────────────────────────────────────────────────────

export function getDashboardProfessor() {
  return api.get('/professor/dashboard')
}

export function getProgressoAluno(alunoId) {
  return api.get(`/professor/alunos/${alunoId}/progresso`)
}

export function getTentativasAluno(alunoId) {
  return api.get(`/professor/alunos/${alunoId}/tentativas`)
}

export function getDashboardMateria(materiaId) {
  return api.get(`/professor/materias/${materiaId}/dashboard`)
}

export function getMateriasProf() {
  return api.get('/professor/materias')
}
export function criarMateriaProf(body) {
  return api.post('/professor/materias', body)
}
export function editarMateriaProf(id, body) {
  return api.put(`/professor/materias/${id}`, body)
}
export function deletarMateriaProf(id) {
  return api.delete(`/professor/materias/${id}`)
}
export function getTopicosProf(materiaId) {
  return api.get(`/professor/materias/${materiaId}/topicos`)
}
export function criarTopicoProf(materiaId, body) {
  return api.post(`/professor/materias/${materiaId}/topicos`, body)
}
export function editarTopicoProf(topicoId, body) {
  return api.put(`/professor/topicos/${topicoId}`, body)
}
export function deletarTopicoProf(topicoId) {
  return api.delete(`/professor/topicos/${topicoId}`)
}
export function getQuizzesProf(topicoId) {
  return api.get(`/professor/topicos/${topicoId}/quizzes`)
}
export function criarQuizProf(topicoId, body) {
  return api.post(`/professor/topicos/${topicoId}/quizzes`, body)
}
export function editarQuizProf(quizId, body) {
  return api.put(`/professor/quizzes/${quizId}`, body)
}
export function deletarQuizProf(quizId) {
  return api.delete(`/professor/quizzes/${quizId}`)
}
export function criarQuestaoProf(quizId, body) {
  return api.post(`/professor/quizzes/${quizId}/questoes`, body)
}
export function editarQuestaoProf(questaoId, body) {
  return api.put(`/professor/questoes/${questaoId}`, body)
}
export function deletarQuestaoProf(questaoId) {
  return api.delete(`/professor/questoes/${questaoId}`)
}

export function listarAlunosVinculados() {
  return api.get('/professor/alunos-vinculados')
}

// ── Convites (professor) ───────────────────────────────────────────────────

export function enviarConvite(alunoEmail) {
  return api.post('/professor/convites', { aluno_email: alunoEmail })
}

export function listarConvitesEnviados() {
  return api.get('/professor/convites')
}

export function cancelarConvite(vinculoId) {
  return api.delete(`/professor/convites/${vinculoId}`)
}

// ── Convites (aluno) ───────────────────────────────────────────────────────

export function listarConvitesAluno() {
  return api.get('/aluno/convites')
}

export function responderConvite(vinculoId, aceitar) {
  return api.patch(`/aluno/convites/${vinculoId}/responder`, { aceitar })
}

// ── Turmas (professor) ─────────────────────────────────────────────────────

export function listarTurmasProfessor() {
  return api.get('/turmas/professor')
}
export function criarTurma(body) {
  return api.post('/turmas/professor', body)
}
export function editarTurma(id, body) {
  return api.put(`/turmas/professor/${id}`, body)
}
export function deletarTurma(id) {
  return api.delete(`/turmas/professor/${id}`)
}
export function adicionarAlunoTurma(turmaId, alunoId) {
  return api.post(`/turmas/professor/${turmaId}/alunos/${alunoId}`)
}
export function removerAlunoTurma(turmaId, alunoId) {
  return api.delete(`/turmas/professor/${turmaId}/alunos/${alunoId}`)
}
export function criarQuizTurma(turmaId, body) {
  return api.post(`/turmas/professor/${turmaId}/quizzes`, body)
}
export function editarQuizTurma(quizId, body) {
  return api.put(`/turmas/professor/quizzes/${quizId}`, body)
}
export function deletarQuizTurma(quizId) {
  return api.delete(`/turmas/professor/quizzes/${quizId}`)
}
export function criarQuestaoTurma(quizId, body) {
  return api.post(`/turmas/professor/quizzes/${quizId}/questoes`, body)
}
export function editarQuestaoTurma(questaoId, body) {
  return api.put(`/turmas/professor/questoes/${questaoId}`, body)
}
export function deletarQuestaoTurma(questaoId) {
  return api.delete(`/turmas/professor/questoes/${questaoId}`)
}

// ── Turmas (aluno) ─────────────────────────────────────────────────────────

export function listarTurmasAluno() {
  return api.get('/turmas/aluno')
}
export function detalharTurmaAluno(turmaId) {
  return api.get(`/turmas/aluno/${turmaId}`)
}
export function submeterTentativaTurma(body) {
  return api.post('/turmas/aluno/tentativas', body)
}

// ── Quiz IA / Análise de erros ─────────────────────────────────────────────

export function getAnaliseErros() {
  return api.get('/aluno/analise-erros')
}

export function gerarQuizIA(topico, materia, nivel) {
  return api.post('/aluno/quiz-ia', { topico, materia, nivel })
}

// ── Quiz diário ────────────────────────────────────────────────────────────

export function getQuizDiario() {
  return api.get('/aluno/quiz-diario')
}

export function concluirQuizDiario(body = {}) {
  return api.post('/aluno/quiz-diario/concluir', body)
}

export function concluirQuizIA(body = {}) {
  return api.post('/aluno/quiz-ia/concluir', body)
}

export function removerMateria(materiaId) {
  return api.delete(`/aluno/materias/${materiaId}/remover`)
}

// ── Conta ─────────────────────────────────────────────────────────────────────

export function alterarSenha(senhaAtual, novaSenha) {
  return api.post('/auth/alterar-senha', {
    senha_atual: senhaAtual,
    nova_senha: novaSenha
  })
}

export function salvarPalavraChave(palavraChave, dica) {
  return api.post('/auth/palavra-chave', { palavra_chave: palavraChave, dica })
}
