import React, { memo, useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  Check,
  ChevronDown,
  ChevronRight,
  Filter,
  RefreshCw,
  RotateCcw,
  Search,
} from 'lucide-react';
import {
  ORDERED_CATEGORIES,
  formatDifficultyLabel,
  getDifficultyBucket,
  getProblemCategory,
} from '../utils/problemCategories';
import PlatformIcon from './PlatformIcon';

const PLATFORMS = ['All platforms', 'Codeforces', 'CodeChef', 'LeetCode'];
const DIFFICULTIES = [
  { value: 'all', label: 'All difficulties' },
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'hard', label: 'Hard' },
  { value: 'unrated', label: 'Unrated' },
];
const STATUSES = [
  { value: 'all', label: 'All status' },
  { value: 'completed', label: 'Completed' },
  { value: 'incomplete', label: 'Incomplete' },
];

const INITIAL_PAGE_SIZE = 10;
const PAGE_INCREMENT = 10;
const INITIAL_CATEGORY_COUNT = 10;
const CATEGORY_INCREMENT = 10;
const WHEEL_RADIUS = 40;
const WHEEL_CIRCUMFERENCE = 2 * Math.PI * WHEEL_RADIUS;

const QUICK_TOPICS = [
  'Arrays & Prefix Sum',
  'Binary Search',
  'Strings',
  'Linked List',
  'Stack & Queues',
  'Trees & Binary Trees',
  'Graphs',
  'Dynamic Programming',
];

const ProblemItem = memo(function ProblemItem({
  problem,
  isSolved,
  isSaved,
  onToggleSolved,
  onToggleSaved,
}) {
  const diffLabel = formatDifficultyLabel(problem);
  const diffBucket = getDifficultyBucket(problem);
  const platformKey = String(problem.platform || '').toLowerCase();
  const tags = Array.isArray(problem.tags) ? problem.tags.slice(0, 3) : [];
  const cleanName = String(problem.name || 'Untitled problem').trim();

  return (
    <div className={`dsa-problem-row${isSolved ? ' is-solved' : ''}`}>
      <button
        type="button"
        className={`dsa-solve-toggle${isSolved ? ' done' : ''}`}
        onClick={() => onToggleSolved(problem.id)}
        aria-label={
          isSolved
            ? `Mark "${cleanName}" as incomplete`
            : `Mark "${cleanName}" as completed`
        }
        aria-pressed={isSolved}
        title={isSolved ? 'Completed — click to undo' : 'Mark as completed'}
      >
        <Check size={13} strokeWidth={2.8} />
      </button>

      <div className="dsa-problem-info">
        <a
          href={problem.url}
          target="_blank"
          rel="noreferrer"
          className="dsa-problem-title"
          title={cleanName}
        >
          {cleanName}
        </a>
        {tags.length > 0 && (
          <div className="dsa-problem-tags">
            {tags.map((tag) => (
              <span key={tag} className="dsa-tag-chip">
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="dsa-problem-meta">
        <span className={`dsa-platform-badge ${platformKey}`}>
          <PlatformIcon platform={problem.platform} size={11} />
          <span>{problem.platform}</span>
        </span>
        <span className={`dsa-diff-badge diff-${diffBucket}`}>{diffLabel}</span>
      </div>

      <div className="dsa-problem-actions">
        <button
          type="button"
          className={`dsa-bookmark-btn${isSaved ? ' marked' : ''}`}
          onClick={() => onToggleSaved(problem.id)}
          aria-label={
            isSaved
              ? `Remove bookmark for "${cleanName}"`
              : `Bookmark "${cleanName}"`
          }
          aria-pressed={isSaved}
          title={isSaved ? 'Remove bookmark' : 'Bookmark problem'}
        >
          <Bookmark size={15} fill={isSaved ? 'currentColor' : 'none'} />
        </button>

        <a
          href={problem.url}
          target="_blank"
          rel="noreferrer"
          className="dsa-open-btn"
          aria-label={`Open ${cleanName} on ${problem.platform}`}
        >
          <span>Open</span>
          <ArrowUpRight size={13} />
        </a>
      </div>
    </div>
  );
});

const CategoryRow = memo(function CategoryRow({
  category,
  matchingProblems,
  isFiltering,
  isExpanded,
  onToggleExpand,
  solvedSet,
  savedSet,
  onToggleSolved,
  onToggleSaved,
}) {
  const [visibleLimit, setVisibleLimit] = useState(INITIAL_PAGE_SIZE);

  const total = category.problems.length;
  const done = category.doneCount;
  const remaining = Math.max(0, total - done);
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  const isComplete = total > 0 && done === total;

  const listToRender = isExpanded ? matchingProblems.slice(0, visibleLimit) : [];
  const hasMore = isExpanded && matchingProblems.length > visibleLimit;

  return (
    <section className={`dsa-category-card${isExpanded ? ' expanded' : ''}`}>
      <button
        type="button"
        className="dsa-category-header"
        onClick={() => onToggleExpand(category.name)}
        aria-expanded={isExpanded}
      >
        <div className="dsa-category-left">
          <span className="dsa-category-chevron" aria-hidden="true">
            {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </span>
          <div className="dsa-category-title-wrap">
            <span className="dsa-category-name">{category.name}</span>
            {isFiltering && (
              <span className="dsa-match-pill">
                {matchingProblems.length} {matchingProblems.length === 1 ? 'match' : 'matches'}
              </span>
            )}
          </div>
        </div>

        <div className="dsa-category-right">
          <div className="dsa-category-progress-wrap" aria-label={`${pct}% completed`}>
            <div className="dsa-progress-track">
              <div
                className={`dsa-progress-fill${isComplete ? ' complete' : ''}`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          <div className="dsa-category-counts">
            <span className={`dsa-count-fraction${isComplete ? ' complete' : ''}`}>
              <b>{done.toLocaleString()}</b> / {total.toLocaleString()}
            </span>
            <span className="dsa-count-sep">·</span>
            <span className="dsa-count-pct">{pct}%</span>
            <span className="dsa-count-rem" title={`${remaining.toLocaleString()} remaining`}>
              ({remaining.toLocaleString()} left)
            </span>
          </div>
        </div>
      </button>

      {isExpanded && (
        <div className="dsa-category-body">
          {matchingProblems.length === 0 ? (
            <div className="dsa-category-empty">No problems in this category match your filters.</div>
          ) : (
            <>
              <div className="dsa-problem-table-head" aria-hidden="true">
                <span>Status</span>
                <span>Problem</span>
                <span>Platform &amp; Difficulty</span>
                <span>Actions</span>
              </div>
              <div className="dsa-problem-list">
                {listToRender.map((p) => (
                  <ProblemItem
                    key={p.id}
                    problem={p}
                    isSolved={solvedSet.has(p.id)}
                    isSaved={savedSet.has(p.id)}
                    onToggleSolved={onToggleSolved}
                    onToggleSaved={onToggleSaved}
                  />
                ))}
              </div>
              {hasMore && (
                <div className="dsa-category-more">
                  <button
                    type="button"
                    className="dsa-load-more-btn"
                    onClick={() => setVisibleLimit((n) => n + PAGE_INCREMENT)}
                  >
                    Show {Math.min(PAGE_INCREMENT, matchingProblems.length - visibleLimit)} more (
                    {(matchingProblems.length - visibleLimit).toLocaleString()} remaining)
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </section>
  );
});

export default function ProblemsPage({
  problems,
  problemsLoading,
  problemError,
  problemsLoaded,
  onRetryLoad,
  solvedSet,
  savedSet,
  onToggleSolved,
  onToggleSaved,
  platform,
  onPlatformChange,
  query,
  onQueryChange,
  topicSuggestions,
  jumpTopic,
  onClearJumpTopic,
}) {
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [activeTopic, setActiveTopic] = useState(null);
  const [expandedCategories, setExpandedCategories] = useState(() => new Set());
  const [visibleCategoryCount, setVisibleCategoryCount] = useState(INITIAL_CATEGORY_COUNT);
  const [suggestionsDismissed, setSuggestionsDismissed] = useState(false);

  const onToggleSolvedRef = useRef(onToggleSolved);
  onToggleSolvedRef.current = onToggleSolved;
  const handleToggleSolved = useCallback((id) => {
    onToggleSolvedRef.current?.(id);
  }, []);

  const onToggleSavedRef = useRef(onToggleSaved);
  onToggleSavedRef.current = onToggleSaved;
  const handleToggleSaved = useCallback((id) => {
    onToggleSavedRef.current?.(id);
  }, []);

  useEffect(() => {
    if (!jumpTopic) return;
    setActiveTopic(jumpTopic);
    setVisibleCategoryCount(INITIAL_CATEGORY_COUNT);
    setExpandedCategories((prev) => {
      if (prev.has(jumpTopic)) return prev;
      const next = new Set(prev);
      next.add(jumpTopic);
      return next;
    });
    onClearJumpTopic?.();
  }, [jumpTopic, onClearJumpTopic]);

  const normalizedQuery = query.trim().toLowerCase().replace(/[-_]+/g, ' ').replace(/\s+/g, ' ');
  const deferredQuery = useDeferredValue(normalizedQuery);

  // Pre-index problems into ordered DSA categories once when problems dataset loads.
  const indexedCategories = useMemo(() => {
    const grouped = new Map();
    for (const catName of ORDERED_CATEGORIES) {
      grouped.set(catName, []);
    }

    for (const p of problems) {
      const category = getProblemCategory(p);
      const tags = Array.isArray(p.tags) ? p.tags : [];
      const diffBucket = getDifficultyBucket(p);
      const searchText = [
        p.name || '',
        category,
        ...tags,
        p.platform || '',
        p.difficulty || '',
        p.rating || '',
      ]
        .join(' ')
        .toLowerCase()
        .replace(/[-_]+/g, ' ')
        .replace(/\s+/g, ' ');

      const enriched = {
        ...p,
        _category: category,
        _diffBucket: diffBucket,
        _searchText: searchText,
      };

      if (!grouped.has(category)) grouped.set(category, []);
      grouped.get(category).push(enriched);
    }

    const result = [];
    for (const [name, list] of grouped.entries()) {
      if (list.length > 0) {
        result.push({ name, problems: list });
      }
    }
    return result;
  }, [problems]);

  // Compute overall and per-category progress dynamically from solvedSet.
  const { categoriesWithProgress, totalCount, completedCount, remainingCount, overallPct, bookmarkedCount } =
    useMemo(() => {
      let total = 0;
      let done = 0;
      let bookmarked = 0;

      const withProgress = indexedCategories.map((cat) => {
        let catDone = 0;
        for (const p of cat.problems) {
          if (solvedSet.has(p.id)) catDone++;
          if (savedSet.has(p.id)) bookmarked++;
        }
        total += cat.problems.length;
        done += catDone;
        return {
          ...cat,
          doneCount: catDone,
        };
      });

      const pct = total > 0 ? Math.round((done / total) * 100) : 0;
      return {
        categoriesWithProgress: withProgress,
        totalCount: total,
        completedCount: done,
        remainingCount: Math.max(0, total - done),
        overallPct: pct,
        bookmarkedCount: bookmarked,
      };
    }, [indexedCategories, solvedSet, savedSet]);

  const availableQuickTopics = useMemo(() => {
    const present = new Set(categoriesWithProgress.map((c) => c.name));
    return QUICK_TOPICS.filter((topic) => present.has(topic));
  }, [categoriesWithProgress]);

  const platformSummary = useMemo(() => {
    const counts = { Codeforces: 0, CodeChef: 0, LeetCode: 0 };
    for (const p of problems) {
      if (p.platform && Object.prototype.hasOwnProperty.call(counts, p.platform)) {
        counts[p.platform]++;
      }
    }
    return [
      { label: 'CF', full: 'Codeforces', count: counts.Codeforces },
      { label: 'CC', full: 'CodeChef', count: counts.CodeChef },
      { label: 'LC', full: 'LeetCode', count: counts.LeetCode },
    ].filter((item) => item.count > 0);
  }, [problems]);

  const clampedPct = Math.max(0, Math.min(100, overallPct));
  const isAllComplete = totalCount > 0 && completedCount === totalCount;
  const wheelDashOffset = WHEEL_CIRCUMFERENCE * (1 - clampedPct / 100);

  const isFiltering =
    platform !== 'All platforms' ||
    difficultyFilter !== 'all' ||
    statusFilter !== 'all' ||
    bookmarkedOnly ||
    activeTopic !== null ||
    deferredQuery.length > 0;

  // Filter problems within each category without losing category context.
  const filteredCategories = useMemo(() => {
    const sourceCategories = activeTopic
      ? categoriesWithProgress.filter((cat) => cat.name === activeTopic)
      : categoriesWithProgress;

    if (!isFiltering) {
      return sourceCategories.map((cat) => ({
        category: cat,
        matchingProblems: cat.problems,
      }));
    }

    const matched = [];
    for (const cat of sourceCategories) {
      const catMatchesQuery =
        !deferredQuery || cat.name.toLowerCase().includes(deferredQuery);

      const filteredList = cat.problems.filter((p) => {
        if (platform !== 'All platforms' && p.platform !== platform) return false;
        if (difficultyFilter !== 'all' && p._diffBucket !== difficultyFilter) return false;
        if (statusFilter === 'completed' && !solvedSet.has(p.id)) return false;
        if (statusFilter === 'incomplete' && solvedSet.has(p.id)) return false;
        if (bookmarkedOnly && !savedSet.has(p.id)) return false;
        if (deferredQuery && !catMatchesQuery && !p._searchText.includes(deferredQuery)) {
          return false;
        }
        return true;
      });

      if (filteredList.length > 0) {
        matched.push({
          category: cat,
          matchingProblems: filteredList,
        });
      }
    }
    return matched;
  }, [
    isFiltering,
    categoriesWithProgress,
    activeTopic,
    platform,
    difficultyFilter,
    statusFilter,
    bookmarkedOnly,
    deferredQuery,
    solvedSet,
    savedSet,
  ]);

  const totalMatching = useMemo(
    () => filteredCategories.reduce((sum, item) => sum + item.matchingProblems.length, 0),
    [filteredCategories]
  );

  const toggleExpand = useCallback((categoryName) => {
    setExpandedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(categoryName)) next.delete(categoryName);
      else next.add(categoryName);
      return next;
    });
  }, []);

  const collapseAll = useCallback(() => {
    setExpandedCategories(new Set());
  }, []);

  const handleSelectTopic = useCallback((topicName) => {
    setVisibleCategoryCount(INITIAL_CATEGORY_COUNT);
    if (!topicName) {
      setActiveTopic(null);
      return;
    }
    setActiveTopic((prev) => {
      const next = prev === topicName ? null : topicName;
      if (next) {
        setExpandedCategories((exp) => {
          if (exp.has(next)) return exp;
          const updated = new Set(exp);
          updated.add(next);
          return updated;
        });
      }
      return next;
    });
  }, []);

  const resetFilters = useCallback(() => {
    onQueryChange('');
    onPlatformChange('All platforms');
    setDifficultyFilter('all');
    setStatusFilter('all');
    setBookmarkedOnly(false);
    setActiveTopic(null);
    setVisibleCategoryCount(INITIAL_CATEGORY_COUNT);
    setSuggestionsDismissed(false);
  }, [onQueryChange, onPlatformChange]);

  if (problemsLoading && !problemsLoaded) {
    return (
      <div className="dsa-problems-dashboard" aria-busy="true" aria-label="Loading DSA problem library">
        <div className="dsa-skeleton-card dsa-skeleton-header">
          <div className="dsa-skeleton-line w-40 h-24" />
          <div className="dsa-skeleton-line w-65 h-14" />
          <div className="dsa-skeleton-grid">
            <div className="dsa-skeleton-pill" />
            <div className="dsa-skeleton-pill" />
            <div className="dsa-skeleton-pill" />
            <div className="dsa-skeleton-pill" />
          </div>
        </div>
        <div className="dsa-category-list">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="dsa-skeleton-card dsa-skeleton-row">
              <div className="dsa-skeleton-line w-35 h-16" />
              <div className="dsa-skeleton-line w-25 h-10" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (problemError && !problemsLoaded) {
    return (
      <div className="empty">
        <b>Problem library unavailable</b>
        <p>{problemError}</p>
        <button type="button" className="refresh" onClick={onRetryLoad}>
          Retry problem library
        </button>
      </div>
    );
  }

  return (
    <div className="dsa-problems-dashboard">
      {/* Problems Dashboard Header */}
      <header className="dsa-header-card" style={{ position: 'relative', overflow: 'hidden' }}>
        <div className="dsa-header-bg" aria-hidden="true" />
        <div className="dsa-header-top" style={{ position: 'relative', zIndex: 1 }}>
          <div className="dsa-header-title">
            <h2
              style={{
                fontSize: 'clamp(24px, 2.4vw, 30px)',
                fontWeight: 700,
                letterSpacing: '-0.03em',
                color: 'var(--ink-primary)',
              }}
            >
              Problems{' '}
              <span
                style={{
                  fontWeight: 500,
                  color: 'var(--ink-tertiary)',
                  fontSize: '0.62em',
                  letterSpacing: '-0.01em',
                }}
              >
                · Topic Library
              </span>
            </h2>
            <p>Practice DSA systematically across important topics.</p>
          </div>

          <div className="dsa-header-progress-summary">
            <div
              className="dsa-progress-wheel-row"
              style={{ display: 'flex', alignItems: 'center', gap: '16px' }}
            >
              <div
                className="dsa-wheel-wrap"
                style={{ position: 'relative', width: '96px', height: '96px', flexShrink: 0 }}
              >
                <svg
                  className="dsa-progress-wheel"
                  width="96"
                  height="96"
                  viewBox="0 0 96 96"
                  aria-hidden="true"
                >
                  <circle
                    className="dsa-wheel-track"
                    cx="48"
                    cy="48"
                    r={WHEEL_RADIUS}
                  />
                  <circle
                    className={`dsa-wheel-arc${isAllComplete ? ' complete' : ''}`}
                    cx="48"
                    cy="48"
                    r={WHEEL_RADIUS}
                    strokeDasharray={WHEEL_CIRCUMFERENCE}
                    strokeDashoffset={wheelDashOffset}
                    transform="rotate(-90 48 48)"
                  />
                </svg>
                <div
                  className="dsa-wheel-center"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    pointerEvents: 'none',
                    lineHeight: 1.05,
                  }}
                >
                  <strong
                    style={{
                      fontSize: '20px',
                      fontWeight: 700,
                      letterSpacing: '-0.03em',
                      fontVariantNumeric: 'tabular-nums',
                      color: isAllComplete ? 'var(--green)' : 'var(--ink-primary)',
                    }}
                  >
                    {overallPct}%
                  </strong>
                  <span
                    style={{
                      fontSize: '10.5px',
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                      color: 'var(--ink-tertiary)',
                      marginTop: '2px',
                    }}
                  >
                    Done
                  </span>
                </div>
              </div>

              <div
                className="dsa-progress-details"
                style={{
                  flex: '1 1 auto',
                  minWidth: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                }}
              >
                <div className="dsa-overall-fraction">
                  <strong>{completedCount.toLocaleString()}</strong>
                  <span>/ {totalCount.toLocaleString()}</span>
                  <span
                    className="dsa-overall-pct"
                    style={{
                      color: isAllComplete
                        ? 'var(--green)'
                        : 'var(--ink-secondary)',
                      fontWeight: 600,
                    }}
                  >
                    {remainingCount.toLocaleString()} left
                  </span>
                </div>
                <div
                  className="dsa-overall-bar-track"
                  role="progressbar"
                  aria-valuenow={overallPct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`Overall problem completion: ${overallPct}%`}
                >
                  <div
                    className={`dsa-overall-bar-fill${isAllComplete ? ' complete' : ''}`}
                    style={{ width: `${overallPct}%` }}
                  />
                </div>
                {platformSummary.length > 0 && (
                  <div
                    className="dsa-platform-dist"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '6px 10px',
                      fontSize: '11.5px',
                      color: 'var(--ink-secondary)',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {platformSummary.map((item) => (
                      <span
                        key={item.full}
                        title={`${item.full}: ${item.count.toLocaleString()} problems`}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                      >
                        <PlatformIcon platform={item.full} size={12} />
                        <strong style={{ fontWeight: 600, color: 'var(--ink-primary)' }}>
                          {item.label}
                        </strong>{' '}
                        {item.count.toLocaleString()}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="dsa-header-stats" style={{ position: 'relative', zIndex: 1 }}>
          <div className="dsa-stat-pill">
            <span className="dsa-stat-label">Total Problems</span>
            <strong className="dsa-stat-val">{totalCount.toLocaleString()}</strong>
          </div>
          <div className="dsa-stat-pill is-done">
            <span className="dsa-stat-label">Completed</span>
            <strong className="dsa-stat-val">{completedCount.toLocaleString()}</strong>
          </div>
          <div className="dsa-stat-pill">
            <span className="dsa-stat-label">Remaining</span>
            <strong className="dsa-stat-val">{remainingCount.toLocaleString()}</strong>
          </div>
          <div className="dsa-stat-pill">
            <span className="dsa-stat-label">Topics</span>
            <strong className="dsa-stat-val">{categoriesWithProgress.length}</strong>
          </div>
        </div>
      </header>

      {/* Quick Topic Jump Bar */}
      <nav className="dsa-topic-shelf" aria-label="Quick topic filter">
        <button
          type="button"
          className={`dsa-topic-pill${activeTopic === null ? ' active' : ''}`}
          onClick={() => handleSelectTopic(null)}
          aria-pressed={activeTopic === null}
        >
          All Topics
        </button>
        {availableQuickTopics.map((topic) => {
          const isActive = activeTopic === topic;
          return (
            <button
              key={topic}
              type="button"
              className={`dsa-topic-pill${isActive ? ' active' : ''}`}
              onClick={() => handleSelectTopic(topic)}
              aria-pressed={isActive}
            >
              {topic}
            </button>
          );
        })}
      </nav>

      {/* Search & Filters Toolbar */}
      <div className="dsa-toolbar">
        <div className="dsa-search-box search-with-suggestions">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search problems or DSA topics (e.g. Binary Search, DP, Two Sum)..."
            value={query}
            onChange={(e) => {
              onQueryChange(e.target.value);
              setSuggestionsDismissed(false);
            }}
            aria-label="Search problems or DSA topics"
            autoComplete="off"
          />
          {query && (
            <button
              type="button"
              className="dsa-clear-search"
              onClick={() => onQueryChange('')}
              aria-label="Clear search"
            >
              ×
            </button>
          )}
          {!suggestionsDismissed && topicSuggestions.length > 0 && (
            <div className="topic-suggestions" role="listbox" aria-label="Topic suggestions">
              {topicSuggestions.slice(0, 8).map((topic) => (
                <button
                  type="button"
                  role="option"
                  key={topic}
                  onClick={() => {
                    onQueryChange(topic);
                    setSuggestionsDismissed(true);
                  }}
                >
                  <span>{topic}</span>
                  <small>Topic</small>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="dsa-filter-controls">
          <label className="dsa-select-wrap">
            <Filter size={14} />
            <select
              aria-label="Filter by platform"
              value={platform}
              onChange={(e) => onPlatformChange(e.target.value)}
            >
              {PLATFORMS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
            <ChevronDown size={14} />
          </label>

          <label className="dsa-select-wrap">
            <select
              aria-label="Filter by difficulty"
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
            >
              {DIFFICULTIES.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
            <ChevronDown size={14} />
          </label>

          <label className="dsa-select-wrap">
            <select
              aria-label="Filter by completion status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              {STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
            <ChevronDown size={14} />
          </label>

          <button
            type="button"
            className={`dsa-filter-toggle${bookmarkedOnly ? ' active' : ''}`}
            onClick={() => setBookmarkedOnly((v) => !v)}
            aria-pressed={bookmarkedOnly}
          >
            <Bookmark size={14} fill={bookmarkedOnly ? 'currentColor' : 'none'} />
            <span>Bookmarked</span>
            {bookmarkedCount > 0 && <em>{bookmarkedCount}</em>}
          </button>
        </div>
      </div>

      {/* Results & Actions Bar */}
      <div className="dsa-results-bar">
        <div className="dsa-results-summary">
          {isFiltering ? (
            <span>
              Showing <b>{totalMatching.toLocaleString()}</b> matching{' '}
              {totalMatching === 1 ? 'problem' : 'problems'} across{' '}
              <b>{filteredCategories.length}</b>{' '}
              {filteredCategories.length === 1 ? 'category' : 'categories'}
            </span>
          ) : (
            <span>
              <b>{categoriesWithProgress.length}</b> DSA categories · Click any category to
              expand its problems
            </span>
          )}
        </div>

        <div className="dsa-results-actions">
          {isFiltering && (
            <button type="button" className="dsa-text-btn" onClick={resetFilters}>
              <RotateCcw size={13} />
              <span>Reset filters</span>
            </button>
          )}
          {expandedCategories.size > 0 && (
            <button type="button" className="dsa-text-btn" onClick={collapseAll}>
              Collapse all ({expandedCategories.size})
            </button>
          )}
        </div>
      </div>

      {/* Category Accordion List (10-first pagination for speed) */}
      {filteredCategories.length === 0 ? (
        <div className="empty">
          <b>No matching problems found</b>
          <p>Try adjusting your search term, platform, difficulty, or status filters.</p>
          <button type="button" className="refresh" onClick={resetFilters}>
            Clear all filters
          </button>
        </div>
      ) : (
        <>
          <div className="dsa-category-list">
            {filteredCategories.slice(0, visibleCategoryCount).map(({ category, matchingProblems }, index) => {
              const isExpanded =
                expandedCategories.has(category.name) ||
                activeTopic === category.name ||
                (isFiltering && deferredQuery.length > 0 && index < 2 && expandedCategories.size === 0);

              return (
                <CategoryRow
                  key={category.name}
                  category={category}
                  matchingProblems={matchingProblems}
                  isFiltering={isFiltering}
                  isExpanded={isExpanded}
                  onToggleExpand={toggleExpand}
                  solvedSet={solvedSet}
                  savedSet={savedSet}
                  onToggleSolved={handleToggleSolved}
                  onToggleSaved={handleToggleSaved}
                />
              );
            })}
          </div>

          {filteredCategories.length > visibleCategoryCount && (
            <div className="dsa-category-pagination">
              <span className="dsa-pagination-meta">
                Showing <b>{visibleCategoryCount}</b> of <b>{filteredCategories.length}</b> categories
              </span>
              <div className="dsa-pagination-actions">
                <button
                  type="button"
                  className="dsa-load-more-btn"
                  onClick={() => setVisibleCategoryCount((n) => n + CATEGORY_INCREMENT)}
                >
                  Load {Math.min(CATEGORY_INCREMENT, filteredCategories.length - visibleCategoryCount)} more categories (
                  {filteredCategories.length - visibleCategoryCount} remaining)
                </button>
                <button
                  type="button"
                  className="dsa-text-btn"
                  onClick={() => setVisibleCategoryCount(filteredCategories.length)}
                >
                  Show all
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
