// pages/aluno/components/PesquisaTab.jsx
import SearchResultCard from './SearchResultCard'

export default function PesquisaTab({
  searchInput,
  setSearchInput,
  searchQuery,
  setSearchQuery,
  searchFilter,
  setSearchFilter,
  searchResults,
  userSubjectIds,
  areas,
  addedId,
  addingId,
  onAdd,
  onSelectSubject
}) {
  const handleSearch = val => {
    setSearchInput(val)
    setSearchQuery(val)
  }

  return (
    <>
      <div style={{ marginBottom: 24 }}>
        <h1
          className="text-[22px] font-bold text-gray-800"
          style={{ fontFamily: "'Sora', sans-serif" }}
        >
          Pesquisar Matérias
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Encontre e adicione matérias ao seu perfil de estudos
        </p>
      </div>

      <div
        className="pesquisa-search-box bg-white border border-gray-200 rounded-2xl px-6 py-5 mb-5"
        style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}
      >
        <div className="relative mb-4">
          <span className="absolute left-[14px] top-1/2 -translate-y-1/2 text-base text-gray-400 pointer-events-none">
            🔍
          </span>
          <input
            type="text"
            placeholder="Digite o nome da matéria ou área..."
            value={searchInput}
            onChange={e => handleSearch(e.target.value)}
            className="w-full py-3 pr-4 pl-[42px] border-[1.5px] border-gray-200 rounded-[10px] text-sm text-gray-800 outline-none transition-colors box-border"
            onFocus={e => (e.target.style.borderColor = '#1a6cf6')}
            onBlur={e => (e.target.style.borderColor = '#e2e8f0')}
          />
          {searchInput && (
            <button
              onClick={() => handleSearch('')}
              style={{
                position: 'absolute',
                right: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                border: 'none',
                background: '#f1f5f9',
                borderRadius: '50%',
                width: 24,
                height: 24,
                cursor: 'pointer',
                fontSize: 14,
                color: '#64748b',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              ×
            </button>
          )}
        </div>
        <div className="flex gap-2 flex-wrap">
          {areas.map(area => (
            <button
              key={area}
              onClick={() => setSearchFilter(area)}
              style={{
                padding: '6px 14px',
                borderRadius: 99,
                fontSize: 12,
                fontWeight: 500,
                border:
                  searchFilter === area
                    ? 'none'
                    : '1px solid var(--border-color,#e2e8f0)',
                background:
                  searchFilter === area ? '#1a6cf6' : 'var(--card-bg,#fff)',
                color:
                  searchFilter === area ? '#fff' : 'var(--text-muted,#64748b)',
                cursor: 'pointer',
                transition: 'all 0.15s'
              }}
            >
              {area}
            </button>
          ))}
        </div>
      </div>

      <div className="flex justify-between items-center mb-4">
        <span style={{ fontSize: 13, color: '#64748b' }}>
          <strong style={{ color: 'var(--text-primary,#1e293b)' }}>
            {searchResults.length}
          </strong>{' '}
          matéria{searchResults.length !== 1 ? 's' : ''} encontrada
          {searchResults.length !== 1 ? 's' : ''}
          {searchQuery && (
            <span className="text-gray-400"> para "{searchQuery}"</span>
          )}
        </span>
        <span className="text-xs text-gray-400">
          {userSubjectIds.length} no seu perfil
        </span>
      </div>

      {searchResults.length === 0 ? (
        <div
          className="pesquisa-empty"
          style={{
            background: 'var(--card-bg,#fff)',
            border: '1px solid var(--border-color,#e2e8f0)',
            borderRadius: 16,
            padding: '48px 32px',
            textAlign: 'center'
          }}
        >
          <div className="text-[40px] mb-3">🔎</div>
          <div
            style={{
              fontFamily: "'Sora', sans-serif",
              fontSize: 15,
              fontWeight: 600,
              color: 'var(--text-primary,#1e293b)',
              marginBottom: 8
            }}
          >
            Nenhuma matéria encontrada
          </div>
          <div style={{ fontSize: 13, color: '#64748b' }}>
            Tente outro termo ou remova os filtros aplicados.
          </div>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
            gap: 12
          }}
        >
          {searchResults.map(subject => (
            <SearchResultCard
              key={subject.id}
              subject={subject}
              isAdded={userSubjectIds.includes(subject.id)}
              justAdded={addedId === subject.id}
              isAdding={addingId === subject.id}
              onAdd={() => onAdd(subject)}
              onSelect={
                userSubjectIds.includes(subject.id)
                  ? () => onSelectSubject?.(subject)
                  : undefined
              }
            />
          ))}
        </div>
      )}
    </>
  )
}
