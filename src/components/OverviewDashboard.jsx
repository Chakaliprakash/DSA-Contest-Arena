import React, { useEffect, useMemo, useRef } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Code2,
  Layers,
  Star,
  Trophy,
} from 'lucide-react';
import PlatformIcon from './PlatformIcon';
import DsaProgressWheel from './DsaProgressWheel';
import { ORBIT_LOGOS } from './LogoOrbitLanding';

function ArenaHeroOrbit() {
  const wrapRef = useRef(null);
  const nodeRefs = useRef([]);
  const angleRef = useRef({ outer: -Math.PI / 2, inner: -Math.PI / 2 });
  const pointerRef = useRef({ x: 0, y: 0, tx: 0, ty: 0 });

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let last = performance.now();
    let inView = true;

    const place = (dt) => {
      const el = wrapRef.current;
      if (!el) return;
      const w = el.offsetWidth || 960;
      const h = el.offsetHeight || 340;

      pointerRef.current.x += (pointerRef.current.tx - pointerRef.current.x) * 0.08;
      pointerRef.current.y += (pointerRef.current.ty - pointerRef.current.y) * 0.08;

      if (!prefersReduced) {
        angleRef.current.outer += dt * 0.00022;
        angleRef.current.inner -= dt * 0.00028;
      }

      const rxOuter = Math.min(w * 0.45, 470);
      const ryOuter = Math.min(h * 0.43, 145);
      const rxInner = rxOuter * 0.64;
      const ryInner = ryOuter * 0.64;

      const outerCount = ORBIT_LOGOS.filter((l) => l.ring === 1).length;
      const innerCount = ORBIT_LOGOS.filter((l) => l.ring === 0).length;
      let oIdx = 0;
      let iIdx = 0;

      for (let i = 0; i < ORBIT_LOGOS.length; i++) {
        const item = ORBIT_LOGOS[i];
        const node = nodeRefs.current[i];
        if (!node) continue;

        const isOuter = item.ring === 1;
        const baseAngle = isOuter
          ? (oIdx++ / outerCount) * Math.PI * 2
          : (iIdx++ / innerCount) * Math.PI * 2;
        const theta = baseAngle + (isOuter ? angleRef.current.outer : angleRef.current.inner);

        const rx = isOuter ? rxOuter : rxInner;
        const ry = isOuter ? ryOuter : ryInner;

        const x = Math.cos(theta) * rx + pointerRef.current.x * (isOuter ? 20 : 12);
        const y = Math.sin(theta) * ry + pointerRef.current.y * (isOuter ? 12 : 7);
        const depth = (Math.sin(theta) + 1) / 2;
        const scale = (isOuter ? 0.78 : 0.72) + depth * 0.38;
        const opacity = (isOuter ? 0.16 : 0.2) + depth * 0.34;
        const zIndex = Math.round(depth * 10);

        node.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
        node.style.opacity = opacity.toFixed(2);
        node.style.zIndex = String(zIndex);
      }
    };

    const tick = (now) => {
      if (!inView || document.hidden) return;
      const dt = Math.min(48, now - last);
      last = now;
      place(dt);
      rafId = requestAnimationFrame(tick);
    };

    const hero = wrapRef.current?.parentElement;
    const onMove = (e) => {
      const rect = hero?.getBoundingClientRect();
      if (!rect) return;
      pointerRef.current.tx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerRef.current.ty = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    };
    const onLeave = () => {
      pointerRef.current.tx = 0;
      pointerRef.current.ty = 0;
    };

    hero?.addEventListener('mousemove', onMove, { passive: true });
    hero?.addEventListener('mouseleave', onLeave, { passive: true });

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        cancelAnimationFrame(rafId);
        if (inView && !document.hidden) {
          last = performance.now();
          rafId = requestAnimationFrame(tick);
        }
      },
      { threshold: 0.01 }
    );

    if (wrapRef.current) io.observe(wrapRef.current);
    place(0);
    if (!prefersReduced) rafId = requestAnimationFrame(tick);

    const onVis = () => {
      cancelAnimationFrame(rafId);
      if (inView && !document.hidden && !prefersReduced) {
        last = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };
    document.addEventListener('visibilitychange', onVis);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      hero?.removeEventListener('mousemove', onMove);
      hero?.removeEventListener('mouseleave', onLeave);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  return (
    <div ref={wrapRef} className="arena-hero-orbit" aria-hidden="true">
      {ORBIT_LOGOS.map((item, i) => (
        <span
          key={item.id}
          ref={(el) => {
            nodeRefs.current[i] = el;
          }}
          className="arena-hero-orbit-node"
        >
          {item.svg}
        </span>
      ))}
    </div>
  );
}

function formatCountdown(startTimeSeconds) {
  if (!startTimeSeconds) return 'Scheduled';
  const diffMs = startTimeSeconds * 1000 - Date.now();
  if (diffMs <= 0) return 'Starting soon';
  const totalMinutes = Math.floor(diffMs / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const mins = totalMinutes % 60;
  if (days > 0) return `In ${days}d ${hours}h`;
  if (hours > 0) return `In ${hours}h ${mins}m`;
  return `In ${mins}m`;
}

const MARQUEE_ITEMS = [
  'Arrays & Prefix Sum',
  'Binary Search',
  'Dynamic Programming',
  'Graphs & Trees',
  'Codeforces Rounds',
  'LeetCode Weekly & Biweekly',
  'CodeChef Starters',
  'Two Pointers & Sliding Window',
  'Greedy Algorithms',
  'Recursion & Backtracking',
];

const FEATURED_CATEGORIES = [
  { name: 'Arrays & Prefix Sum', tag: 'FOUNDATION', desc: 'Core array patterns & prefix sums' },
  { name: 'Binary Search', tag: 'CORE', desc: 'Lower/upper bound & search on answer' },
  { name: 'Dynamic Programming', tag: 'PRO', desc: 'Memoization, tabulation & state transitions' },
  { name: 'Graphs', tag: 'CORE', desc: 'BFS, DFS, shortest paths & DSU' },
  { name: 'Trees & Binary Trees', tag: 'CORE', desc: 'Traversals, LCA & tree DP' },
  { name: 'Sliding Window', tag: 'FAST', desc: 'Subarray & substring window tricks' },
];

export default function OverviewDashboard({
  user,
  contests,
  upcoming,
  completed,
  solved,
  solvedAt,
  saved,
  problems = [],
  solvedSet,
  problemsCount,
  platformCounts,
  lastSync,
  onNavigate,
  onSelectPlatform,
}) {
  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  }, []);

  const userName = useMemo(() => {
    if (user?.displayName) return user.displayName.split(' ')[0];
    if (user?.email) return user.email.split('@')[0];
    return 'Coder';
  }, [user]);

  const nextUpcoming = useMemo(() => {
    if (!upcoming.length) return null;
    return [...upcoming].sort((a, b) => (a.startTimeSeconds || 0) - (b.startTimeSeconds || 0))[0];
  }, [upcoming]);

  const totalContests = contests.length;
  const platformRows = useMemo(() => {
    const items = [
      { name: 'Codeforces', count: platformCounts.Codeforces || 0, color: 'var(--accent)' },
      { name: 'CodeChef', count: platformCounts.CodeChef || 0, color: 'var(--amber)' },
      { name: 'LeetCode', count: platformCounts.LeetCode || 0, color: 'var(--green)' },
    ];
    const max = Math.max(1, ...items.map((i) => i.count));
    return items.map((i) => ({
      ...i,
      pct: totalContests > 0 ? Math.round((i.count / totalContests) * 100) : 0,
      barPct: Math.round((i.count / max) * 100),
    }));
  }, [platformCounts, totalContests]);

  const weeklyActivity = useMemo(() => {
    const counts = new Map();
    const now = new Date();
    for (const stamp of Object.values(solvedAt || {})) {
      const d = new Date(stamp);
      if (Number.isNaN(d.getTime())) continue;
      const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(now);
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - (6 - i));
      const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      return {
        label: d.toLocaleDateString(undefined, { weekday: 'short' }),
        count: counts.get(key) || 0,
      };
    });
    const max = Math.max(1, ...days.map((d) => d.count));
    const total = days.reduce((s, d) => s + d.count, 0);
    return { days, max, total };
  }, [solvedAt]);

  return (
    <div className="overview-page">
      {/* Sarab-Style Editorial Hero with Smooth GPU-Accelerated Logo Orbit */}
      <section className="overview-hero">
        <div className="overview-hero-bg" aria-hidden="true" />
        <ArenaHeroOrbit />
        <div className="overview-hero-content">
          <div className="sarab-rating-pill">
            <Star size={12} fill="currentColor" />
            <span>#1 Daily DSA &amp; Contest Command Center</span>
          </div>
          <h1>
            {greeting}, {userName}.
            <br />
            <span>Master Every Contest.</span>
          </h1>
          <p>
            Track upcoming Codeforces, CodeChef, and LeetCode rounds and practice systematically across{' '}
            {problemsCount > 0 ? problemsCount.toLocaleString() : '26,000+'} DSA problems.
          </p>
          <div className="overview-hero-actions">
            <button type="button" className="btn-primary" onClick={() => onNavigate('Problems')}>
              <Code2 size={15} />
              <span>Start Practicing</span>
            </button>
            <button type="button" className="btn-secondary" onClick={() => onNavigate('Upcoming')}>
              <CalendarDays size={15} />
              <span>Upcoming Contests</span>
            </button>
          </div>
        </div>

        {/* Floating Stat Highlight Cards */}
        <div className="sarab-hero-showcase">
          <div className="sarab-float-card">
            <span className="sarab-float-badge live">
              <i className="live-dot-pulse" aria-hidden="true" />
              Live Feed
            </span>
            <b>{totalContests.toLocaleString()}</b>
            <small>Indexed Contests</small>
          </div>
          <div className="sarab-float-card">
            <span className="sarab-float-badge done">Contests</span>
            <b>{completed.length.toLocaleString()}</b>
            <small>Contests Done</small>
          </div>
          <div className="sarab-float-card">
            <span className="sarab-float-badge done">Solved</span>
            <b>{solved.length.toLocaleString()}</b>
            <small>Problems Done</small>
          </div>
          {nextUpcoming && (
            <div className="sarab-float-card wide">
              <div className="sarab-float-row">
                <PlatformIcon platform={nextUpcoming.platform} size={13} />
                <span>{nextUpcoming.platform}</span>
                <em className="sarab-countdown-tag">{formatCountdown(nextUpcoming.startTimeSeconds)}</em>
              </div>
              <b>{nextUpcoming.name}</b>
            </div>
          )}
        </div>
      </section>

      {/* Full-Width Red Scrolling Marquee Ticker (Sarab Screenshot 3) */}
      <div className="sarab-marquee" aria-label="Featured DSA topics and platforms">
        <div className="sarab-marquee-track">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span key={idx} className="sarab-marquee-item">
              <i aria-hidden="true" />
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* Browse by Category Section (Minimal & Concise) */}
      <section className="sarab-section">
        <div className="sarab-section-heading">
          <span className="sarab-script-eyebrow">What We Practice</span>
          <h2>
            Browse by <span>Category</span>
          </h2>
          <div className="sarab-heading-bar" />
        </div>

        <div className="sarab-category-showcase">
          {FEATURED_CATEGORIES.map((cat) => (
            <button
              key={cat.name}
              type="button"
              className="sarab-cat-tile"
              onClick={() => onNavigate('Problems')}
            >
              <span className="sarab-cat-tag">{cat.tag}</span>
              <b>{cat.name}</b>
            </button>
          ))}
        </div>
      </section>

      {/* 3-Column Bento Showcase */}
      <section className="bento-grid">
        <article className="bento-card">
          <div className="bento-head">
            <span className="bento-title">Next Upcoming Contest</span>
            <button type="button" className="bento-link" onClick={() => onNavigate('Upcoming')}>
              View all →
            </button>
          </div>
          {nextUpcoming ? (
            <div className="next-contest-box">
              <div className="next-contest-meta">
                <span className={`platform-pill ${String(nextUpcoming.platform || '').toLowerCase()}`}>
                  <PlatformIcon platform={nextUpcoming.platform} size={12} />
                  <span>{nextUpcoming.platform}</span>
                </span>
                <span className="countdown-chip">
                  <Clock3 size={12} />
                  {formatCountdown(nextUpcoming.startTimeSeconds)}
                </span>
              </div>
              <h3 className="next-contest-name">{nextUpcoming.name}</h3>
              <div className="next-contest-foot">
                <span>
                  {nextUpcoming.startTimeSeconds
                    ? new Date(nextUpcoming.startTimeSeconds * 1000).toLocaleString(undefined, {
                        weekday: 'short',
                        day: 'numeric',
                        month: 'short',
                        hour: 'numeric',
                        minute: '2-digit',
                      })
                    : 'Date TBA'}
                </span>
                <a href={nextUpcoming.url || '#'} target="_blank" rel="noreferrer" className="open-link">
                  Contest page <ArrowUpRight size={13} />
                </a>
              </div>
            </div>
          ) : (
            <div className="bento-empty">No upcoming contests scheduled in the current feed.</div>
          )}
        </article>

        <article className="bento-card">
          <div className="bento-head">
            <span className="bento-title">Platform Distribution</span>
            <span className="bento-muted">
              {lastSync
                ? `Synced ${new Date(lastSync).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`
                : 'Live feed'}
            </span>
          </div>
          <div className="dist-list">
            {platformRows.map((row) => (
              <button
                key={row.name}
                type="button"
                className="dist-row"
                onClick={() => onSelectPlatform(row.name)}
              >
                <div className="dist-row-head">
                  <span className="dist-name">
                    <PlatformIcon platform={row.name} size={14} />
                    {row.name}
                  </span>
                  <span className="dist-count">
                    <b>{row.count}</b> ({row.pct}%)
                  </span>
                </div>
                <div className="dist-track">
                  <div className="dist-fill" style={{ width: `${row.barPct}%`, background: row.color }} />
                </div>
              </button>
            ))}
          </div>
        </article>

        <article className="bento-card">
          <div className="bento-head">
            <span className="bento-title">DSA Progress</span>
            <button type="button" className="bento-link" onClick={() => onNavigate('Problems')}>
              Open Sheet →
            </button>
          </div>
          <DsaProgressWheel problems={problems} solvedSet={solvedSet} />
        </article>
      </section>
    </div>
  );
}
