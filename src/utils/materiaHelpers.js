const DEFAULT_COLOR = '#64748b'
const DEFAULT_ICON = '📚'
const DEFAULT_AREA = 'Geral'

export function hexToRgba(hex, alpha = 0.15) {
  const h = hex.replace('#', '')
  const full =
    h.length === 3
      ? h
          .split('')
          .map(c => c + c)
          .join('')
      : h
  const r = parseInt(full.slice(0, 2), 16)
  const g = parseInt(full.slice(2, 4), 16)
  const b = parseInt(full.slice(4, 6), 16)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

export function enrichMateria(materia) {
  const color = materia.cor ?? DEFAULT_COLOR
  return {
    ...materia,
    name: materia.nome,
    icon: materia.icone ?? DEFAULT_ICON,
    color,
    colorLight: hexToRgba(color),
    area: materia.area ?? DEFAULT_AREA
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
