import React, { useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  CalendarDays,
  Check,
  ChevronDown,
  Filter,
  LayoutGrid,
  List,
  RefreshCw,
  Search,
  Trophy,
} from 'lucide-react';
import PlatformIcon from './PlatformIcon';

function formatCountdown(startTimeSeconds) {
  if (!startTimeSeconds) return '';
  const diffMs = startTimeSeconds * 1000 - Date.now();
  if (diffMs <= 0) return 'Live / Starting';
  const mins = Math.floor(diffMs / 60000);
  const days = Math.floor(mins / 1440);
  const hours = Math.floor((mins % 1440) / 60);
  if (days > 0) return `Starts in ${days}d ${hours}h`;
  if (hours > 0) return `Starts in ${hours}h ${mins % 60}m`;
  return `Starts in ${mins}m`;
}

export default function ContestWorkspace({
  tab,
  onSelectTab,
  upcomingCount = 0,
  completedCount = 0,
  bookmarkedCount = 0,
  shown,
  visibleCount,
  onLoadMore,
  loading,
  platform,
  platforms,
  onPlatformChange,
  division,
  divisions,
  onDivisionChange,
  sortOrder,
  onSortOrderChange,
  query,
  onQueryChange,
  searchInputRef,
  completedSet,
  savedSet,
  onToggleCompleted,
  onToggleSaved,
  contestId,
  contestProblems,
  isAdmin,
  onRetry,
}) {
  const [viewMode, setViewMode] = useState('table'); // 'table' | 'grid'

  const fmt = (t) =>
    t
      ? new Date(t * 1000).toLocaleDateString(undefined, {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        })
      : 'Date unavailable';

  const divisionLabel = (c) => {
    if (c?.division) return c.division;
    const name = String(c?.name || '').toLowerCase();
    if (c?.platform === 'LeetCode') {
      if (name.includes('biweekly')) return 'Biweekly';
      if (name.includes('weekly')) return 'Weekly';
      return 'Rated';
    }
    if (c?.platform === 'CodeChef') {
      if (name.includes('starters')) return 'Div. 1–4';
      return 'Rated';
    }
    return c?.platform === 'Codeforces' ? 'Unclassified' : '—';
  };

  const visibleRows = shown.slice(0, visibleCount);

  const contestTabs = [
    { id: 'Past contests', label: 'Past Contests' },
    { id: 'Upcoming', label: 'Upcoming', count: upcomingCount },
    ...(isAdmin
      ? [
          { id: 'Completed contests', label: 'Completed', count: completedCount },
          { id: 'Bookmarked', label: 'Bookmarked', count: bookmarkedCount },
        ]
      : []),
  ];

  return (
    <div className="contest-workspace">
      {/* Contest Sub-Navigation Tabs */}
      <div className="cw-subtabs" role="tablist" aria-label="Contest views">
        {contestTabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            className={`cw-subtab${tab === t.id ? ' active' : ''}`}
            onClick={() => onSelectTab?.(t.id)}
          >
            <span>{t.label}</span>
            {t.count > 0 && <em>{t.count}</em>}
          </button>
        ))}
      </div>

      {/* Unified Search & Filter Bar */}
      <div className="cw-toolbar">
        <div className="cw-search">
          <Search size={15} />
          <input
            ref={searchInputRef}
            type="text"
            placeholder="Search contests by name or platform..."
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            aria-label="Search contests"
            autoComplete="off"
          />
          {query && (
            <button
              type="button"
              className="cw-clear"
              onClick={() => onQueryChange('')}
              aria-label="Clear search"
            >
              ×
            </button>
          )}
          <kbd>⌘K</kbd>
        </div>

        <div className="cw-controls">
          <label className="cw-select">
            <Filter size={14} />
            <select
              aria-label="Filter by platform"
              value={platform}
              onChange={(e) => onPlatformChange(e.target.value)}
            >
              {platforms.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
            <ChevronDown size={13} />
          </label>

          <label className="cw-select">
            <select
              aria-label="Filter by division"
              value={division}
              onChange={(e) => onDivisionChange(e.target.value)}
            >
              {divisions.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <ChevronDown size={13} />
          </label>

          <label className="cw-select">
            <select
              aria-label="Sort contests"
              value={sortOrder}
              onChange={(e) => onSortOrderChange(e.target.value)}
            >
              <option value="desc">Newest first</option>
              <option value="asc">Oldest first</option>
            </select>
            <ChevronDown size={13} />
          </label>

          <div className="view-switch" role="group" aria-label="View layout">
            <button
              type="button"
              className={viewMode === 'table' ? 'active' : ''}
              onClick={() => setViewMode('table')}
              title="Table view"
              aria-pressed={viewMode === 'table'}
            >
              <List size={15} />
            </button>
            <button
              type="button"
              className={viewMode === 'grid' ? 'active' : ''}
              onClick={() => setViewMode('grid')}
              title="Card grid view"
              aria-pressed={viewMode === 'grid'}
            >
              <LayoutGrid size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* Quick Platform Pills */}
      <div className="cw-platform-pills" aria-label="Quick platform filters">
        {platforms.map((p) => (
          <button
            key={p}
            type="button"
            className={`cw-pill${platform === p ? ' active' : ''}`}
            onClick={() => onPlatformChange(p)}
            aria-pressed={platform === p}
          >
            {p !== 'All platforms' && <PlatformIcon platform={p} size={13} />}
            <span>{p}</span>
          </button>
        ))}
      </div>

      <div className="cw-results-meta">
        <span>
          <b>{shown.length.toLocaleString()}</b> {shown.length === 1 ? 'contest' : 'contests'}
        </span>
        <span>Sorted by {sortOrder === 'desc' ? 'newest first' : 'oldest first'}</span>
      </div>

      {loading ? (
        <div className="empty">
          <RefreshCw className="spin" />
          <b>Loading contest feed…</b>
        </div>
      ) : shown.length === 0 ? (
        <div className="empty">
          <Trophy size={28} />
          <b>No contests match this view</b>
          <p>Try clearing filters or refreshing the contest feed.</p>
          <button type="button" className="refresh" onClick={onRetry}>
            Refresh feed
          </button>
        </div>
      ) : viewMode === 'table' ? (
        <div className="cw-table-wrap">
          <div className="cw-table-head" aria-hidden="true">
            <span>Platform</span>
            <span>Contest</span>
            <span>Date</span>
            <span>Division</span>
            <span className="align-right">Actions</span>
          </div>
          <div className="cw-table-body">
            {visibleRows.map((c) => {
              const id = contestId(c);
              const cps = contestProblems(c);
              const isDone = completedSet.has(id);
              const isMarked = savedSet.has(id);
              const countdown = tab === 'Upcoming' ? formatCountdown(c.startTimeSeconds) : '';

              return (
                <div key={id} className={`cw-row${isDone ? ' is-done' : ''}`}>
                  <div>
                    <span className={`platform-pill ${String(c.platform || '').toLowerCase()}`}>
                      <PlatformIcon platform={c.platform} size={12} />
                      <span>{c.platform}</span>
                    </span>
                  </div>

                  <div className="cw-row-title">
                    <a href={c.url || '#'} target="_blank" rel="noreferrer">
                      {c.name}
                    </a>
                    <small>
                      {cps.length
                        ? `${cps.length} indexed problems`
                        : c.problemCount
                        ? `${c.problemCount} problems`
                        : countdown || 'Platform round'}
                    </small>
                  </div>

                  <div className="cw-row-date">
                    <CalendarDays size={13} />
                    <span>{fmt(c.startTimeSeconds)}</span>
                  </div>

                  <div>
                    <span className="division-chip">{divisionLabel(c)}</span>
                  </div>

                  <div className="cw-row-actions">
                    {isAdmin && (
                      <>
                        <button
                          type="button"
                          className={`cw-icon-action${isDone ? ' done' : ''}`}
                          onClick={() => onToggleCompleted(id)}
                          title={isDone ? 'Completed — click to undo' : 'Mark contest completed'}
                          aria-label={isDone ? 'Mark contest incomplete' : 'Mark contest completed'}
                          aria-pressed={isDone}
                        >
                          <Check size={14} strokeWidth={2.5} />
                        </button>
                        <button
                          type="button"
                          className={`cw-icon-action${isMarked ? ' marked' : ''}`}
                          onClick={() => onToggleSaved(id)}
                          title={isMarked ? 'Remove bookmark' : 'Bookmark contest'}
                          aria-label={isMarked ? 'Remove bookmark' : 'Bookmark contest'}
                          aria-pressed={isMarked}
                        >
                          <Bookmark size={14} fill={isMarked ? 'currentColor' : 'none'} />
                        </button>
                      </>
                    )}
                    <a
                      href={c.url || '#'}
                      target="_blank"
                      rel="noreferrer"
                      className="cw-open-link"
                    >
                      <span>{tab === 'Upcoming' ? 'Details' : 'Open'}</span>
                      <ArrowUpRight size={13} />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="contest-grid">
          {visibleRows.map((c) => {
            const id = contestId(c);
            const cps = contestProblems(c);
            const isDone = completedSet.has(id);
            const isMarked = savedSet.has(id);

            return (
              <article key={id} className={`contest-card${isDone ? ' is-done' : ''}`}>
                <div className="card-top">
                  <span className={`platform-pill ${String(c.platform || '').toLowerCase()}`}>
                    <PlatformIcon platform={c.platform} size={12} />
                    <span>{c.platform}</span>
                  </span>
                  <div className="card-actions">
                    {isAdmin && (
                      <>
                        <button
                          type="button"
                          className={`complete-mark${isDone ? ' done' : ''}`}
                          title={isDone ? 'Completed — click to undo' : 'Mark contest as completed'}
                          aria-label={isDone ? 'Mark contest incomplete' : 'Mark contest completed'}
                          aria-pressed={isDone}
                          onClick={() => onToggleCompleted(id)}
                        >
                          <Check size={14} strokeWidth={2.6} />
                        </button>
                        <button
                          type="button"
                          className={`bookmark${isMarked ? ' marked' : ''}`}
                          title={isMarked ? 'Remove bookmark' : 'Bookmark contest'}
                          aria-label={isMarked ? 'Remove bookmark' : 'Bookmark contest'}
                          onClick={() => onToggleSaved(id)}
                        >
                          <Bookmark size={15} fill={isMarked ? 'currentColor' : 'none'} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
                <h3>{c.name}</h3>
                <div className="meta">
                  <span>
                    <CalendarDays size={13} />
                    {fmt(c.startTimeSeconds)}
                  </span>
                  <span className="division">{divisionLabel(c)}</span>
                </div>
                <div className="card-footer">
                  <span>
                    {cps.length
                      ? `${cps.length} indexed problems`
                      : c.problemCount
                      ? `${c.problemCount} problems`
                      : 'Problem list on platform'}
                  </span>
                  <a href={c.url || '#'} target="_blank" rel="noreferrer" className="open-link">
                    {tab === 'Upcoming' ? 'Details' : 'View'} <ArrowUpRight size={13} />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {shown.length > visibleCount && (
        <div className="load-more-wrap">
          <button type="button" className="dsa-load-more-btn" onClick={onLoadMore}>
            Load 10 more ({shown.length - visibleCount} remaining)
          </button>
        </div>
      )}
    </div>
  );
}
