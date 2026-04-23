import React from 'react';

export const AmbientBlobs: React.FC = () => {
  return (
    <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: -1, overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          top: '-10%',
          left: '-10%',
          width: '600px',
          height: '600px',
          backgroundColor: 'rgba(108,99,255,0.12)',
          filter: 'blur(120px)',
          borderRadius: '50%',
          animation: 'blob-float 8s ease-in-out infinite alternate'
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: '5%',
          right: '-5%',
          width: '500px',
          height: '500px',
          backgroundColor: 'rgba(0,229,176,0.08)',
          filter: 'blur(100px)',
          borderRadius: '50%',
          animation: 'blob-float 9s ease-in-out infinite alternate 2s'
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: '-15%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '700px',
          height: '700px',
          backgroundColor: 'rgba(255,107,107,0.06)',
          filter: 'blur(140px)',
          borderRadius: '50%',
          animation: 'blob-pulse 10s ease-in-out infinite alternate'
        }}
      />
      <style>{`
        @keyframes blob-float {
          0% { transform: translateY(0); }
          100% { transform: translateY(-20px); }
        }
        @keyframes blob-pulse {
          0% { transform: translateX(-50%) scale(1); opacity: 0.8; }
          100% { transform: translateX(-50%) scale(1.05); opacity: 1; }
        }
      `}</style>
    </div>
  );
};
