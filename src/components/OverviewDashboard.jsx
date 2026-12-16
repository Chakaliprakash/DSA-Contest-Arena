import React, { useMemo } from 'react';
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
      {/* Sarab-Style Editorial Hero */}
      <section className="overview-hero">
        <div className="overview-hero-bg" aria-hidden="true" />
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

        {/* Floating Stat Highlight Cards (Sarab Hero Visual Style) */}
        <div className="sarab-hero-showcase">
          <div className="sarab-float-card">
            <span className="sarab-float-badge hot">Live Feed</span>
            <b>{totalContests.toLocaleString()}</b>
            <small>Indexed Contests</small>
          </div>
          <div className="sarab-float-card">
            <span className="sarab-float-badge done">Solved</span>
            <b>{solved.length.toLocaleString()}</b>
            <small>Problems Completed</small>
          </div>
          {nextUpcoming && (
            <div className="sarab-float-card wide">
              <div className="sarab-float-row">
                <PlatformIcon platform={nextUpcoming.platform} size={14} />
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

      {/* Browse by Category Section (Sarab Screenshot 3) */}
      <section className="sarab-section">
        <div className="sarab-section-heading">
          <span className="sarab-script-eyebrow">What We Practice</span>
          <h2>
            Browse by <span>Category</span>
          </h2>
          <div className="sarab-heading-bar" />
          <p>Jump straight into core DSA topics or explore live contest schedules across platforms.</p>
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
              <small>{cat.desc}</small>
            </button>
          ))}
        </div>
      </section>

      {/* KPI Strip */}
      <section className="kpi-grid" aria-label="Key metrics">
        <button type="button" className="kpi-card" onClick={() => onNavigate('Past contests')}>
          <div className="kpi-top">
            <span className="kpi-label">Total Contests</span>
            <Trophy size={15} className="kpi-icon blue" />
          </div>
          <strong className="kpi-value">{totalContests.toLocaleString()}</strong>
          <span className="kpi-sub">Synced from 3 platforms</span>
        </button>

        <button type="button" className="kpi-card" onClick={() => onNavigate('Upcoming')}>
          <div className="kpi-top">
            <span className="kpi-label">Upcoming</span>
            <CalendarDays size={15} className="kpi-icon indigo" />
          </div>
          <strong className="kpi-value">{upcoming.length.toLocaleString()}</strong>
          <span className="kpi-sub">Scheduled rounds</span>
        </button>

        <button type="button" className="kpi-card" onClick={() => onNavigate('Completed contests')}>
          <div className="kpi-top">
            <span className="kpi-label">Completed Contests</span>
            <CheckCircle2 size={15} className="kpi-icon green" />
          </div>
          <strong className="kpi-value">{completed.length.toLocaleString()}</strong>
          <span className="kpi-sub">Tracked in workspace</span>
        </button>

        <button type="button" className="kpi-card" onClick={() => onNavigate('Problems')}>
          <div className="kpi-top">
            <span className="kpi-label">Problems Solved</span>
            <Code2 size={15} className="kpi-icon green" />
          </div>
          <strong className="kpi-value">{solved.length.toLocaleString()}</strong>
          <span className="kpi-sub">
            {problemsCount > 0 ? `of ${problemsCount.toLocaleString()} indexed` : 'Open Problems to load'}
          </span>
        </button>

        <button type="button" className="kpi-card" onClick={() => onNavigate('Bookmarked')}>
          <div className="kpi-top">
            <span className="kpi-label">Bookmarked</span>
            <Bookmark size={15} className="kpi-icon amber" />
          </div>
          <strong className="kpi-value">{saved.length.toLocaleString()}</strong>
          <span className="kpi-sub">Saved for review</span>
        </button>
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
            <span className="bento-title">7-Day Practice Trend</span>
            <span className="bento-muted">{weeklyActivity.total} solved this week</span>
          </div>
          <div className="trend-bars">
            {weeklyActivity.days.map((d, i) => (
              <div key={d.label + i} className="trend-day">
                <div className="trend-track">
                  <span
                    style={{
                      height: `${d.count > 0 ? Math.max(14, Math.round((d.count / weeklyActivity.max) * 100)) : 6}%`,
                      opacity: d.count > 0 ? 1 : 0.35,
                    }}
                    title={`${d.label}: ${d.count} solved`}
                  />
                </div>
                <small>{d.label}</small>
              </div>
            ))}
          </div>
          <div className="bento-foot-actions">
            <button type="button" className="bento-link" onClick={() => onNavigate('Problems')}>
              <Layers size={13} /> Open DSA Problem Sheet →
            </button>
          </div>
        </article>
      </section>
    </div>
  );
}
