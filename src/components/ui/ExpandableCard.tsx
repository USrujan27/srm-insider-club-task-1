import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface ExpandableCardProps {
  children: React.ReactNode
  expandedContent: React.ReactNode
  className?: string
}

export function ExpandableCard({ children, expandedContent, className = '' }: ExpandableCardProps) {
  const [expanded, setExpanded] = useState(false)

  return (
    <motion.div
      layout
      onClick={() => setExpanded(!expanded)}
      className={`cursor-pointer overflow-hidden bg-[var(--card-bg)] backdrop-blur-xl border border-[var(--card-border)] rounded-2xl p-6 shadow-[0_0_0_1px_rgba(255,255,255,0.08)] ${className}`}
      transition={{ layout: { duration: 0.4, ease: [0.4, 0, 0.2, 1] } }}
    >
      <motion.div layout="position">
        {children}
      </motion.div>
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
            className="overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            <div className="p-4 border-t border-white/8">
              {expandedContent}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
