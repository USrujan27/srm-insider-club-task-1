import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import styles from './Dashboard.module.css';
import { useMagnetic } from '../hooks/useMagnetic';
import { useCardTilt } from '../hooks/useCardTilt';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { ExpandableCard } from '../components/ui/ExpandableCard';
import { Entropy } from '../components/ui/entropy';
import { useSpotlight } from '../hooks/useSpotlight';
import { SkeletonCard } from '../components/ui/SkeletonCard';
import { GlowCard } from '../components/ui/glow-card';
import { ThemeToggle } from '../components/ui/ThemeToggle';

const cardClassName = 'apple-glass-card';

// -------------------------------------
// 1. Transactions List Data
// -------------------------------------
const transactionsData = [
  { id: 1, name: 'Payment to Shakir', date: '23 Apr 2026', status: 'Success', amount: -240.00, icon: '💸' },
  { id: 2, name: 'Salary Deposit', date: '20 Apr 2026', status: 'Success', amount: 4200.00, icon: '💼' },
  { id: 3, name: 'Amazon Web Services', date: '19 Apr 2026', status: 'Failed', amount: -89.99, icon: '☁️' },
  { id: 4, name: 'Grocery Store', date: '18 Apr 2026', status: 'Success', amount: -124.50, icon: '🛒' },
  { id: 5, name: 'Client Payment', date: '15 Apr 2026', status: 'Success', amount: 850.00, icon: '📈' },
];

// -------------------------------------
// Expanded content for stat cards
// -------------------------------------
const expandedContent = (
  <div className="space-y-3">
    <p style={{ fontSize: '0.7rem', color: 'var(--text-sub)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Breakdown</p>
    <div className="flex gap-1 items-end h-16">
      {[40, 65, 45, 80, 55, 90, 70].map((h, i) => (
        <motion.div
          key={i}
          style={{
            flex: 1,
            height: `${h}%`,
            background: 'var(--accent)',
            opacity: 0.6,
            borderRadius: '2px',
            transformOrigin: 'bottom',
          }}
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={{ delay: i * 0.05, duration: 0.3 }}
        />
      ))}
    </div>
    <p style={{ fontSize: '0.75rem', color: 'var(--accent2)', cursor: 'pointer' }}>View full report →</p>
  </div>
);

// -------------------------------------
// Counter animation
// -------------------------------------
function Counter({ value }: { value: string }) {
  const numericValue = parseInt(value.replace(/[^0-9]/g, ''), 10);
  const suffix = value.replace(/[0-9]/g, '');
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const duration = 1200;
    const startTime = performance.now();

    const animateCount = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(easeProgress * numericValue));

      if (progress < 1) {
        requestAnimationFrame(animateCount);
      } else {
        setCount(numericValue);
      }
    };

    requestAnimationFrame(animateCount);
  }, [numericValue]);

  return <span>{count}{suffix}</span>;
}

// -------------------------------------
// StatCard — each instance gets its own tilt
// -------------------------------------
function StatCard({ title, value, subtitle, gradient, delay, glowColor }: any) {
  const magnetic = useMagnetic(0.25, 5);
  const { ref: tiltRef } = useCardTilt(12);
  const scrollRef = useScrollReveal(delay);

  const setRef = (el: HTMLDivElement | null) => {
    (magnetic.ref as any).current = el;
    (tiltRef as any).current = el;
    (scrollRef as any).current = el;
  };

  return (
    <GlowCard glowColor={glowColor} customSize={true} className="w-full h-full p-0 border-0 bg-transparent rounded-2xl animated-border-card">
      <ExpandableCard
        expandedContent={expandedContent}
        className={`stat-card ${cardClassName} w-full h-full m-0`}
      >
        <div
          ref={setRef}
          onMouseMove={magnetic.onMouseMove}
          onMouseLeave={magnetic.onMouseLeave}
          style={{ '--card-gradient': gradient } as React.CSSProperties}
          className="w-full h-full p-7 rounded-[inherit] flex flex-col justify-center premium-stat-card"
        >
          <p style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.12em', color: 'var(--text-muted)', marginBottom: '0.5rem', fontWeight: 600 }}>{title}</p>
          <motion.h3
            style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--text)', fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.02em' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
          >
            <Counter value={value} />
          </motion.h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-sub)', marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ padding: '2px 8px', borderRadius: '9999px', background: 'var(--surface)', fontSize: '0.75rem', color: 'var(--accent2)' }}>↑</span>
            {subtitle}
          </p>
        </div>
      </ExpandableCard>
    </GlowCard>
  );
}

// -------------------------------------
// MagneticBtn
// -------------------------------------
function MagneticBtn({ children, onClick }: any) {
  const { ref, onMouseMove, onMouseLeave } = useMagnetic(0.3, 6);
  return (
    <div ref={ref} onMouseMove={onMouseMove} onMouseLeave={onMouseLeave} className="inline-block">
      <button
        onClick={onClick}
        className="apple-glass-button"
        style={{ fontWeight: 600, fontSize: '0.875rem', whiteSpace: 'nowrap' }}
      >
        {children}
      </button>
    </div>
  );
}

// -------------------------------------
// TransactionRow — each gets its own tilt
// -------------------------------------
const TransactionRow = ({ tx, index }: any) => {
  const txReveal = useScrollReveal(index * 0.1);
  const { ref: tiltRef } = useCardTilt(6);

  const setRef = (el: HTMLDivElement | null) => {
    (txReveal as any).current = el;
    (tiltRef as any).current = el;
  };

  return (
    <div
      ref={setRef}
      className={`${styles.transactionRow} ${cardClassName} flex justify-between items-center w-full`}
      style={{ padding: '1rem', marginBottom: '0.25rem' }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <div className={styles.txIcon}>{tx.icon}</div>
        <div className={styles.txInfo}>
          <div className={styles.txName}>{tx.name}</div>
          <div className={styles.txDate}>
            {tx.date} • <span className={tx.status === 'Success' ? styles.txSuccess : styles.txFailed}>{tx.status}</span>
          </div>
        </div>
      </div>
      <div className={`${styles.txAmount} ${tx.amount > 0 ? styles.txPositive : styles.txNegative}`}>
        {tx.amount > 0 ? '+' : ''}{tx.amount.toFixed(2)}
      </div>
    </div>
  );
};

// -------------------------------------
// UpcomingItem — each gets its own tilt
// -------------------------------------
const UpcomingItem = ({ name, amount }: any) => {
  const { ref } = useCardTilt(6);
  return (
    <div
      ref={ref}
      className={`${styles.upcomingItem} ${cardClassName}`}
      style={{ padding: '1rem', marginBottom: '0.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
    >
      <div className={styles.txName}>{name}</div>
      <div className={styles.txNegative}>{amount}</div>
    </div>
  );
};

// -------------------------------------
// BarChart
// -------------------------------------
const BarChart: React.FC<{ data: number[] }> = ({ data }) => {
  const chartReveal = useScrollReveal(0);
  return (
    <div ref={chartReveal} className={`${styles.chartCard} ${cardClassName}`}>
      <div className={styles.cardTitle}>Activity</div>
      <div className={styles.chartArea}>
        {data.map((val, i) => (
          <motion.div
            key={i}
            className={styles.bar}
            style={{ height: `${val}%`, transformOrigin: 'bottom' }}
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ duration: 0.5, delay: i * 0.07 }}
          />
        ))}
      </div>
    </div>
  );
};

// -------------------------------------
// Dashboard page
// -------------------------------------
const Dashboard: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState('Dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const spotlightPos = useSpotlight();

  useEffect(() => {
    // Guard: redirect to signup if no JWT
    const jwt = localStorage.getItem('nexus-jwt');
    if (!jwt) {
      // Uncomment when backend is live: window.location.href = '/signup';
    }
    const timer = setTimeout(() => setLoading(false), 1200);
    return () => clearTimeout(timer);
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration: 0.5 } },
  };

  const staggerVariants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.08 } },
  };

  const navItems = ['Dashboard', 'Base Wallet', 'My Contacts', 'Invoices', 'Schedules'];

  const renderContent = () => {
    if (activeSection !== 'Dashboard') {
      return (
        <motion.div
          key="placeholder"
          className={`${styles.placeholderCard} ${cardClassName}`}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          <h2>{activeSection}</h2>
          <p>This is a placeholder for the {activeSection} section.</p>
        </motion.div>
      );
    }

    return (
      <motion.div key="dashboard-content" className={styles.contentInner} variants={containerVariants} initial="hidden" animate="visible">
        {loading ? (
          <div className={styles.statsRow}>
            {[1, 2, 3].map(i => <SkeletonCard key={i} className={styles.card} />)}
          </div>
        ) : (
          <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8" transition={{ layout: { duration: 0.4, ease: [0.4, 0, 0.2, 1] } }}>
            <StatCard title="Credit Card" value="210k" subtitle="**** **** **** 4921" delay={0} glowColor="green" gradient="linear-gradient(135deg, rgba(0,255,170,0.1), transparent)" />
            <StatCard title="Saving Status" value="185k" subtitle="74% of goal" delay={0.1} glowColor="red" gradient="linear-gradient(135deg, rgba(255,107,107,0.1), transparent)" />
            <StatCard title="Working Balance" value="124k" subtitle="PKR Balance" delay={0.2} glowColor="blue" gradient="linear-gradient(135deg, rgba(0,229,255,0.1), transparent)" />
          </motion.div>
        )}

        {loading ? (
          <div className={`${styles.chartsRow} mb-8`}>
            {[1, 2, 3].map(i => <SkeletonCard key={i} className={styles.chartCard} />)}
          </div>
        ) : (
          <div className={`${styles.chartsRow} mb-8`}>
            <BarChart data={[40, 70, 45, 90, 65, 85, 100]} />
            <BarChart data={[60, 30, 85, 40, 75, 50, 90]} />
            <BarChart data={[20, 50, 35, 80, 55, 75, 60]} />
          </div>
        )}

        <div className={`${styles.bottomRow} mb-8`}>
          {loading ? (
            <SkeletonCard className={styles.tableCard} />
          ) : (
            <motion.div className={`${styles.tableCard} ${cardClassName}`} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
              <h2 className={styles.tableTitle}>Latest Transactions</h2>
              <motion.div className={styles.transactionsList} variants={staggerVariants} initial="hidden" animate="visible">
                {transactionsData.map((tx, index) => (
                  <TransactionRow key={tx.id} tx={tx} index={index} />
                ))}
              </motion.div>
            </motion.div>
          )}

          {loading ? (
            <SkeletonCard className={styles.tableCard} />
          ) : (
            <motion.div className={`${styles.tableCard} ${cardClassName}`} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
              <h2 className={styles.tableTitle}>Upcoming</h2>
              <div className={styles.upcomingList}>
                <UpcomingItem name="Rent Payment" amount="-$1,200.00" />
                <UpcomingItem name="Utility Bill" amount="-$150.00" />
              </div>
            </motion.div>
          )}
        </div>
      </motion.div>
    );
  };

  return (
    <div className={styles.layout}>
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
      <div className="fixed inset-0 -z-10 opacity-[0.12] overflow-hidden">
        <Entropy size={3000} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full pointer-events-none" />
      </div>

      {/* Sidebar */}
      <AnimatePresence>
        {(mobileMenuOpen || window.innerWidth >= 640) && (
          <>
            {mobileMenuOpen && (
              <motion.div
                className={styles.mobileOverlay}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileMenuOpen(false)}
              />
            )}
            <motion.aside
              className={`glass ${styles.sidebar}`}
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            >
              <div className={styles.logo}>
                <span style={{ color: 'var(--accent2)' }}>◆</span>
                <span className={styles.logoText}>Finti</span>
              </div>
              <div className={styles.nav}>
                {navItems.map(item => (
                  <div
                    key={item}
                    className={`${styles.navItem} sidebar-nav-item ${activeSection === item ? 'active' : ''}`}
                    onClick={() => {
                      setActiveSection(item);
                      if (window.innerWidth < 640) setMobileMenuOpen(false);
                    }}
                  >
                    <span className={styles.navIcon} />
                    <span className={styles.navLabel}>{item}</span>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 'auto' }}>
                <div style={{ padding: '1rem' }}>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontWeight: 600 }}>Help Center</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-sub)', marginTop: '0.25rem' }}>Having trouble? Contact us.</p>
                  <button className="apple-glass-button" style={{ marginTop: '0.75rem', width: '100%', fontSize: '0.75rem', fontWeight: 500 }}>
                    Go To Help Center
                  </button>
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className={styles.mainContent}>
        <motion.header className={`glass ${styles.navbar}`} variants={containerVariants} initial="hidden" animate="visible">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button
              className={`${styles.hamburgerBtn} apple-glass-button`}
              style={{ padding: '0.5rem' }}
              onClick={() => setMobileMenuOpen(true)}
            >
              ☰
            </button>
            <input type="text" placeholder="Search..." className={`${styles.search} apple-glass-input`} />
            <MagneticBtn>New Transfer</MagneticBtn>
          </div>
          <div className={styles.userProfile}>
            <ThemeToggle />
            <div className={styles.avatar} />
            <span className={styles.userName}>Alex Rivera</span>
          </div>
        </motion.header>

        <motion.main className={styles.content} variants={containerVariants} initial="hidden" animate="visible">
          <h1 className={styles.title}>{activeSection}</h1>
          <AnimatePresence mode="wait">
            {renderContent()}
          </AnimatePresence>
        </motion.main>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <div className={`glass ${styles.mobileTabBar}`}>
        {['Dashboard', 'Wallet', 'Contacts', 'Invoices', 'Settings'].map(tab => (
          <div
            key={tab}
            className={`${styles.tabItem} ${activeSection === tab ? styles.activeTab : ''}`}
            onClick={() => setActiveSection(tab)}
          >
            <div className={styles.tabIcon} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
