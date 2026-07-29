import React, { useEffect, useRef, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import MainLayout from './components/layout/MainLayout';
import ProtectedRoute from './components/layout/ProtectedRoute';
import PlannerPage from './pages/PlannerPage'; 
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import OnboardingPage from './pages/OnboardingPage';
import SchedulePage from './pages/SchedulePage';
import KnowledgeTreePage from './pages/KnowledgeTreePage';
import AddLogPage from './pages/AddLogPage';
import WeekendPage from './pages/WeekendPage';
import DashboardPage from './pages/DashboardPage';
import SettingsPage from './pages/SettingsPage';
import FlashcardPage from './pages/FlashcardPage';
import TasksPage from './pages/TasksPage';
import ExamsPage from './pages/ExamsPage';

// ─── Real Organic Knowledge Tree ─────────────────────────────────────────────
const leaves = [
  { id: 'algo', x: 95, y: 108, label: 'Algorithms', emoji: '💡', c1: '#0ea5e9', c2: '#38bdf8', delay: 0 },
  { id: 'db', x: 178, y: 74, label: 'Databases', emoji: '🗄️', c1: '#10b981', c2: '#34d399', delay: 0.15 },
  { id: 'nets', x: 258, y: 54, label: 'Networks', emoji: '🌐', c1: '#f59e0b', c2: '#fbbf24', delay: 0.3 },
  { id: 'ml', x: 320, y: 36, label: 'Machine Learning', emoji: '🤖', c1: '#ec4899', c2: '#f472b6', delay: 0.45 },
  { id: 'math', x: 382, y: 54, label: 'Mathematics', emoji: '📐', c1: '#8b5cf6', c2: '#a78bfa', delay: 0.6 },
  { id: 'phys', x: 462, y: 74, label: 'Physics', emoji: '⚛️', c1: '#0284c7', c2: '#38bdf8', delay: 0.75 },
  { id: 'hist', x: 545, y: 108, label: 'History', emoji: '📜', c1: '#d97706', c2: '#fbbf24', delay: 0.9 },
];

const branches = [
  // Trunk
  { d: 'M 320 390 L 320 300', stroke: '#713f12', w: 22, delay: 0 },
  // Main split
  { d: 'M 320 320 Q 235 295 175 255', stroke: '#92400e', w: 15, delay: 0.12 },
  { d: 'M 320 320 Q 405 295 465 255', stroke: '#92400e', w: 15, delay: 0.12 },
  // Center trunk continues
  { d: 'M 320 300 Q 320 230 320 175', stroke: '#a16207', w: 12, delay: 0.2 },
  // Left large branch
  { d: 'M 175 255 Q 132 208 110 162', stroke: '#a16207', w: 10, delay: 0.25 },
  // Right large branch
  { d: 'M 465 255 Q 508 208 530 162', stroke: '#a16207', w: 10, delay: 0.25 },
  // Left sub-branches
  { d: 'M 110 162 Q 100 138 95 118', stroke: '#b45309', w: 6, delay: 0.4 },
  { d: 'M 110 162 Q 142 128 178 88', stroke: '#b45309', w: 6, delay: 0.4 },
  // Center sub-branches
  { d: 'M 320 175 Q 284 118 258 68', stroke: '#b45309', w: 6, delay: 0.4 },
  { d: 'M 320 175 Q 320 115 320 50', stroke: '#b45309', w: 7, delay: 0.4 },
  { d: 'M 320 175 Q 356 118 382 68', stroke: '#b45309', w: 6, delay: 0.4 },
  // Right sub-branches
  { d: 'M 530 162 Q 498 128 462 88', stroke: '#b45309', w: 6, delay: 0.4 },
  { d: 'M 530 162 Q 540 138 545 118', stroke: '#b45309', w: 6, delay: 0.4 },
  // Tiny twigs
  { d: 'M 95  118 Q 82 102 75 90', stroke: '#ca8a04', w: 3, delay: 0.55 },
  { d: 'M 178 88  Q 170 70 170 58', stroke: '#ca8a04', w: 3, delay: 0.55 },
  { d: 'M 258 68  Q 252 52 253 40', stroke: '#ca8a04', w: 3, delay: 0.55 },
  { d: 'M 320 50  Q 314 34 315 22', stroke: '#ca8a04', w: 3, delay: 0.55 },
  { d: 'M 382 68  Q 388 52 387 40', stroke: '#ca8a04', w: 3, delay: 0.55 },
  { d: 'M 462 88  Q 472 70 472 58', stroke: '#ca8a04', w: 3, delay: 0.55 },
  { d: 'M 545 118 Q 558 102 565 90', stroke: '#ca8a04', w: 3, delay: 0.55 },
];

const KnowledgeTreePreview: React.FC = () => {
  const [drawn, setDrawn] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setDrawn(true), 200);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="relative w-full select-none" style={{ height: 430 }}>
      <style>{`
        @keyframes growBranch {
          from { stroke-dashoffset: 500; opacity: 0; }
          to   { stroke-dashoffset: 0;   opacity: 1; }
        }
        @keyframes popLeaf {
          0%   { transform: scale(0) rotate(-20deg); opacity: 0; }
          70%  { transform: scale(1.12) rotate(6deg); opacity: 1; }
          100% { transform: scale(1) rotate(0deg); opacity: 1; }
        }
        @keyframes sway {
          0%,100% { transform: rotate(-3deg) translateY(0); }
          50%     { transform: rotate(3deg)  translateY(-5px); }
        }
        @keyframes fallLeaf {
          0%   { opacity: 0; transform: translateY(0) rotate(0deg); }
          10%  { opacity: 0.6; }
          100% { opacity: 0;   transform: translateY(280px) rotate(360deg) translateX(40px); }
        }
        .tree-branch {
          stroke-dasharray: 500;
          animation: growBranch ease forwards;
        }
        .tree-leaf {
          transform-box: fill-box;
          transform-origin: 50% 100%;
          animation:
            popLeaf 0.5s cubic-bezier(.34,1.56,.64,1) forwards,
            sway 4s ease-in-out infinite;
          opacity: 0;
        }
      `}</style>

      <svg viewBox="0 0 640 430" className="w-full h-full" style={{ overflow: 'visible' }}>
        <defs>
          <filter id="shadow" x="-20%" y="-20%" width="150%" height="150%">
            <feDropShadow dx="0" dy="4" stdDeviation="5" floodColor="#92400e50" />
          </filter>
          <filter id="leafShadow" x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="3" stdDeviation="4" floodColor="#00000030" />
          </filter>
          <filter id="glow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="5" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          {/* Leaf gradient for each subject */}
          {leaves.map(l => (
            <radialGradient key={l.id} id={`lg-${l.id}`} cx="38%" cy="32%" r="62%">
              <stop offset="0%" stopColor={l.c2} />
              <stop offset="100%" stopColor={l.c1} stopOpacity="0.88" />
            </radialGradient>
          ))}
          {/* Grass gradient */}
          <linearGradient id="grassGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#16a34a" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#15803d" stopOpacity="0.2" />
          </linearGradient>
          {/* Trunk gradient */}
          <linearGradient id="trunkGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#92400e" />
            <stop offset="50%" stopColor="#b45309" />
            <stop offset="100%" stopColor="#78350f" />
          </linearGradient>
        </defs>

        {/* Soft background sky radial */}
        <radialGradient id="skyGrad" cx="50%" cy="40%" r="55%">
          <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#f8fafc" stopOpacity="0" />
        </radialGradient>
        <ellipse cx="320" cy="200" rx="290" ry="200" fill="url(#skyGrad)" />

        {/* Grass / ground */}
        <ellipse cx="320" cy="420" rx="190" ry="18" fill="url(#grassGrad)" />
        <path d="M 140 418 Q 230 405 320 410 Q 410 405 500 418" stroke="#16a34a" strokeWidth="2" fill="none" opacity="0.3" />

        {/* ── BRANCHES ── */}
        {drawn && branches.map((b, i) => (
          <path
            key={i}
            className="tree-branch"
            d={b.d}
            stroke={b.stroke}
            strokeWidth={b.w}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter={b.w > 10 ? 'url(#shadow)' : undefined}
            style={{
              animationDelay: `${b.delay}s`,
              animationDuration: `${0.45 + b.w * 0.05}s`,
            }}
          />
        ))}

        {/* Trunk bark texture (oval rings) */}
        {drawn && [375, 355, 335, 318].map((y, i) => (
          <ellipse
            key={i}
            cx="320" cy={y}
            rx={11 - i * 2} ry="3.5"
            fill="none"
            stroke="#78350f"
            strokeWidth="1.5"
            opacity="0.3"
            style={{
              strokeDasharray: 80,
              strokeDashoffset: 80,
              animation: `growBranch 0.4s ${0.05 + i * 0.06}s forwards`,
            }}
          />
        ))}

        {/* ── LEAF CLUSTERS ── */}
        {drawn && leaves.map((leaf) => {
          const isH = hovered === leaf.id;
          const R = isH ? 46 : 40;

          return (
            <g
              key={leaf.id}
              className="tree-leaf"
              style={{
                animationDelay: `${leaf.delay + 0.5}s, ${leaf.delay + 1.1}s`,
                animationDuration: '0.5s, 4s',
                cursor: 'pointer',
              }}
              onMouseEnter={() => setHovered(leaf.id)}
              onMouseLeave={() => setHovered(null)}
            >
              {/* Glow halo on hover */}
              {isH && (
                <circle cx={leaf.x} cy={leaf.y} r={R + 14}
                  fill={leaf.c1} opacity="0.2" filter="url(#glow)" />
              )}

              {/* Three overlapping circles = organic leaf blob */}
              <circle cx={leaf.x - R * 0.28} cy={leaf.y + R * 0.12}
                r={R * 0.74} fill={`url(#lg-${leaf.id})`} opacity={isH ? 1 : 0.92}
                filter="url(#leafShadow)"
                style={{ transition: 'r 0.3s' }} />
              <circle cx={leaf.x + R * 0.28} cy={leaf.y + R * 0.12}
                r={R * 0.70} fill={`url(#lg-${leaf.id})`} opacity={isH ? 1 : 0.88} />
              <circle cx={leaf.x} cy={leaf.y - R * 0.22}
                r={R * 0.74} fill={`url(#lg-${leaf.id})`} opacity={isH ? 1 : 0.94} />

              {/* Leaf vein lines */}
              <line x1={leaf.x} y1={leaf.y + 14} x2={leaf.x} y2={leaf.y - 24}
                stroke={leaf.c1} strokeWidth="1.3" opacity="0.3" strokeLinecap="round" />
              <line x1={leaf.x - 16} y1={leaf.y - 5} x2={leaf.x} y2={leaf.y + 2}
                stroke={leaf.c1} strokeWidth="0.9" opacity="0.25" strokeLinecap="round" />
              <line x1={leaf.x + 16} y1={leaf.y - 5} x2={leaf.x} y2={leaf.y + 2}
                stroke={leaf.c1} strokeWidth="0.9" opacity="0.25" strokeLinecap="round" />

              {/* Emoji fruit / icon */}
              <text x={leaf.x} y={leaf.y + 8}
                textAnchor="middle"
                fontSize={isH ? 22 : 18}
                style={{ transition: 'font-size 0.2s', userSelect: 'none' }}>
                {leaf.emoji}
              </text>

              {/* Hover label pill */}
              {isH && (
                <>
                  <rect x={leaf.x - 54} y={leaf.y + R + 7} width={108} height={23} rx={12}
                    fill={leaf.c1} />
                  <text x={leaf.x} y={leaf.y + R + 23}
                    textAnchor="middle" fontSize={10} fontWeight="700"
                    fill="white" style={{ fontFamily: 'Inter, sans-serif' }}>
                    {leaf.label}
                  </text>
                </>
              )}

              {/* Static small label (non-hover) */}
              {!isH && (
                <text x={leaf.x} y={leaf.y + R + 19}
                  textAnchor="middle" fontSize={9.5} fontWeight="600"
                  fill="#475569" opacity="0.8"
                  style={{ fontFamily: 'Inter, sans-serif' }}>
                  {leaf.label}
                </text>
              )}
            </g>
          );
        })}

        {/* ── FALLING LEAVES PARTICLES ── */}
        {drawn && [
          { x: 155, delay: 2, dur: 7 },
          { x: 395, delay: 3.5, dur: 8.5 },
          { x: 470, delay: 1.2, dur: 6 },
          { x: 240, delay: 5, dur: 9 },
        ].map((p, i) => (
          <text key={i} x={p.x} y="90" fontSize="12" opacity="0"
            style={{ animation: `fallLeaf ${p.dur}s ease-in ${p.delay}s infinite` }}>
            {['🍃', '🍂', '🌿', '🍁'][i]}
          </text>
        ))}
      </svg>

      {/* XP pill */}
      <div
        className="absolute top-2 right-2 px-3 py-1.5 bg-emerald-500 text-white text-xs font-bold rounded-full shadow-lg flex items-center gap-1"
        style={{ animation: 'sway 3s ease-in-out infinite' }}
      >
        ⚡ +120 XP earned today
      </div>

      {/* AI pill */}
      <div
        className="absolute bottom-4 left-2 px-3 py-1.5 text-xs font-bold rounded-full shadow-lg flex items-center gap-1"
        style={{ background: '#0284c7', color: 'white', animation: 'sway 3.5s ease-in-out 0.5s infinite' }}
      >
        ✨ AI summary ready
      </div>
    </div>
  );
};

// ─── Feature cards ────────────────────────────────────────────────────────────
const features = [
  { icon: '📅', title: 'Smart Schedule', desc: 'Organize your weekly classes by day, time, and room in a clean visual grid.', color: 'from-sky-500 to-blue-600' },
  { icon: '🌳', title: 'Knowledge Tree', desc: 'See your subjects bloom as a living tree. Click a leaf to access all lesson logs.', color: 'from-violet-500 to-purple-700' },
  { icon: '🤖', title: 'AI Flashcards', desc: 'Get auto-generated 3D study cards from your lessons to master any topic faster.', color: 'from-pink-500 to-rose-600' },
  { icon: '☕', title: 'Weekend Mode', desc: 'Earn XP completing career-boosting challenges every weekend. Stay sharp and motivated.', color: 'from-amber-500 to-orange-600' },
];

// ─── Landing Page ─────────────────────────────────────────────────────────────
const Landing: React.FC = () => {
  const treeRef = useRef<HTMLDivElement>(null);
  const [treeVisible, setTreeVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setTreeVisible(true); },
      { threshold: 0.15 }
    );
    if (treeRef.current) observer.observe(treeRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="h-screen bg-slate-50 overflow-hidden flex flex-col">

      {/* NAV */}
      <nav className="shrink-0 bg-white/80 backdrop-blur-md border-b border-slate-100 shadow-sm">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2 font-extrabold text-xl text-primary-600">
            <div className="w-8 h-8 rounded-lg bg-primary-600 text-white flex items-center justify-center text-sm font-black">SA</div>
            Student Assistant
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="btn btn-secondary px-5 h-9 text-sm">Sign In</Link>
            <Link to="/register" className="btn btn-primary px-5 h-9 text-sm">Get Started</Link>
          </div>
        </div>
      </nav>

      {/* HERO + FEATURES — fills remaining space */}
      <div className="flex-1 flex flex-col max-w-6xl mx-auto w-full px-6 py-6 gap-6 min-h-0">

        {/* HERO */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center flex-1 min-h-0">

          {/* Left — text */}
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-primary-50 border border-primary-100 rounded-full text-primary-700 text-sm font-bold">
              🎓 Built for university students
            </div>
            <h1 className="text-4xl lg:text-5xl font-extrabold text-slate-900 leading-tight">
              Your Academic{' '}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-secondary-600">
                Success Hub
              </span>
            </h1>
            <div className="flex flex-wrap gap-3">
              <Link to="/register" className="btn btn-primary px-6 h-11 text-base shadow-lg shadow-primary-200">
                Get Started →
              </Link>
              <Link to="/login" className="btn btn-secondary px-6 h-11 text-base">
                Sign In
              </Link>
            </div>
          </div>

          {/* Right — Knowledge Tree */}
          <div ref={treeRef} className="relative h-full min-h-0">
            <div className="absolute inset-0 bg-gradient-to-br from-primary-100/60 to-secondary-100/40 rounded-3xl blur-2xl" />
            <div className="relative bg-white/80 backdrop-blur-sm border border-slate-200 rounded-3xl shadow-2xl p-4 h-full overflow-hidden">
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-bold text-slate-900 flex items-center gap-2 text-sm">🌳 Knowledge Tree</h3>
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
                  <div className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
                  <div className="w-2.5 h-2.5 rounded-full bg-green-400" />
                </div>
              </div>
              {treeVisible && <KnowledgeTreePreview />}
            </div>
          </div>
        </section>

        {/* FEATURES */}
        <section className="shrink-0">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {features.map(f => (
              <div key={f.title}
                className="relative p-4 bg-white border border-slate-100 rounded-2xl shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 overflow-hidden flex items-center gap-3">
                <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${f.color} rounded-t-2xl`} />
                <div className={`w-10 h-10 shrink-0 rounded-xl bg-gradient-to-br ${f.color} flex items-center justify-center text-xl shadow-md`}>
                  {f.icon}
                </div>
                <h3 className="font-bold text-slate-900 text-sm">{f.title}</h3>
              </div>
            ))}
          </div>
        </section>

      </div>
    </div>
  );
};

// ─── App Router ───────────────────────────────────────────────────────────────
const App: React.FC = () => (
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/schedule" element={<SchedulePage />} />
          <Route path="/planner" element={<PlannerPage />} />
          <Route path="/tasks" element={<TasksPage />} />
          <Route path="/exams" element={<ExamsPage />} />
          <Route path="/tree" element={<KnowledgeTreePage />} />
          <Route path="/add-log/:subjectId" element={<AddLogPage />} />
          <Route path="/weekend" element={<WeekendPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/flashcards/:subjectId" element={<FlashcardPage />} />
          <Route path="/onboarding" element={<OnboardingPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </BrowserRouter>
);

export default App;
