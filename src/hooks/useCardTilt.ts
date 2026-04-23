import { useRef, useEffect } from 'react';

export function useCardTilt(maxTilt = 12) {
  const ref = useRef<HTMLDivElement>(null);
  const animRef = useRef<number>();

  // Use refs for mutable state that doesn't need re-renders
  const state = useRef({ targetX: 0, targetY: 0, currentX: 0, currentY: 0 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

    const onMouseMove = (e: MouseEvent) => {
      const card = ref.current;
      if (!card) return;
      const rect = card.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      state.current.targetX = ((e.clientY - cy) / (rect.height / 2)) * -maxTilt;
      state.current.targetY = ((e.clientX - cx) / (rect.width / 2)) * maxTilt;

      // Dynamic light position via CSS custom properties
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      card.style.setProperty('--mouse-x', `${x}%`);
      card.style.setProperty('--mouse-y', `${y}%`);
    };

    const animate = () => {
      const s = state.current;
      s.currentX = lerp(s.currentX, s.targetX, 0.08);
      s.currentY = lerp(s.currentY, s.targetY, 0.08);
      if (ref.current) {
        ref.current.style.transform = `
          perspective(1000px)
          rotateX(${s.currentX}deg)
          rotateY(${s.currentY}deg)
          translateZ(30px)
          scale(1.04)
        `;
      }
      animRef.current = requestAnimationFrame(animate);
    };

    const onMouseEnter = () => {
      cancelAnimationFrame(animRef.current!);
      animRef.current = requestAnimationFrame(animate);
      if (ref.current) {
        ref.current.style.transition = 'box-shadow 0.3s ease';
        ref.current.style.boxShadow = `
          0 30px 60px rgba(0,0,0,0.6),
          0 0 40px rgba(108,99,255,0.2),
          inset 0 1px 0 rgba(255,255,255,0.15)
        `;
        ref.current.style.zIndex = '20';
      }
    };

    const onMouseLeave = () => {
      cancelAnimationFrame(animRef.current!);
      state.current.targetX = 0;
      state.current.targetY = 0;

      const resetLoop = () => {
        const s = state.current;
        s.currentX = lerp(s.currentX, 0, 0.08);
        s.currentY = lerp(s.currentY, 0, 0.08);
        if (ref.current) {
          ref.current.style.transform = `
            perspective(1000px)
            rotateX(${s.currentX}deg)
            rotateY(${s.currentY}deg)
            translateZ(0px)
            scale(1)
          `;
        }
        if (Math.abs(s.currentX) > 0.01 || Math.abs(s.currentY) > 0.01) {
          animRef.current = requestAnimationFrame(resetLoop);
        } else {
          if (ref.current) {
            ref.current.style.boxShadow = '';
            ref.current.style.zIndex = '';
          }
        }
      };
      animRef.current = requestAnimationFrame(resetLoop);
    };

    el.addEventListener('mousemove', onMouseMove);
    el.addEventListener('mouseenter', onMouseEnter);
    el.addEventListener('mouseleave', onMouseLeave);
    el.style.willChange = 'transform';
    el.style.backfaceVisibility = 'hidden';
    el.style.transformStyle = 'preserve-3d';

    return () => {
      el.removeEventListener('mousemove', onMouseMove);
      el.removeEventListener('mouseenter', onMouseEnter);
      el.removeEventListener('mouseleave', onMouseLeave);
      cancelAnimationFrame(animRef.current!);
    };
  }, [maxTilt]);

  return { ref };
}
