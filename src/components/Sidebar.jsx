import React from 'react';
import {
  Activity,
  Bookmark,
  CalendarDays,
  CheckCircle2,
  Code2,
  LayoutDashboard,
  Layers,
  ShieldCheck,
  Smartphone,
  Target,
  Trophy,
  X,
} from 'lucide-react';
import PlatformIcon from './PlatformIcon';

const NAV_ICONS = {
  Overview: LayoutDashboard,
  'Past contests': Layers,
  Problems: Code2,
  Upcoming: CalendarDays,
  'Completed contests': CheckCircle2,
  Bookmarked: Bookmark,
  'Progress & Recommendations': Activity,
  'Install app': Smartphone,
  'Sync health': ShieldCheck,
};

export default function Sidebar({
  nav,
  tab,
  onSelectTab,
  platform,
  platforms,
  platformCount,
  onSelectPlatform,
  upcomingCount,
  completedCount,
  mobileOpen,
  onCloseMobile,
  collapsed,
}) {
  const workspaceItems = nav.filter((n) =>
    ['Overview', 'Past contests', 'Problems', 'Upcoming'].includes(n)
  );
  const libraryItems = nav.filter((n) =>
    ['Completed contests', 'Bookmarked', 'Progress & Recommendations'].includes(n)
  );
  const systemItems = nav.filter((n) => ['Install app', 'Sync health'].includes(n));

  const renderNavButton = (name) => {
    const Icon = NAV_ICONS[name] || Layers;
    const isActive = tab === name;
    const badge =
      name === 'Upcoming' && upcomingCount > 0
        ? upcomingCount
        : name === 'Completed contests' && completedCount > 0
        ? completedCount
        : null;

    return (
      <button
        key={name}
        type="button"
        className={`side-nav-btn${isActive ? ' active' : ''}`}
        onClick={() => {
          onSelectTab(name);
          onCloseMobile();
        }}
        title={collapsed ? name : undefined}
        aria-current={isActive ? 'page' : undefined}
      >
        <Icon size={16} strokeWidth={1.9} className="side-nav-icon" />
        <span className="side-nav-label">{name}</span>
        {badge !== null && <em className="side-nav-badge">{badge}</em>}
      </button>
    );
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}
      <aside
        className={`sidebar${mobileOpen ? ' open' : ''}${collapsed ? ' collapsed' : ''}`}
        aria-label="Primary navigation"
      >
        <div className="sidebar-brand">
          <div className="brand-mark">
            <Trophy size={18} strokeWidth={2.2} />
          </div>
          <div className="brand-copy">
            <b>Contest Arena</b>
            <small>DSA WORKSPACE</small>
          </div>
          <button
            type="button"
            className="mobile-close"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <div className="sidebar-scroll">
          <div className="side-group">
            <div className="side-group-label">WORKSPACE</div>
            {workspaceItems.map(renderNavButton)}
          </div>

          {libraryItems.length > 0 && (
            <div className="side-group">
              <div className="side-group-label">PERSONAL</div>
              {libraryItems.map(renderNavButton)}
            </div>
          )}

          <div className="side-group">
            <div className="side-group-label">PLATFORMS</div>
            {platforms.map((p, idx) => {
              const isPlatActive = platform === p && tab === 'Past contests';
              return (
                <button
                  key={p}
                  type="button"
                  className={`side-platform-btn${isPlatActive ? ' active' : ''}`}
                  onClick={() => {
                    onSelectPlatform(p);
                    onCloseMobile();
                  }}
                  title={collapsed ? `${p} (${platformCount(p)})` : undefined}
                  aria-current={isPlatActive ? 'page' : undefined}
                >
                  <PlatformIcon platform={p} size={15} />
                  <span className="side-nav-label">{p}</span>
                  <span className="side-plat-count">{platformCount(p)}</span>
                </button>
              );
            })}
          </div>

          {systemItems.length > 0 && (
            <div className="side-group">
              <div className="side-group-label">SYSTEM</div>
              {systemItems.map(renderNavButton)}
            </div>
          )}
        </div>

        <div className="sidebar-footer">
          <div className="sidebar-focus-card">
            <Target size={15} />
            <div>
              <b>Daily Momentum</b>
              <p>Solve systematically. Track every contest.</p>
            </div>
          </div>
          <span className="sidebar-version">DSA CONTEST ARENA · v2.0</span>
        </div>
      </aside>
    </>
  );
}
