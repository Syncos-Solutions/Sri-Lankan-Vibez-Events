'use client'
// src/components/modals/ModalBackdrop.tsx

import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface Props {
  onClose: () => void
  maxWidth?: number
  isDark?: boolean
  children: React.ReactNode
}

export default function ModalBackdrop({ onClose, maxWidth = 680, isDark = true, children }: Props) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[300] flex items-center justify-center p-4 sm:p-6"
        style={{ background: 'rgba(0,0,0,0.88)', backdropFilter: 'blur(10px)' }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={e => { if (e.target === e.currentTarget) onClose() }}
      >
        <motion.div
          // FIX 4: modal-shell class handles bg + border for both themes via CSS
          className="modal-shell relative w-full overflow-y-auto rounded-2xl"
          style={{
            maxWidth,
            maxHeight: '92vh',
            scrollbarWidth: 'thin',
            scrollbarColor: '#eb5a02 transparent',
          }}
          initial={{ scale: 0.93, y: 28, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.93, y: 28, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 320, damping: 30 }}
        >
          {/* Close button */}
          <button
            onClick={onClose}
            aria-label="Close"
            className="absolute top-3 right-3 z-20 w-8 h-8 rounded-full flex items-center justify-center text-sm transition-colors"
            style={{
              background: isDark ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.08)',
              color: isDark ? '#ffffff' : '#000000',
              border: 'none',
              cursor: 'pointer',
            }}
            onMouseEnter={e => (e.currentTarget.style.background = 'rgba(235,90,2,0.25)')}
            onMouseLeave={e => (e.currentTarget.style.background = isDark ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.08)')}
          >✕</button>

          {children}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
