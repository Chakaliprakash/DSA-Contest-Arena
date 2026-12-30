import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Moon, Sparkles, Sun } from 'lucide-react';

// Crisp monochrome silhouettes matching the exact Logo Orbit reference composition
export const ORBIT_LOGOS = [
  // Outer ring (10 icons)
  {
    id: 'github',
    label: 'GitHub',
    ring: 1,
    action: { type: 'tab', value: 'About' },
    svg: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.18-3.37-1.18-.45-1.15-1.11-1.46-1.11-1.46-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.56-1.11-4.56-4.95 0-1.09.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.6 1.03 2.69 0 3.85-2.34 4.7-4.57 4.94.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
      </svg>
    ),
  },
  {
    id: 'cloud',
    label: 'Cloud Sync',
    ring: 1,
    action: { type: 'tab', value: 'Sync health' },
    svg: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M6.5 18a4.5 4.5 0 0 1-.82-8.92A6 6 0 0 1 17.5 8a4.5 4.5 0 0 1 .5 8.97V18H6.5Z" />
      </svg>
    ),
  },
  {
    id: 'supabase',
    label: 'Fast Judge',
    ring: 1,
    action: { type: 'tab', value: 'Upcoming' },
    svg: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M13.3 2.4c.3-.5 1.1-.3 1.1.3v7.5h6.1c.6 0 .9.7.5 1.2l-10.3 10.2c-.3.5-1.1.3-1.1-.3v-7.5H3.5c-.6 0-.9-.7-.5-1.2L13.3 2.4Z" />
      </svg>
    ),
  },
  {
    id: 'svelte',
    label: 'Streaks',
    ring: 1,
    action: { type: 'tab', value: 'Progress & Recommendations' },
    svg: (
      <svg width="23" height="23" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M16.9 3.6a4.8 4.8 0 0 0-6.5-1.2L6.6 4.8a4.6 4.6 0 0 0-1.9 5.4c-.3.6-.5 1.3-.5 2 0 2.5 2 4.6 4.6 4.6h.3l-.2.3a4.6 4.6 0 0 0 6.5 4.5l3.8-2.4a4.6 4.6 0 0 0 1.9-5.4c.3-.6.5-1.3.5-2 0-2.5-2-4.6-4.6-4.6h-.3l.2-.3a4.8 4.8 0 0 0 0-3.3Zm-2.5 12.8-3.8 2.4a2.2 2.2 0 0 1-3-.7 2.2 2.2 0 0 1 .4-2.8l1.2-.9a.8.8 0 0 0-.2-1.4c-.9-.3-1.6-1-1.9-1.9l4.8-3a2.2 2.2 0 0 1 3 .7 2.2 2.2 0 0 1-.4 2.8l-1.2.9a.8.8 0 0 0 .2 1.4c.9.3 1.6 1 1.9 1.9Z" />
      </svg>
    ),
  },
  {
    id: 'notion',
    label: 'DSA Sheet',
    ring: 1,
    action: { type: 'tab', value: 'Problems' },
    svg: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" aria-hidden="true">
        <path d="M5 6.5 16.5 4 20 6.5v13l-12 2L5 19V6.5Z" />
        <path d="M9.5 16.8v-7l5.2 6.2V9.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'raycast-grid',
    label: 'Patterns',
    ring: 1,
    action: { type: 'topic', value: 'Dynamic Programming' },
    svg: (
      <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <rect x="6" y="6" width="12" height="12" rx="1.6" transform="rotate(45 12 12)" />
        <path d="M12 4.5 19.5 12M9.2 7.2 16.8 14.8M6.5 9.8 14.2 17.5" strokeWidth="1.4" />
      </svg>
    ),
  },
  {
    id: 'astro-star',
    label: 'Algorithms',
    ring: 1,
    action: { type: 'topic', value: 'Graphs' },
    svg: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4.5 18.5 10.5 4l3.5 14.5M6.2 14.2c3-1 6.5-1.2 10.5-.4" />
        <path d="M15.8 7.5c2.2 1.2 3.2 2.9 2.4 4.3-.8 1.5-3.4 2-6.5 1.8" />
        <circle cx="17.8" cy="6.2" r="1.2" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    id: 'nuxt-next',
    label: 'Codeforces',
    ring: 1,
    action: { type: 'platform', value: 'Codeforces' },
    svg: (
      <svg width="25" height="25" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M3.5 19 8.2 6l4.6 7.8L16.5 5l4 14h-3.1l-1.9-7-3 5.2L9.2 11l-2.4 8H3.5Z" />
      </svg>
    ),
  },
  {
    id: 'figma',
    label: 'UI Craft',
    ring: 1,
    action: { type: 'tab', value: 'Overview' },
    svg: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
        <rect x="7" y="2.5" width="5" height="5" rx="2.5" />
        <rect x="12" y="2.5" width="5" height="5" rx="2.5" />
        <rect x="7" y="7.5" width="5" height="5" rx="2.5" />
        <circle cx="14.5" cy="10" r="2.5" />
        <path d="M9.5 12.5A2.5 2.5 0 0 0 7 15v2a2.5 2.5 0 0 0 5 0v-4.5H9.5Z" />
      </svg>
    ),
  },
  {
    id: 'linear',
    label: 'Linear Progress',
    ring: 1,
    action: { type: 'tab', value: 'Completed contests' },
    svg: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M3.4 13.7a8.8 8.8 0 0 0 6.9 6.9l-6.9-6.9Zm-.4-3.3 10.6 10.6a9 9 0 0 0 1.8-.6L3.6 8.6a9 9 0 0 0-.6 1.8Zm1.9-3.6L17.2 19.1a9 9 0 0 0 1.4-1.2L6.1 5.4a9 9 0 0 0-1.2 1.4Zm3-2.6a9 9 0 0 1 11.9 11.9L7.9 4.2Z" />
      </svg>
    ),
  },

  // Inner ring (7 icons)
  {
    id: 'react',
    label: 'React',
    ring: 0,
    action: { type: 'tab', value: 'Overview' },
    svg: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
        <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
        <ellipse cx="12" cy="12" rx="9.5" ry="3.8" />
        <ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(60 12 12)" />
        <ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(120 12 12)" />
      </svg>
    ),
  },
  {
    id: 'nextjs',
    label: 'LeetCode',
    ring: 0,
    action: { type: 'platform', value: 'LeetCode' },
    svg: (
      <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <circle cx="12" cy="12" r="9.2" />
        <path d="M9 15.5V8.5l7.2 8.2M15 8.5v4.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: 'typescript',
    label: 'TypeScript',
    ring: 0,
    action: { type: 'tab', value: 'Problems' },
    svg: (
      <svg width="23" height="23" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <rect x="2.5" y="2.5" width="19" height="19" rx="2.5" />
        <text x="12.2" y="16.5" textAnchor="middle" fontSize="9.5" fontWeight="800" fontFamily="Inter, system-ui, sans-serif" className="lo-glyph-cutout">
          TS
        </text>
      </svg>
    ),
  },
  {
    id: 'tailwind',
    label: 'Tailwind',
    ring: 0,
    action: { type: 'topic', value: 'Sliding Window' },
    svg: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.3.74 1.9 1.35C13.38 10.84 14.52 12 17 12c2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.3-.74-1.9-1.35C15.62 7.16 14.48 6 12 6ZM7 12c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.3.74 1.9 1.35C8.38 16.84 9.52 18 12 18c2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.3-.74-1.9-1.35C10.62 13.16 9.48 12 7 12Z" />
      </svg>
    ),
  },
  {
    id: 'bun',
    label: 'CodeChef',
    ring: 0,
    action: { type: 'platform', value: 'CodeChef' },
    svg: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 5.2c-4.7 0-8.5 3.1-8.5 7 0 3.7 3.8 6.8 8.5 6.8s8.5-3.1 8.5-6.8c0-3.9-3.8-7-8.5-7Zm-3.1 7.6a1.1 1.1 0 1 1 0-2.2 1.1 1.1 0 0 1 0 2.2Zm6.2 0a1.1 1.1 0 1 1 0-2.2 1.1 1.1 0 0 1 0 2.2Zm-3.1 2.7c-1.1 0-2-.5-2.3-1.3h4.6c-.3.8-1.2 1.3-2.3 1.3Z" />
      </svg>
    ),
  },
  {
    id: 'vercel',
    label: 'Deploy Live',
    ring: 0,
    action: { type: 'tab', value: 'Past contests' },
    svg: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 4 21 20H3L12 4Z" />
      </svg>
    ),
  },
  {
    id: 'framer',
    label: 'Binary Search',
    ring: 0,
    action: { type: 'topic', value: 'Binary Search' },
    svg: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M5.5 3h13v5.8H12L5.5 3Zm0 5.8H12l6.5 5.9h-13V8.8Zm0 5.9H12V21l-6.5-6.3Z" />
      </svg>
    ),
  },
];

export default function LogoOrbitLanding({
  theme = 'dark',
  onToggleTheme,
  onEnter,
  onNavigateTab,
  onSelectPlatform,
  onSelectTopic,
  problemsCount = 0,
  contestsCount = 0,
}) {
  const stageRef = useRef(null);
  const itemRefs = useRef([]);
  const pausedRef = useRef(false);
  const angleRef = useRef({ outer: -Math.PI / 2, inner: -Math.PI / 2 });
  const pointerRef = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const exitTimerRef = useRef(null);
  const exitingRef = useRef(false);
  const [hoveredLabel, setHoveredLabel] = useState(null);
  const [exiting, setExiting] = useState(false);

  const outerItems = useMemo(() => ORBIT_LOGOS.filter((i) => i.ring === 1), []);
  const innerItems = useMemo(() => ORBIT_LOGOS.filter((i) => i.ring === 0), []);

  const triggerExit = (callback) => {
    if (exitingRef.current) return;
    exitingRef.current = true;
    pausedRef.current = false;
    setExiting(true);
    exitTimerRef.current = window.setTimeout(() => {
      callback?.();
    }, 280);
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') triggerExit(onEnter);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (exitTimerRef.current) window.clearTimeout(exitTimerRef.current);
    };
  }, [onEnter]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let last = performance.now();

    const positionItems = (dt) => {
      const stage = stageRef.current;
      if (!stage) return;

      const w = stage.offsetWidth || window.innerWidth;
      const h = stage.offsetHeight || window.innerHeight;
      const isMobile = w < 680;

      pointerRef.current.x += (pointerRef.current.tx - pointerRef.current.x) * 0.06;
      pointerRef.current.y += (pointerRef.current.ty - pointerRef.current.y) * 0.06;

      if (!prefersReduced && !pausedRef.current) {
        angleRef.current.outer += dt * 0.00014;
        angleRef.current.inner -= dt * 0.00018;
      }

      const rxOuter = Math.min(w * (isMobile ? 0.42 : 0.34), isMobile ? 168 : 420);
      const ryOuter = Math.min(h * (isMobile ? 0.29 : 0.33), isMobile ? 165 : 245);
      const rxInner = rxOuter * 0.66;
      const ryInner = ryOuter * 0.66;

      ORBIT_LOGOS.forEach((item, idx) => {
        const el = itemRefs.current[idx];
        if (!el) return;

        const isOuter = item.ring === 1;
        const list = isOuter ? outerItems : innerItems;
        const localIdx = list.indexOf(item);
        const baseAngle = (localIdx / list.length) * Math.PI * 2;
        const theta = baseAngle + (isOuter ? angleRef.current.outer : angleRef.current.inner);

        const rx = isOuter ? rxOuter : rxInner;
        const ry = isOuter ? ryOuter : ryInner;

        const x = Math.cos(theta) * rx + pointerRef.current.x * (isOuter ? 16 : 9);
        const y = Math.sin(theta) * ry + pointerRef.current.y * (isOuter ? 10 : 6);

        const depth = (Math.sin(theta) + 1) / 2;
        const scale = (isOuter ? 0.78 : 0.76) + depth * 0.38;
        const opacity = (isOuter ? 0.22 : 0.28) + depth * 0.76;
        const zIndex = Math.round(depth * 30) + (isOuter ? 10 : 0);

        el.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(zIndex);
      });
    };

    const tick = (now) => {
      if (document.hidden) return;
      const dt = Math.min(48, now - last);
      last = now;
      positionItems(dt);
      rafId = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      cancelAnimationFrame(rafId);
      if (!document.hidden) {
        last = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    positionItems(0);
    if (!document.hidden) {
      rafId = requestAnimationFrame(tick);
    }
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [innerItems, outerItems]);

  const handleMouseMove = (e) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    pointerRef.current.tx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointerRef.current.ty = ((e.clientY - rect.top) / rect.height) * 2 - 1;
  };

  const handleMouseLeave = () => {
    pointerRef.current.tx = 0;
    pointerRef.current.ty = 0;
  };

  const handleItemClick = (action) => {
    triggerExit(() => {
      if (!action) onEnter?.();
      else if (action.type === 'platform') onSelectPlatform?.(action.value);
      else if (action.type === 'topic') onSelectTopic?.(action.value);
      else if (action.type === 'tab') onNavigateTab?.(action.value);
      else onEnter?.();
    });
  };

  return (
    <div
      ref={stageRef}
      className={`lo-root${theme === 'light' ? ' is-light' : ''}${exiting ? ' is-exiting' : ''}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      role="dialog"
      aria-label="DSA Contest Arena Landing"
    >
      <header className="lo-topbar">
        <button type="button" className="lo-brand" onClick={() => triggerExit(onEnter)}>
          <img src="/images/brand-logo.png" alt="" className="lo-brand-logo" />
          <span>Contest Arena</span>
        </button>

        <div className="lo-topbar-right">
          <button
            type="button"
            className="lo-chrome-btn"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
          </button>
          <button type="button" className="lo-chrome-btn primary" onClick={() => triggerExit(onEnter)}>
            <Sparkles size={13} />
            <span>Open Arena</span>
          </button>
        </div>
      </header>

      <div className="lo-vignette" aria-hidden="true" />

      <div className="lo-orbit-field" aria-label="Platforms and tools orbit">
        {ORBIT_LOGOS.map((item, idx) => (
          <button
            key={item.id}
            ref={(el) => {
              itemRefs.current[idx] = el;
            }}
            type="button"
            className="lo-orbit-node"
            aria-label={item.label}
            title={item.label}
            onMouseEnter={() => {
              pausedRef.current = true;
              setHoveredLabel(item.label);
            }}
            onMouseLeave={() => {
              pausedRef.current = false;
              setHoveredLabel(null);
            }}
            onFocus={() => {
              pausedRef.current = true;
              setHoveredLabel(item.label);
            }}
            onBlur={() => {
              pausedRef.current = false;
              setHoveredLabel(null);
            }}
            onClick={() => handleItemClick(item.action)}
          >
            {item.svg}
          </button>
        ))}
      </div>

      <div className="lo-center">
        <span className="lo-eyebrow">{hoveredLabel || 'The stack'}</span>
        <h1 className="lo-title">The tools behind the lab</h1>
        <button type="button" className="lo-enter-btn" onClick={() => triggerExit(onEnter)}>
          <span>Enter Arena</span>
          <ArrowRight size={15} />
        </button>
        <div className="lo-meta">
          <span>{contestsCount > 0 ? `${contestsCount.toLocaleString()} contests` : 'Live contests'}</span>
          <span aria-hidden="true">·</span>
          <span>{problemsCount > 0 ? `${problemsCount.toLocaleString()} problems` : '26,000+ problems'}</span>
          <span aria-hidden="true">·</span>
          <span>CF · CC · LC</span>
        </div>
      </div>
    </div>
  );
}
