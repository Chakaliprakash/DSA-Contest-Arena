import React from 'react';
import { Bell, Flame, Menu, Moon, Orbit, RefreshCw, Search, Sun } from 'lucide-react';

export default function Topbar({
  tab,
  onSelectTab,
  mobileOpen,
  onToggleSidebar,
  theme,
  onToggleTheme,
  user,
  authBusy,
  onGoogleSignIn,
  onGoogleSignOut,
  cloudSyncing,
  isAdmin,
  notificationsOpen,
  onToggleNotifications,
  hasNotificationAlert,
  refreshing,
  onRefresh,
  syncTriggering,
  onRunSync,
  onOpenLogin,
  onSignOut,
  onFocusSearch,
  onOpenOrbit,
  upcomingCount = 0,
  lastSync,
}) {
  const isContestSection = ['Past contests', 'Upcoming', 'Completed contests', 'Bookmarked'].includes(tab);
  const primaryLinks = [
    { id: 'Overview', label: 'Overview' },
    { id: 'Problems', label: 'Problems' },
    { id: 'Past contests', label: 'Contests', badge: upcomingCount > 0 ? upcomingCount : null, activeMatch: isContestSection },
    { id: 'Progress & Recommendations', label: 'Analytics' },
    { id: 'About', label: 'About' },
  ];

  return (
    <header className="sarab-header-wrap">
      {/* Top Dark Utility Strip (Sarab style) */}
      <div className="sarab-utility-bar">
        <div className="sarab-utility-inner">
          <div className="sarab-utility-left">
            <span>Codeforces · CodeChef · LeetCode</span>
            <span className="sarab-utility-sep">·</span>
            <span>
              {lastSync
                ? `Synced ${new Date(lastSync).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`
                : 'Live Contest & DSA Feed'}
            </span>
          </div>
          <div className="sarab-utility-right">
            <span className="sarab-promo-pill">
              <Flame size={11} />
              <span>DAILY SYNC ACTIVE</span>
            </span>
          </div>
        </div>
      </div>

      {/* Main Sticky White Navbar */}
      <div className="topbar">
        <div className="topbar-left">
          <button
            type="button"
            className="topbar-icon-btn hamb-btn"
            onClick={onToggleSidebar}
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
          >
            <Menu size={17} />
          </button>

          <button
            type="button"
            className="topbar-brand"
            onClick={() => onSelectTab('Overview')}
          >
            <span className="brand-logo-wrap">
              <img src="/images/brand-logo.png" alt="" className="brand-logo-img" />
            </span>
            <span className="topbar-brand-text">
              <b className="topbar-brand-name">Contest Arena</b>
              <small className="topbar-brand-sub">DSA &amp; CONTEST WORKSPACE</small>
            </span>
          </button>
        </div>

        <nav className="topbar-nav" aria-label="Primary navigation">
          {primaryLinks.map((item) => {
            const isActive = item.activeMatch ?? tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`topbar-nav-link${isActive ? ' active' : ''}`}
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
              >
                <span>{item.label}</span>
                {item.badge !== undefined && item.badge !== null && (
                  <em className="topbar-nav-badge">{item.badge}</em>
                )}
              </button>
            );
          })}
        </nav>

        <div className="topbar-actions">
          <button
            type="button"
            className="topbar-icon-btn"
            onClick={onFocusSearch}
            title="Command search (Ctrl/Cmd + K)"
            aria-label="Open command search"
          >
            <Search size={16} />
          </button>

          <button
            type="button"
            className="topbar-icon-btn"
            onClick={onToggleTheme}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label="Toggle color theme"
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          {isAdmin && (
            <button
              type="button"
              className={`topbar-icon-btn${notificationsOpen ? ' active' : ''}`}
              onClick={onToggleNotifications}
              title="Notifications & sync health"
              aria-label="Toggle notifications"
              aria-expanded={notificationsOpen}
            >
              <Bell size={16} />
              {hasNotificationAlert && <i className="notif-dot" aria-hidden="true" />}
            </button>
          )}

          <button
            type="button"
            className="topbar-btn"
            onClick={onOpenOrbit}
            title="Open Logo Orbit landing page"
          >
            <Orbit size={14} />
            <span>Orbit</span>
          </button>

          <button
            type="button"
            className="topbar-btn"
            disabled={refreshing}
            onClick={onRefresh}
            aria-live="polite"
            title="Refresh feed"
          >
            <RefreshCw size={14} className={refreshing ? 'spin' : ''} />
            <span>{refreshing ? 'Refreshing…' : 'Refresh'}</span>
          </button>

          {isAdmin && (
            <button
              type="button"
              className="topbar-btn"
              disabled={syncTriggering}
              onClick={onRunSync}
            >
              <RefreshCw size={14} className={syncTriggering ? 'spin' : ''} />
              <span>{syncTriggering ? 'Queueing…' : 'Sync'}</span>
            </button>
          )}

          {user ? (
            <div className="google-user-pill" title={user.email || 'Signed in with Google'}>
              {user.photoURL ? (
                <img src={user.photoURL} alt="" className="google-avatar" referrerPolicy="no-referrer" />
              ) : (
                <span className="google-avatar-fallback">
                  {(user.displayName || user.email || 'U')[0].toUpperCase()}
                </span>
              )}
              <span className="google-user-name">
                {user.displayName?.split(' ')[0] || 'Account'}
              </span>
              {isAdmin && (
                <button
                  type="button"
                  className="admin-pill-badge"
                  onClick={() => onSelectTab('About')}
                  title="Open Admin & Signed-in Users"
                  style={{ cursor: 'pointer', border: 'none' }}
                >
                  ADMIN
                </button>
              )}
              {cloudSyncing && <RefreshCw size={11} className="spin" />}
              <button
                type="button"
                className="google-signout-btn"
                onClick={onGoogleSignOut}
                title="Sign out of Google"
              >
                Sign out
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="topbar-btn primary google-signin-btn"
              disabled={authBusy}
              onClick={onGoogleSignIn}
              title="Sign in or sign up with Google to save progress in the cloud"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#FFFFFF" d="M23.745 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-8.97Z" />
                <path fill="#FFFFFF" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
                <path fill="#FFFFFF" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
                <path fill="#FFFFFF" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
              </svg>
              <span>{authBusy ? 'Signing in…' : 'Google Sign in'}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
