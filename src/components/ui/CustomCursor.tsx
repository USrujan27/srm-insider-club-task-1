import React, { useEffect, useState } from 'react';

export const CustomCursor: React.FC = () => {
  const [mousePos, setMousePos] = useState({ x: -100, y: -100 });
  const [delayedPos, setDelayedPos] = useState({ x: -100, y: -100 });
  const [isHovering, setIsHovering] = useState(false);

  useEffect(() => {
    let animationFrameId: number;

    const onMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };

    const updateDelayedPos = () => {
      setDelayedPos((prev) => ({
        x: prev.x + (mousePos.x - prev.x) * 0.15,
        y: prev.y + (mousePos.y - prev.y) * 0.15,
      }));
      animationFrameId = requestAnimationFrame(updateDelayedPos);
    };

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (
        target.tagName.toLowerCase() === 'button' ||
        target.tagName.toLowerCase() === 'a' ||
        target.closest('button') ||
        target.closest('a') ||
        target.closest('[role="button"]') ||
        target.classList.contains('hover-card')
      ) {
        setIsHovering(true);
      } else {
        setIsHovering(false);
      }
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseover', handleMouseOver);
    animationFrameId = requestAnimationFrame(updateDelayedPos);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseover', handleMouseOver);
      cancelAnimationFrame(animationFrameId);
    };
  }, [mousePos]);

  return (
    <>
      <div
        style={{
          position: 'fixed',
          top: delayedPos.y,
          left: delayedPos.x,
          width: isHovering ? '60px' : '40px',
          height: isHovering ? '60px' : '40px',
          border: `1px solid ${isHovering ? '#00e5b0' : 'rgba(108,99,255,0.6)'}`,
          borderRadius: '50%',
          pointerEvents: 'none',
          transform: 'translate(-50%, -50%)',
          transition: 'width 0.2s ease, height 0.2s ease, border-color 0.2s ease',
          zIndex: 10000,
          willChange: 'transform, width, height'
        }}
      />
      <div
        style={{
          position: 'fixed',
          top: mousePos.y,
          left: mousePos.x,
          width: '8px',
          height: '8px',
          backgroundColor: isHovering ? '#00e5b0' : '#6c63ff',
          borderRadius: '50%',
          pointerEvents: 'none',
          transform: 'translate(-50%, -50%)',
          transition: 'background-color 0.2s ease',
          zIndex: 10000,
          willChange: 'transform'
        }}
      />
    </>
  );
};
