// pages/aluno/components/MateriasTab.jsx
import { COLORS } from '../../../constants/colors'
import SubjectCard from './SubjectCard'

export default function MateriasTab({
  userSubjects,
  loading,
  removingId,
  onRemove,
  onGoSearch,
  onSelectSubject
}) {
  const avgPct = userSubjects.length
    ? Math.round(
        userSubjects.reduce((a, s) => a + s.pct, 0) / userSubjects.length
      )
    : 0
  const best = [...userSubjects].sort((a, b) => b.pct - a.pct)[0]

  return (
    <>
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1
            style={{
              fontFamily: "'Sora', sans-serif",
              fontSize: 22,
              fontWeight: 700,
              color: '#1e293b'
            }}
          >
            Minhas Matérias
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {loading
              ? 'Carregando…'
              : `${userSubjects.length} matéria${userSubjects.length !== 1 ? 's' : ''} no seu perfil de estudos`}
          </p>
        </div>
        <button
          onClick={onGoSearch}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 18px',
            background: '#1a6cf6',
            color: '#fff',
            border: 'none',
            borderRadius: 10,
            fontSize: 13,
            fontWeight: 600,
            cursor: 'pointer',
            fontFamily: "'Sora', sans-serif",
            boxShadow: '0 2px 8px rgba(26,108,246,0.3)',
            transition: 'background 0.15s'
          }}
          onMouseEnter={e => (e.currentTarget.style.background = '#1251c0')}
          onMouseLeave={e => (e.currentTarget.style.background = '#1a6cf6')}
        >
          <span className="text-base leading-none">+</span> Adicionar matéria
        </button>
      </div>

      {!loading && userSubjects.length > 0 && (
        <div className="grid grid-cols-2 gap-3 mb-6">
          {[
            {
              label: 'Média de progresso',
              value: avgPct,
              unit: '%',
              color: COLORS.green,
              isText: false
            },
            {
              label: 'Matéria em destaque',
              value: best?.name ?? '—',
              unit: '',
              color: COLORS.purple,
              isText: true
            }
          ].map((stat, i) => (
            <div
              key={i}
              className="bg-white border border-gray-200 rounded-xl px-3 py-4 sm:px-5 min-w-0"
            >
              <div className="text-[10px] sm:text-[11px] text-gray-400 uppercase tracking-[0.5px] mb-1.5 truncate">
                {stat.label}
              </div>
              <div
                className="font-bold break-words leading-tight"
                style={{
                  fontFamily: "'Sora', sans-serif",
                  fontSize: stat.isText ? 13 : 24,
                  color: stat.color
                }}
              >
                {stat.value}
                {stat.unit}
              </div>
            </div>
          ))}
        </div>
      )}

      {loading && (
        <div className="bg-white border border-gray-200 rounded-2xl p-10 text-center text-gray-400">
          Carregando matérias…
        </div>
      )}

      {!loading && userSubjects.length === 0 && (
        <div className="bg-white border-2 border-dashed border-gray-200 rounded-2xl px-8 py-14 text-center">
          <div className="text-[48px] mb-4">📚</div>
          <div
            className="text-base font-semibold text-gray-800 mb-2"
            style={{ fontFamily: "'Sora', sans-serif" }}
          >
            Nenhuma matéria encontrada
          </div>
          <div className="text-sm text-gray-500 mb-6">
            Complete tópicos e quizzes para ver seu progresso aqui.
          </div>
          <button
            onClick={onGoSearch}
            style={{
              padding: '10px 24px',
              background: '#1a6cf6',
              color: '#fff',
              border: 'none',
              borderRadius: 10,
              fontSize: 14,
              fontWeight: 600,
              cursor: 'pointer',
              fontFamily: "'Sora', sans-serif"
            }}
          >
            Pesquisar matérias
          </button>
        </div>
      )}

      {!loading && userSubjects.length > 0 && (
        <div
          className="grid gap-4"
          style={{
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))'
          }}
        >
          {userSubjects.map(sub => (
            <SubjectCard
              key={sub.materia_id ?? sub.id}
              subject={sub}
              isRemoving={removingId === (sub.materia_id ?? sub.id)}
              onRemove={() => onRemove(sub.materia_id ?? sub.id)}
              onSelect={() => onSelectSubject?.(sub)}
            />
          ))}
          <button
            onClick={onGoSearch}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              padding: '32px 20px',
              background: 'transparent',
              border: '2px dashed #cbd5e1',
              borderRadius: 16,
              cursor: 'pointer',
              color: '#94a3b8',
              fontSize: 13,
              fontWeight: 500,
              transition: 'all 0.2s',
              minHeight: 160
            }}
            onMouseEnter={e => {
              e.currentTarget.style.borderColor = '#1a6cf6'
              e.currentTarget.style.color = '#1a6cf6'
              e.currentTarget.style.background = '#f0f5ff'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.borderColor = '#cbd5e1'
              e.currentTarget.style.color = '#94a3b8'
              e.currentTarget.style.background = 'transparent'
            }}
          >
            <span className="text-[28px]">+</span>
            <span>Adicionar matéria</span>
          </button>
        </div>
      )}
    </>
  )
}
