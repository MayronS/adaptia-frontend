import { useState, useRef, useEffect } from 'react'
import { COLORS } from '../../../constants/colors'

export default function SubjectCard({
  subject,
  isRemoving,
  onRemove,
  onSelect
}) {
  const [expanded, setExpanded] = useState(false)
  const [confirmRemove, setConfirmRemove] = useState(false)
  const cardRef = useRef(null)
  const isTouchDevice = useRef(false)

  // Detecta se é dispositivo touch
  useEffect(() => {
    isTouchDevice.current = window.matchMedia('(hover: none)').matches
  }, [])

  // Fecha o card quando o usuário toca fora dele (mobile)
  useEffect(() => {
    if (!expanded) return
    function handleOutsideTouch(e) {
      if (cardRef.current && !cardRef.current.contains(e.target)) {
        setExpanded(false)
        setConfirmRemove(false)
      }
    }
    document.addEventListener('touchstart', handleOutsideTouch, {
      passive: true
    })
    return () => document.removeEventListener('touchstart', handleOutsideTouch)
  }, [expanded])

  // No mobile: primeiro toque expande o card
  function handleCardClick(e) {
    if (!isTouchDevice.current) return // desktop usa hover, ignora
    if (!expanded) {
      setExpanded(true)
    }
  }

  // No desktop, hover controla o estado
  function handleMouseEnter() {
    if (!isTouchDevice.current) setExpanded(true)
  }
  function handleMouseLeave() {
    if (!isTouchDevice.current) {
      setExpanded(false)
      setConfirmRemove(false)
    }
  }

  const hovered = expanded

  return (
    <div
      ref={cardRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleCardClick}
      style={{
        background: '#fff',
        border: `1px solid ${hovered ? subject.color + '55' : '#e2e8f0'}`,
        borderRadius: 16,
        padding: '20px',
        transition: 'all 0.22s',
        transform: isRemoving ? 'scale(0.95)' : 'scale(1)',
        opacity: isRemoving ? 0 : 1,
        boxShadow: hovered ? `0 4px 20px ${subject.color}18` : 'none',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Top color bar */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 3,
          background: subject.color,
          borderRadius: '16px 16px 0 0'
        }}
      />

      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          marginBottom: 14
        }}
      >
        <div className="flex items-center gap-2.5">
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: 10,
              background: subject.colorLight,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 20
            }}
          >
            {subject.icon}
          </div>
          <div>
            <div
              style={{
                fontFamily: "'Sora', sans-serif",
                fontSize: 14,
                fontWeight: 700,
                color: '#1e293b'
              }}
            >
              {subject.name}
            </div>
            <div className="text-[11px] text-gray-400 mt-[1px]">
              {subject.area}
            </div>
          </div>
        </div>

        {confirmRemove ? (
          <div className="flex gap-1">
            <button
              onClick={e => {
                e.stopPropagation()
                onRemove()
              }}
              style={{
                padding: '4px 10px',
                background: COLORS.red,
                color: '#fff',
                border: 'none',
                borderRadius: 6,
                fontSize: 11,
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              Remover
            </button>
            <button
              onClick={e => {
                e.stopPropagation()
                setConfirmRemove(false)
              }}
              style={{
                padding: '4px 8px',
                background: '#f1f5f9',
                color: '#64748b',
                border: 'none',
                borderRadius: 6,
                fontSize: 11,
                cursor: 'pointer'
              }}
            >
              Cancelar
            </button>
          </div>
        ) : hovered ? (
          <button
            onClick={e => {
              e.stopPropagation()
              setConfirmRemove(true)
            }}
            title="Remover matéria"
            style={{
              width: 28,
              height: 28,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid #e2e8f0',
              borderRadius: 8,
              background: '#fff',
              cursor: 'pointer',
              fontSize: 16,
              color: '#94a3b8',
              transition: 'all 0.15s'
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = COLORS.redLight
              e.currentTarget.style.color = COLORS.red
              e.currentTarget.style.borderColor = COLORS.red
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = '#fff'
              e.currentTarget.style.color = '#94a3b8'
              e.currentTarget.style.borderColor = '#e2e8f0'
            }}
          >
            ×
          </button>
        ) : null}
      </div>

      <div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 12,
            marginBottom: 6
          }}
        >
          <span className="text-gray-500">Progresso</span>
          <span className="font-semibold" style={{ color: subject.color }}>
            {subject.pct}%
          </span>
        </div>
        <div
          style={{
            height: 6,
            background: 'var(--surface-bg,#f1f5f9)',
            borderRadius: 4,
            overflow: 'hidden'
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${subject.pct}%`,
              background: subject.color,
              borderRadius: 4,
              transition: 'width 0.6s ease'
            }}
          />
        </div>
        <div
          style={{
            marginTop: 10,
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 11,
            color: '#94a3b8'
          }}
        >
          <span>
            {subject.pct >= 80
              ? '🌟 Ótimo progresso'
              : subject.pct >= 60
                ? '📈 Bom progresso'
                : subject.pct > 0
                  ? '⚡ Precisa de atenção'
                  : '🔒 Não iniciado'}
          </span>
          <span
            style={{
              padding: '2px 8px',
              borderRadius: 99,
              background: 'var(--surface-bg,#f1f5f9)',
              color: subject.color,
              fontWeight: 600,
              fontSize: 10
            }}
          >
            {subject.pct >= 80
              ? 'Avançado'
              : subject.pct >= 60
                ? 'Intermediário'
                : subject.pct > 0
                  ? 'Iniciante'
                  : 'Bloqueado'}
          </span>
        </div>
        {hovered && !confirmRemove && (
          <button
            onClick={e => {
              e.stopPropagation()
              onSelect?.()
            }}
            style={{
              marginTop: 12,
              width: '100%',
              padding: '9px',
              background: subject.color,
              color: '#fff',
              border: 'none',
              borderRadius: 8,
              fontSize: 12,
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'opacity 0.15s'
            }}
            onMouseEnter={e => (e.currentTarget.style.opacity = '0.85')}
            onMouseLeave={e => (e.currentTarget.style.opacity = '1')}
          >
            Abrir matéria →
          </button>
        )}
      </div>
    </div>
  )
}
