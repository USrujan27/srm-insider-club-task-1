import React from 'react';
import { useNavigate } from 'react-router-dom';
import Hero from '../components/hero/hero-background';
import { CinematicFooter } from '../components/CinematicFooter';
import HeroGeometric from '../components/hero/HeroGeometric';
import { useSpotlight } from '../hooks/useSpotlight';
import { ThemeToggle } from '../components/ui/ThemeToggle';

const Landing: React.FC = () => {
  const navigate = useNavigate();
  const spotlightPos = useSpotlight();

  return (
    <div style={{ background: 'var(--bg)', minHeight: '100vh', color: 'var(--text)', position: 'relative' }}>
      {/* Spotlight Overlay */}
      <div
        style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          pointerEvents: 'none',
          zIndex: 0,
          background: `radial-gradient(600px circle at ${spotlightPos.x}px ${spotlightPos.y}px, rgba(108,99,255,0.07), transparent 80%)`,
        }}
      />

      {/* Navbar */}
      <nav style={{
        position: 'fixed',
        top: 0, left: 0, right: 0,
        zIndex: 50,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '1rem 2rem',
        background: 'var(--nav-bg)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderBottom: '1px solid var(--border)',
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="var(--accent)">
            <path d="M12 2L2 12l10 10 10-10L12 2z" />
          </svg>
          <span style={{ fontSize: '1.25rem', fontWeight: 700, letterSpacing: '-0.02em', color: 'var(--text)' }}>Nexus</span>
        </div>

        {/* Nav links placeholder (Catalogue/Business/Shopping removed) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }} />

        {/* Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.875rem', fontWeight: 500, cursor: 'pointer', color: 'var(--text-sub)' }}>
            English
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </div>
          <ThemeToggle />
          <button
            onClick={() => navigate('/login')}
            style={{
              padding: '0.75rem 1.5rem',
              borderRadius: '9999px',
              fontWeight: 600,
              fontSize: '0.9375rem',
              color: 'var(--text)',
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              backdropFilter: 'blur(12px)',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
          >
            Sign In
          </button>
          <button
            onClick={() => navigate('/signup')}
            style={{
              padding: '0.75rem 1.5rem',
              borderRadius: '9999px',
              fontWeight: 600,
              fontSize: '0.9375rem',
              color: '#fff',
              background: 'linear-gradient(135deg, var(--accent) 0%, #4f46e5 50%, #2563eb 100%)',
              boxShadow: 'inset 0 0 10px rgba(255,255,255,0.2), 0 4px 20px rgba(108,99,255,0.35)',
              border: 'none',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
          >
            Get Started
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <Hero
        headline={{
          line1: 'The hassle-free platform',
          line2: 'to sell globally for less',
        }}
        subtitle="Connect your bank account and start selling to the world today!"
        buttons={{
          primary: { text: 'Get Started', onClick: () => navigate('/signup') },
          secondary: { text: 'Book a Demo', onClick: () => {} },
        }}
      />

      {/* Hero Geometric Section */}
      <div style={{ position: 'relative', zIndex: 20 }}>
        <HeroGeometric />
      </div>

      {/* Cinematic Footer */}
      <div style={{ position: 'relative', zIndex: 20 }}>
        <CinematicFooter />
      </div>
    </div>
  );
};

export default Landing;
