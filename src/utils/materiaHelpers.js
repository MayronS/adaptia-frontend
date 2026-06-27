import { SUBJECT_META, DEFAULT_META } from '../constants/subjects'

export function enrichMateria(materia) {
  const meta = SUBJECT_META[materia.nome] ?? DEFAULT_META
  return {
    ...materia,
    name: materia.nome,
    icon: materia.icone ?? meta.icon,
    color: materia.cor ?? meta.color,
    colorLight: meta.colorLight,
    area: materia.area || meta.area
  }
}

export function groupTopicosByMateria(topicos) {
  const map = {}
  for (const t of topicos) {
    const mid = t.materia_id
    if (!map[mid]) {
      map[mid] = {
        materia_id: mid,
        nome: t.materia?.nome ?? 'Matéria',
        icone: t.materia?.icone ?? null,
        cor: t.materia?.cor ?? null,
        topicos: []
      }
    }
    map[mid].topicos.push(t)
  }
  return Object.values(map).map(m => {
    const topicosComProg = m.topicos.filter(t => t.pontuacao != null)
    const pct = topicosComProg.length
      ? Math.round(
          topicosComProg.reduce((a, t) => a + (t.pontuacao ?? 0), 0) /
            topicosComProg.length
        )
      : 0
    return { ...enrichMateria(m), pct }
  })
}
