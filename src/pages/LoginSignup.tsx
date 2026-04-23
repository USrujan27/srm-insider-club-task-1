import React, { useRef, useState, useEffect, Component, type ReactNode } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useGoogleLogin } from '@react-oauth/google';
import styles from './LoginSignup.module.css';
import { GlowCard } from '../components/ui/glow-card';

// ─── Google SVG icon ──────────────────────────────────────────────────────────
const GoogleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
  </svg>
);

// ─── Error boundary to catch silent crashes ───────────────────────────────────
class ErrorBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() { return { hasError: true }; }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

// ─── Left panel: WebGL canvas with graceful fallback ─────────────────────────
function LeftPanelCanvas({ bgPos }: { bgPos: { x: number; y: number } }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let gl: WebGL2RenderingContext | null = null;
    try {
      gl = canvas.getContext('webgl2');
      if (!gl) { setFailed(true); return; }
    } catch { setFailed(true); return; }

    const glCtx = gl;
    const dpr = Math.max(1, 0.5 * window.devicePixelRatio);

    const resize = () => {
      canvas.width = canvas.offsetWidth * dpr || 600;
      canvas.height = canvas.offsetHeight * dpr || 800;
      glCtx.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();

    const shaderSrc = `#version 300 es
precision highp float;
out vec4 O;
uniform vec2 resolution;
uniform float time;
#define FC gl_FragCoord.xy
#define T time
#define R resolution
#define MN min(R.x,R.y)
float rnd(vec2 p){p=fract(p*vec2(12.9898,78.233));p+=dot(p,p+34.56);return fract(p.x*p.y);}
float noise(in vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);float a=rnd(i),b=rnd(i+vec2(1,0)),c=rnd(i+vec2(0,1)),d=rnd(i+1.);return mix(mix(a,b,u.x),mix(c,d,u.x),u.y);}
float fbm(vec2 p){float t=.0,a=1.;mat2 m=mat2(1.,-.5,.2,1.2);for(int i=0;i<5;i++){t+=a*noise(p);p*=2.*m;a*=.5;}return t;}
float clouds(vec2 p){float d=1.,t=.0;for(float i=.0;i<3.;i++){float a=d*fbm(i*10.+p.x*.2+.2*(1.+i)*p.y+d+i*i+p);t=mix(t,d,a);d=a;p*=2./(i+1.);}return t;}
void main(void){
  vec2 uv=(FC-.5*R)/MN,st=uv*vec2(2,1);
  vec3 col=vec3(0);
  float bg=clouds(vec2(st.x+T*.5,-st.y));
  uv*=1.-.3*(sin(T*.2)*.5+.5);
  for(float i=1.;i<12.;i++){
    uv+=.1*cos(i*vec2(.1+.01*i,.8)+i*i+T*.5+.1*uv.x);
    vec2 p=uv;float d=length(p);
    col+=.00125/d*(cos(sin(i)*vec3(1,2,3))+1.);
    float b=noise(i+p+bg*1.731);
    col+=.002*b/length(max(p,vec2(b*p.x*.02,p.y)));
    col=mix(col,vec3(bg*.1,bg*.05,bg*.25),d);
  }
  O=vec4(col,1);
}`;

    try {
      const vs = glCtx.createShader(glCtx.VERTEX_SHADER)!;
      glCtx.shaderSource(vs, `#version 300 es\nprecision highp float;\nin vec4 position;\nvoid main(){gl_Position=position;}`);
      glCtx.compileShader(vs);

      const fs = glCtx.createShader(glCtx.FRAGMENT_SHADER)!;
      glCtx.shaderSource(fs, shaderSrc);
      glCtx.compileShader(fs);

      if (!glCtx.getShaderParameter(fs, glCtx.COMPILE_STATUS)) throw new Error('Shader failed');

      const prog = glCtx.createProgram()!;
      glCtx.attachShader(prog, vs);
      glCtx.attachShader(prog, fs);
      glCtx.linkProgram(prog);
      glCtx.useProgram(prog);

      const buf = glCtx.createBuffer();
      glCtx.bindBuffer(glCtx.ARRAY_BUFFER, buf);
      glCtx.bufferData(glCtx.ARRAY_BUFFER, new Float32Array([-1,1,-1,-1,1,1,1,-1]), glCtx.STATIC_DRAW);
      const pos = glCtx.getAttribLocation(prog, 'position');
      glCtx.enableVertexAttribArray(pos);
      glCtx.vertexAttribPointer(pos, 2, glCtx.FLOAT, false, 0, 0);

      const resLoc = glCtx.getUniformLocation(prog, 'resolution');
      const timeLoc = glCtx.getUniformLocation(prog, 'time');

      const loop = (now: number) => {
        glCtx.uniform2f(resLoc, canvas.width, canvas.height);
        glCtx.uniform1f(timeLoc, now * 1e-3);
        glCtx.drawArrays(glCtx.TRIANGLE_STRIP, 0, 4);
        rafRef.current = requestAnimationFrame(loop);
      };
      rafRef.current = requestAnimationFrame(loop);
    } catch { setFailed(true); }

    return () => { cancelAnimationFrame(rafRef.current); };
  }, []);

  if (failed) {
    return (
      <div style={{
        position: 'absolute', inset: 0,
        background: 'linear-gradient(135deg, rgba(108,99,255,0.3) 0%, rgba(0,229,176,0.12) 60%, rgba(79,70,229,0.2) 100%)',
      }} />
    );
  }

  return (
    <div style={{
      position: 'absolute', top: '-10%', left: '-10%',
      width: '120%', height: '120%',
      transform: `translate(${bgPos.x}%, ${bgPos.y}%)`,
      zIndex: 0,
    }}>
      <canvas
        ref={canvasRef}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
      />
    </div>
  );
}

// ─── Google login sub-component (hook must be at top level, not conditional) ──
function GoogleLoginBtn({ onError }: { onError: (msg: string) => void }) {
  const navigate = useNavigate();

  const googleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        const res = await fetch('/api/auth/google', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token: tokenResponse.access_token }),
        });
        const data = await res.json();
        if (data.jwt) {
          localStorage.setItem('nexus-jwt', data.jwt);
          navigate('/dashboard');
        } else {
          onError('Authentication failed. Please try again.');
        }
      } catch {
        onError('Network error. Please try again.');
      }
    },
    onError: () => onError('Google sign-in was cancelled.'),
  });

  return (
    <button
      type="button"
      onClick={() => googleLogin()}
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderRadius: '12px',
        padding: '12px 24px',
        color: 'var(--text)',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        width: '100%',
        justifyContent: 'center',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        fontWeight: 500,
        fontSize: '0.9375rem',
      }}
    >
      <GoogleIcon /> Continue with Google
    </button>
  );
}

// Fallback shown if GoogleOAuthProvider is missing / VITE_GOOGLE_CLIENT_ID not set
function GoogleLoginFallback({ onError }: { onError: (msg: string) => void }) {
  return (
    <button
      type="button"
      onClick={() => onError('Google Client ID not configured. Set VITE_GOOGLE_CLIENT_ID in .env')}
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: '12px',
        padding: '12px 24px',
        color: 'var(--text)',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        width: '100%',
        justifyContent: 'center',
        cursor: 'pointer',
        fontWeight: 500,
        fontSize: '0.9375rem',
        opacity: 0.6,
      }}
    >
      <GoogleIcon /> Continue with Google
    </button>
  );
}

// ─── Main page component ──────────────────────────────────────────────────────
const LoginSignup: React.FC = () => {
  const navigate = useNavigate();
  const leftPanelRef = useRef<HTMLDivElement>(null);
  const [bgPos, setBgPos] = useState({ x: 0, y: 0 });
  const btnRef = useRef<HTMLButtonElement>(null);
  const [btnPos, setBtnPos] = useState({ x: 0, y: 0 });
  const [googleError, setGoogleError] = useState('');

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!leftPanelRef.current) return;
    const { width, height, left, top } = leftPanelRef.current.getBoundingClientRect();
    setBgPos({
      x: ((e.clientX - left) / width - 0.5) * 8,
      y: ((e.clientY - top) / height - 0.5) * 8,
    });
  };

  const handleBtnMouseMove = (e: React.MouseEvent) => {
    if (!btnRef.current) return;
    const { left, top, width, height } = btnRef.current.getBoundingClientRect();
    setBtnPos({
      x: Math.max(-7, Math.min(7, (e.clientX - (left + width / 2)) * 0.3)),
      y: Math.max(-7, Math.min(7, (e.clientY - (top + height / 2)) * 0.3)),
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('/dashboard');
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration: 0.5, staggerChildren: 0.1 } },
  };
  const itemVariants = {
    hidden: { opacity: 0, y: 12 },
    visible: { opacity: 1, y: 0 },
  };
  const titleVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, delay: 0.1 } },
  };

  return (
    <div className={styles.container}>
      {/* Left Panel */}
      <div
        className={styles.leftPanel}
        ref={leftPanelRef}
        onMouseMove={handleMouseMove}
        style={{ position: 'relative', overflow: 'hidden' }}
      >
        {/* WebGL canvas with graceful fallback */}
        <ErrorBoundary
          fallback={
            <div style={{
              position: 'absolute', inset: 0,
              background: 'linear-gradient(135deg, rgba(108,99,255,0.3), rgba(0,229,176,0.12))',
            }} />
          }
        >
          <LeftPanelCanvas bgPos={bgPos} />
        </ErrorBoundary>

        <div className={styles.leftContent} style={{ position: 'relative', zIndex: 2 }}>
          <div className={styles.topBar}>
            <div className={styles.logo}>
              <span className={styles.logoIcon}>◆</span> Picksell
            </div>
            <a href="#" className={styles.backBtn}>Back to website →</a>
          </div>
          <div className={styles.carousel}>
            <div className={styles.carouselContent}>
              <h2 className={styles.carouselTitle}>Start Selling Globally</h2>
              <p className={styles.carouselText}>
                Launch your store instantly, accept payments for less than 1%, and ship globally.
              </p>
            </div>
            <div className={styles.indicators}>
              <div className={`${styles.dot} ${styles.active}`} />
              <div className={styles.dot} />
              <div className={styles.dot} />
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div className={styles.rightPanel} style={{ zIndex: 10 }}>
        <motion.div
          className="w-full max-w-[440px]"
          initial="hidden"
          animate="visible"
          variants={containerVariants}
        >
          <GlowCard glowColor="purple" customSize={true} className={`glass ${styles.formContainer}`}>
            <motion.div className={styles.header} variants={titleVariants}>
              <h1 className={styles.title}>Create an account</h1>
              <p className={styles.subtitle}>
                Already have an account? <Link to="/login">Log in</Link>
              </p>
            </motion.div>

            <form className={styles.form} onSubmit={handleSubmit}>
              <motion.div className={styles.row} variants={itemVariants}>
                <div className={styles.inputGroup}>
                  <label className={styles.label}>First name</label>
                  <input type="text" placeholder="John" required />
                </div>
                <div className={styles.inputGroup}>
                  <label className={styles.label}>Last name</label>
                  <input type="text" placeholder="Doe" required />
                </div>
              </motion.div>

              <motion.div className={styles.inputGroup} variants={itemVariants}>
                <label className={styles.label}>Email address</label>
                <input type="email" placeholder="john@example.com" required />
              </motion.div>

              <motion.div className={styles.inputGroup} variants={itemVariants}>
                <label className={styles.label}>Password</label>
                <input type="password" placeholder="••••••••" required />
              </motion.div>

              <motion.div variants={itemVariants} className={styles.magneticWrapper}>
                <button
                  ref={btnRef}
                  type="submit"
                  onMouseMove={handleBtnMouseMove}
                  onMouseLeave={() => setBtnPos({ x: 0, y: 0 })}
                  onMouseDown={e => (e.currentTarget.style.transform = `translate(${btnPos.x}px,${btnPos.y}px) scale(0.97)`)}
                  onMouseUp={e => (e.currentTarget.style.transform = `translate(${btnPos.x}px,${btnPos.y}px) scale(1)`)}
                  style={{
                    transform: `translate(${btnPos.x}px, ${btnPos.y}px)`,
                    background: 'linear-gradient(135deg, var(--accent) 0%, #4f46e5 50%, #2563eb 100%)',
                    boxShadow: 'inset 0 0 10px rgba(255,255,255,0.2), 0 4px 20px rgba(108,99,255,0.35)',
                    width: '100%',
                    padding: '1rem 2rem',
                    borderRadius: '9999px',
                    fontWeight: 600,
                    fontSize: '1rem',
                    color: '#fff',
                    cursor: 'pointer',
                    border: 'none',
                    transition: 'all 0.2s ease',
                  }}
                >
                  Create Account
                </button>
              </motion.div>

              {/* Divider */}
              <motion.div variants={itemVariants} style={{ display: 'flex', alignItems: 'center', gap: '1rem', margin: '1rem 0' }}>
                <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>or continue with</span>
                <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
              </motion.div>

              {/* Google button — wrapped in error boundary in case provider is absent */}
              <motion.div variants={itemVariants}>
                <ErrorBoundary fallback={<GoogleLoginFallback onError={setGoogleError} />}>
                  <GoogleLoginBtn onError={setGoogleError} />
                </ErrorBoundary>
                {googleError && (
                  <p style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: 'var(--accent3)', textAlign: 'center' }}>
                    {googleError}
                  </p>
                )}
              </motion.div>
            </form>
          </GlowCard>
        </motion.div>
      </div>
    </div>
  );
};

export default LoginSignup;
