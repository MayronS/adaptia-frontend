// hooks/useToast.js
import { useState, useCallback } from 'react'

export function useToast() {
  const [toast, setToast] = useState({ msg: '', type: 'success' })
  const show = useCallback((msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast({ msg: '' }), 3500)
  }, [])
  return { toast, show }
}
