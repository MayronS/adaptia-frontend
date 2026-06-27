// components/ui/Modal.jsx
export default function Modal({ onClose, children, maxWidth = 420 }) {
  return (
    <div
      onClick={onClose}
      className="fixed inset-0 bg-black/45 z-[1000] flex items-center justify-center p-4"
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: '#fff',
          borderRadius: 16,
          padding: '32px 28px',
          width: '100%',
          maxWidth,
          boxShadow: '0 8px 40px rgba(0,0,0,.15)'
        }}
      >
        {children}
      </div>
    </div>
  )
}
