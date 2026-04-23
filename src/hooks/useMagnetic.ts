import { useRef, useCallback } from 'react'

export function useMagnetic(strength = 0.3, maxPx = 5) {
  const ref = useRef<HTMLDivElement>(null)

  const onMouseMove = useCallback((e: React.MouseEvent) => {
    if (!ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const x = e.clientX - rect.left - rect.width / 2
    const y = e.clientY - rect.top - rect.height / 2
    const clampedX = Math.max(-maxPx, Math.min(maxPx, x * strength))
    const clampedY = Math.max(-maxPx, Math.min(maxPx, y * strength))
    ref.current.style.transform = `translate(${clampedX}px, ${clampedY}px)`
    ref.current.style.transition = 'transform 0.15s cubic-bezier(0.25, 0.46, 0.45, 0.94)'
  }, [strength, maxPx])

  const onMouseLeave = useCallback(() => {
    if (!ref.current) return
    ref.current.style.transform = 'translate(0px, 0px)'
    ref.current.style.transition = 'transform 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)'
  }, [])

  return { ref, onMouseMove, onMouseLeave }
}
