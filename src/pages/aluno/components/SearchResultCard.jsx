// pages/aluno/components/SearchResultCard.jsx
import { useState } from 'react'
import { COLORS } from '../../../constants/colors'

export default function SearchResultCard({
  subject,
  isAdded,
  justAdded,
  isAdding,
  onAdd,
  onSelect
}) {
  const [hovered, setHovered] = useState(false)

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: 'var(--card-bg,#fff)',
        border: `1px solid ${hovered && !isAdded ? subject.color + '55' : isAdded ? subject.color + '40' : 'var(--border-color,#e2e8f0)'}`,
        borderRadius: 14,
        padding: '16px',
        transition: 'all 0.2s',
        boxShadow:
          hovered && !isAdded ? `0 4px 16px ${subject.color}15` : 'none',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {isAdded && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 3,
            background: subject.color
          }}
        />
      )}
      <div className="flex items-center gap-3 mb-3">
        <div
          className="search-subject-icon"
          style={{
            width: 40,
            height: 40,
            borderRadius: 10,
            background: subject.colorLight,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 20,
            flexShrink: 0
          }}
        >
          {subject.icon}
        </div>
        <div className="flex-1 min-w-0">
          <div
            className="text-[13px] font-bold text-gray-800"
            style={{ fontFamily: "'Sora', sans-serif" }}
          >
            {subject.name}
          </div>
          <div
            className="search-subject-badge"
            style={{
              display: 'inline-block',
              marginTop: 3,
              padding: '1px 8px',
              borderRadius: 99,
              fontSize: 10,
              fontWeight: 600,
              background: subject.colorLight,
              color: subject.color
            }}
          >
            {subject.area}
          </div>
        </div>
      </div>
      <button
        className="search-result-btn"
        onClick={isAdded ? onSelect : !isAdding ? onAdd : undefined}
        disabled={isAdding}
        style={{
          width: '100%',
          padding: '8px',
          border: isAdded ? 'none' : `1.5px solid ${subject.color}`,
          borderRadius: 8,
          fontSize: 12,
          fontWeight: 600,
          cursor: isAdding ? 'default' : 'pointer',
          background: justAdded
            ? COLORS.greenLight
            : isAdded
              ? subject.colorLight
              : isAdding
                ? subject.colorLight
                : hovered
                  ? subject.color
                  : 'var(--card-bg,#fff)',
          color: justAdded
            ? COLORS.green
            : isAdded
              ? subject.color
              : isAdding
                ? subject.color
                : hovered
                  ? '#fff'
                  : subject.color,
          transition: 'all 0.2s',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 6
        }}
      >
        {isAdding ? (
          <>⏳ Adicionando…</>
        ) : justAdded ? (
          <>
            <span>✓</span> Adicionado!
          </>
        ) : isAdded ? (
          <>
            <span>✓</span> No seu perfil
          </>
        ) : (
          <>
            <span>+</span> Adicionar ao perfil
          </>
        )}
      </button>
    </div>
  )
}
