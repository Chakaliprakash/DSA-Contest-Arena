import React, { Suspense, lazy, useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronUp, RefreshCw } from 'lucide-react';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import ToastContainer from './components/Toast';
import CommandPalette from './components/CommandPalette';
import {
  isFirebaseConfigured,
  listSignedInUsers,
  loadUserProgress,
  saveUserProgress,
  signInWithGoogle,
  signOutGoogle,
  subscribeToAuth,
  subscribeToSignedInUsers,
} from './lib/firebase';

import OverviewDashboard from './components/OverviewDashboard';
import ContestWorkspace from './components/ContestWorkspace';
import LogoOrbitLanding from './components/LogoOrbitLanding';

const preloadProblemsPage = () => import('./components/ProblemsPage');
const ProblemsPage = lazy(preloadProblemsPage);

const PLATFORMS = ['All platforms', 'Codeforces', 'CodeChef', 'LeetCode'];
const DIVS = ['All divisions', 'Div. 1', 'Div. 2', 'Div. 3', 'Div. 4', 'Div. 1 + Div. 2', 'Weekly', 'Biweekly'];

const getContestDivision = (c) => {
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

const readStorage = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    const value = JSON.parse(raw);
    if (Array.isArray(fallback)) return Array.isArray(value) ? value : fallback;
    if (fallback && typeof fallback === 'object') {
      return value && typeof value === 'object' && !Array.isArray(value) ? value : fallback;
    }
    return value;
  } catch {
    return fallback;
  }
};

const writeStorage = (key, value) => {
  try {
    localStorage.setItem(key, value);
  } catch {}
};

function ProgressPanel({ solved, solvedAt, problems, onLoadProblems, problemsLoading }) {
  const solvedSet = useMemo(() => new Set(solved), [solved]);
  const activity = useMemo(() => {
    const counts = new Map();
    const now = new Date();
    for (const stamp of Object.values(solvedAt || {})) {
      const d = new Date(stamp);
      if (Number.isNaN(d.getTime())) continue;
      const key = [d.getFullYear(), d.getMonth(), d.getDate()].join('-');
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(now);
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - (6 - i));
      const key = [d.getFullYear(), d.getMonth(), d.getDate()].join('-');
      return { label: d.toLocaleDateString(undefined, { weekday: 'short' }), count: counts.get(key) || 0 };
    });
  }, [solvedAt]);

  const topics = useMemo(() => {
    const map = new Map();
    for (const p of problems) {
      for (const raw of Array.isArray(p.tags) ? p.tags : []) {
        const tag = String(raw).trim();
        if (!tag) continue;
        const key = tag.toLowerCase();
        const row = map.get(key) || { name: tag, total: 0, done: 0 };
        row.total++;
        if (solvedSet.has(p.id)) row.done++;
        map.set(key, row);
      }
    }
    return [...map.values()]
      .filter((x) => x.total >= 4)
      .map((x) => ({ ...x, ratio: x.done / x.total }))
      .sort((a, b) => a.ratio - b.ratio || b.total - a.total)
      .slice(0, 4);
  }, [problems, solvedSet]);

  const recommendations = useMemo(() => {
    if (!problems.length) return [];
    const ratios = new Map(topics.map((t) => [t.name.toLowerCase(), t.ratio]));
    return problems
      .filter((p) => !solvedSet.has(p.id) && Array.isArray(p.tags) && p.tags.length)
      .map((p) => ({
        ...p,
        _focus: p.tags.reduce((best, t) => Math.max(best, 1 - (ratios.get(String(t).toLowerCase()) ?? 0.5)), 0),
      }))
      .sort((a, b) => b._focus - a._focus)
      .slice(0, 5);
  }, [problems, solvedSet, topics]);

  const maxActivity = Math.max(1, ...activity.map((d) => d.count));
  const weeklyTotal = activity.reduce((sum, d) => sum + d.count, 0);
  const activeDays = activity.filter((d) => d.count > 0).length;

  return (
    <section className="progress-panel">
      <div className="progress-heading">
        <div>
          <div className="eyebrow">YOUR PERSONAL ANALYTICS</div>
          <h2>Practice progress</h2>
          <p>Small, consistent sessions add up. Your marks stay private in this browser.</p>
        </div>
        <button className="progress-action" onClick={onLoadProblems} disabled={problemsLoading}>
          {problemsLoading ? 'Loading library…' : problems.length ? 'Refresh recommendations' : 'Generate recommendations'}
        </button>
      </div>
      <div className="progress-grid">
        <div className="progress-card activity-card">
          <div className="progress-card-label">LAST 7 DAYS</div>
          <div className="progress-number">
            {weeklyTotal}
            <small> problems solved</small>
          </div>
          <div className="activity-bars">
            {activity.map((d, i) => (
              <div className="activity-day" key={d.label + i}>
                <div className="activity-track">
                  <span style={{ height: (d.count ? Math.max(8, (d.count / maxActivity) * 48) : 4) + 'px' }} />
                </div>
                <small>{d.label}</small>
              </div>
            ))}
          </div>
          <div className="progress-foot">
            {activeDays} active {activeDays === 1 ? 'day' : 'days'} this week · New marks are timestamped
          </div>
        </div>
        <div className="progress-card">
          <div className="progress-card-label">TOPICS TO STRENGTHEN</div>
          {!problems.length ? (
            <div className="progress-placeholder">Load the problem library to see topic coverage.</div>
          ) : topics.length ? (
            topics.slice(0, 3).map((t) => (
              <div className="topic-progress" key={t.name}>
                <div>
                  <b>{t.name}</b>
                  <span>
                    {t.done}/{t.total}
                  </span>
                </div>
                <div className="topic-track">
                  <span style={{ width: Math.round(t.ratio * 100) + '%' }} />
                </div>
              </div>
            ))
          ) : (
            <div className="progress-placeholder">Topic tags are not available for enough problems yet.</div>
          )}
        </div>
        <div className="progress-card">
          <div className="progress-card-label">RECOMMENDED NEXT</div>
          {!problems.length ? (
            <div className="progress-placeholder">Generate recommendations using your least-practised topics.</div>
          ) : recommendations.length ? (
            recommendations.slice(0, 4).map((p) => (
              <a className="recommendation" key={p.id} href={p.url} target="_blank" rel="noreferrer">
                <span>
                  <b>{p.name}</b>
                  <small>
                    {p.platform} · {(p.tags || []).slice(0, 2).join(' · ') || 'Practice'}
                  </small>
                </span>
                <span className="recommendation-arrow">↗</span>
              </a>
            ))
          ) : (
            <div className="progress-placeholder">Great work — no tagged recommendations are available right now.</div>
          )}
        </div>
      </div>
    </section>
  );
}

function RecommendationWorkspace({ problems, solved, onLoad, loading }) {
  const solvedSet = useMemo(() => new Set(solved), [solved]);
  const data = useMemo(() => {
    const topicStats = new Map();
    for (const p of problems) {
      for (const tag of Array.isArray(p.tags) ? p.tags : []) {
        const key = String(tag).toLowerCase();
        const row = topicStats.get(key) || { name: String(tag), total: 0, done: 0 };
        row.total++;
        if (solvedSet.has(p.id)) row.done++;
        topicStats.set(key, row);
      }
    }
    const weak = [...topicStats.values()]
      .filter((t) => t.total >= 3)
      .sort((a, b) => a.done / a.total - b.done / b.total || b.total - a.total)
      .slice(0, 5);
    const weakness = new Map(weak.map((t) => [t.name.toLowerCase(), 1 - t.done / t.total]));
    const picks = problems
      .filter((p) => !solvedSet.has(p.id) && Array.isArray(p.tags) && p.tags.length)
      .map((p) => ({
        ...p,
        score: Math.max(...p.tags.map((t) => weakness.get(String(t).toLowerCase()) ?? 0.15)),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 12);
    return { weak, picks };
  }, [problems, solvedSet]);

  if (!problems.length) {
    return (
      <div className="feature-card">
        <p>The problem catalogue has not been loaded yet.</p>
        <button className="progress-action" onClick={onLoad} disabled={loading}>
          {loading ? 'Loading…' : 'Load recommendations'}
        </button>
      </div>
    );
  }

  return (
    <div className="recommendation-workspace">
      <div className="feature-card">
        <div className="feature-card-title">TOPICS TO PRACTISE MORE</div>
        {data.weak.length ? (
          data.weak.map((t) => (
            <div className="topic-progress" key={t.name}>
              <div>
                <b>{t.name}</b>
                <span>
                  {t.done}/{t.total} solved
                </span>
              </div>
              <div className="topic-track">
                <span style={{ width: Math.round((t.done / t.total) * 100) + '%' }} />
              </div>
            </div>
          ))
        ) : (
          <p>Mark more problems solved to build topic-specific recommendations.</p>
        )}
      </div>
      <div className="feature-card">
        <div className="feature-card-title">SUGGESTED NEXT PROBLEMS</div>
        {data.picks.length ? (
          data.picks.map((p) => (
            <div className="feature-list-row" key={p.id}>
              <span>
                <b>{p.name}</b>
                <small>
                  {p.platform} · {(p.tags || []).slice(0, 3).join(' · ')}
                </small>
              </span>
              <a href={p.url} target="_blank" rel="noreferrer">
                Solve ↗
              </a>
            </div>
          ))
        ) : (
          <p>No tagged unsolved problems are available.</p>
        )}
      </div>
    </div>
  );
}

const TAB_TO_HASH = {
  Overview: '#overview',
  Problems: '#problems',
  'Past contests': '#contests',
  Upcoming: '#upcoming',
  'Completed contests': '#completed',
  Bookmarked: '#bookmarked',
  'Progress & Recommendations': '#analytics',
  About: '#about',
  'Install app': '#install',
  'Sync health': '#sync',
};

const HASH_TO_TAB = Object.fromEntries(Object.entries(TAB_TO_HASH).map(([k, v]) => [v, k]));

const getInitialTab = () => {
  try {
    const fromHash = HASH_TO_TAB[window.location.hash.toLowerCase()];
    if (fromHash) return fromHash;
    const saved = localStorage.getItem('arena-active-tab');
    if (saved && TAB_TO_HASH[saved]) return saved;
  } catch {}
  return 'Overview';
};

export default function App() {
  const [contests, setContests] = useState([]);
  const [problems, setProblems] = useState([]);
  const [sourceErrors, setSourceErrors] = useState([]);
  const [platform, setPlatform] = useState('All platforms');
  const [division, setDivision] = useState('All divisions');
  const [query, setQuery] = useState('');
  const [sortOrder, setSortOrder] = useState('desc');
  const [tab, setTab] = useState(getInitialTab);
  const [solved, setSolved] = useState(() => readStorage('arena-solved', []));
  const [solvedAt, setSolvedAt] = useState(() => readStorage('arena-solved-at', {}));
  const [saved, setSaved] = useState(() => readStorage('arena-saved', []));
  const [completed, setCompleted] = useState(() => readStorage('arena-completed-contests', []));
  const [seenUpcoming, setSeenUpcoming] = useState(() => readStorage('arena-seen-upcoming', []));
  const [lastSync, setLastSync] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [problemsLoaded, setProblemsLoaded] = useState(false);
  const [problemsLoading, setProblemsLoading] = useState(false);
  const [problemError, setProblemError] = useState('');
  const [visibleCount, setVisibleCount] = useState(10);
  const [notice, setNotice] = useState('');
  const [toasts, setToasts] = useState([]);
  const [mobile, setMobile] = useState(false);
  const [cookieAdmin, setCookieAdmin] = useState(false);
  const [user, setUser] = useState(null);
  const isAdmin = cookieAdmin || (user?.email?.toLowerCase() === 'vickyprakash768@gmail.com');
  const [authBusy, setAuthBusy] = useState(false);
  const [cloudSyncing, setCloudSyncing] = useState(false);
  const [adminUsers, setAdminUsers] = useState([]);
  const [adminUsersLoading, setAdminUsersLoading] = useState(false);
  const [adminUsersError, setAdminUsersError] = useState('');
  const [adminUserQuery, setAdminUserQuery] = useState('');
  const adminUsersLoaded = useRef(false);
  const cloudLoadedUid = useRef(null);
  const [loginOpen, setLoginOpen] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);
  const [health, setHealth] = useState(null);
  const [syncTriggering, setSyncTriggering] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [dismissedNotifications, setDismissedNotifications] = useState(() =>
    readStorage('arena-dismissed-notifications', [])
  );
  const [recentAdded, setRecentAdded] = useState(() => readStorage('arena-recent-added-contests', []));
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('arena-theme');
      if (saved === 'light' || saved === 'dark') return saved;
      return 'dark';
    } catch {
      return 'dark';
    }
  });
  const [showOrbitLanding, setShowOrbitLanding] = useState(() => {
    try {
      return sessionStorage.getItem('arena-orbit-seen') !== '1';
    } catch {
      return true;
    }
  });

  const dismissOrbitLanding = useCallback(() => {
    try {
      sessionStorage.setItem('arena-orbit-seen', '1');
    } catch {}
    setShowOrbitLanding(false);
  }, []);
  const [cmdkOpen, setCmdkOpen] = useState(false);
  const [jumpTopic, setJumpTopic] = useState(null);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [installState, setInstallState] = useState('checking');

  const contestRequest = useRef(null);
  const problemRequest = useRef(null);
  const healthRequest = useRef(false);
  const searchInputRef = useRef(null);

  const pushToast = useCallback((message, type = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2800);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const contestId = useCallback((c) => String(c.id || c.url), []);

  const load = async ({ force = false } = {}) => {
    if (contestRequest.current) return contestRequest.current;
    if (force) {
      setRefreshing(true);
      if (contests.length === 0) setLoading(true);
    }
    const request = (async () => {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);
      try {
        const url = '/data/contests.json' + (force ? '?refresh=' + Date.now() : '');
        const c = await fetch(url, { cache: force ? 'reload' : 'default', signal: controller.signal });
        if (!c.ok) throw new Error('Contest feed request failed: ' + c.status);
        const d = await c.json();
        const incoming = d.contests || [];
        setContests(incoming);
        setLastSync(d.lastSynced || null);
        setSourceErrors(d.sourceErrors || []);
        const knownValue = readStorage('arena-known-contests', null);
        const known = Array.isArray(knownValue) ? knownValue : null;
        if (known) {
          const fresh = incoming.filter((x) => !known.includes(String(x.id)));
          if (fresh.length) {
            const additions = fresh.map((x) => ({
              id: contestId(x),
              name: x.name || 'Untitled contest',
              platform: x.platform || 'Platform',
              startTimeSeconds: x.startTimeSeconds || null,
              url: x.url || '',
              detectedAt: Date.now(),
            }));
            setRecentAdded((old) => {
              const next = [...additions, ...old.filter((item) => !additions.some((a) => a.id === item.id))].slice(0, 30);
              writeStorage('arena-recent-added-contests', JSON.stringify(next));
              return next;
            });
          }
        }
        writeStorage('arena-known-contests', JSON.stringify(incoming.map((x) => String(x.id))));
        if (force) pushToast('Contest feed refreshed', 'success');
      } finally {
        clearTimeout(timeout);
      }
    })();
    contestRequest.current = request;
    try {
      await request;
    } catch (e) {
      setNotice(
        e.name === 'AbortError'
          ? 'Contest feed timed out. Check your connection and retry.'
          : 'Refresh failed: ' + (e.message || 'Please check your connection and try again.')
      );
    } finally {
      if (contestRequest.current === request) contestRequest.current = null;
      setLoading(false);
      if (force) setRefreshing(false);
    }
  };

  const loadProblems = async ({ force = false } = {}) => {
    if (problemRequest.current) {
      if (!force) return problemRequest.current;
      await problemRequest.current.catch(() => {});
    }
    if (problemsLoaded && !force) return;
    setProblemsLoading(true);
    setProblemError('');
    const request = (async () => {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 25000);
      try {
        const url = '/data/problems.json' + (force ? '?refresh=' + Date.now() : '');
        const p = await fetch(url, { cache: force ? 'reload' : 'default', signal: controller.signal });
        if (!p.ok) throw new Error('Problem catalogue request failed (' + p.status + ').');
        const pd = await p.json();
        const rows = Array.isArray(pd.problems) ? pd.problems : [];
        if (!rows.length) throw new Error('The problem catalogue returned no records.');
        setProblems(rows);
        setProblemsLoaded(true);
      } finally {
        clearTimeout(timeout);
      }
    })();
    problemRequest.current = request;
    try {
      await request;
    } catch (e) {
      const message =
        e.name === 'AbortError'
          ? 'The problem catalogue took too long to respond.'
          : e.message || 'Please check your connection and retry.';
      setProblemError(message);
      setNotice('Problem library failed to load: ' + message);
    } finally {
      if (problemRequest.current === request) problemRequest.current = null;
      setProblemsLoading(false);
    }
  };

  const refreshCurrentView = () => {
    load({ force: true });
    if (tab === 'Problems') loadProblems({ force: true });
  };

  const changeTab = useCallback((nextTab) => {
    setTab((prev) => {
      if (nextTab !== prev) {
        setQuery('');
        setVisibleCount(10);
        setNotificationsOpen(false);
      }
      return nextTab;
    });
  }, []);

  useEffect(() => {
    writeStorage('arena-active-tab', tab);
    const targetHash = TAB_TO_HASH[tab];
    if (targetHash && window.location.hash.toLowerCase() !== targetHash) {
      window.history.replaceState(null, '', targetHash);
    }
  }, [tab]);

  useEffect(() => {
    const onHashChange = () => {
      const next = HASH_TO_TAB[window.location.hash.toLowerCase()];
      if (next) setTab(next);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const focusGlobalSearch = useCallback(() => {
    setCmdkOpen(true);
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdkOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const unsubscribe = subscribeToAuth(async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        cloudLoadedUid.current = null;
        adminUsersLoaded.current = false;
        setAdminUsers([]);
        return;
      }
      if (cloudLoadedUid.current === nextUser.uid) return;
      setCloudSyncing(true);
      try {
        const remote = await loadUserProgress(nextUser.uid);
        const lastUid = readStorage('arena-last-uid', '');
        const shouldMergeLocal = !lastUid || lastUid === nextUser.uid;
        const localSolved = shouldMergeLocal ? readStorage('arena-solved', []) : [];
        const localSolvedAt = shouldMergeLocal ? readStorage('arena-solved-at', {}) : {};
        const localSaved = shouldMergeLocal ? readStorage('arena-saved', []) : [];
        const localCompleted = shouldMergeLocal ? readStorage('arena-completed-contests', []) : [];

        const mergedSolved = [...new Set([...(remote?.solved || []), ...localSolved])];
        const mergedSaved = [...new Set([...(remote?.saved || []), ...localSaved])];
        const mergedCompleted = [...new Set([...(remote?.completed || []), ...localCompleted])];
        const mergedSolvedAt = { ...(remote?.solvedAt || {}), ...localSolvedAt };

        writeStorage('arena-last-uid', nextUser.uid);
        setSolved(mergedSolved);
        setSolvedAt(mergedSolvedAt);
        setSaved(mergedSaved);
        setCompleted(mergedCompleted);

        cloudLoadedUid.current = nextUser.uid;
        await saveUserProgress(nextUser.uid, {
          solved: mergedSolved,
          solvedAt: mergedSolvedAt,
          saved: mergedSaved,
          completed: mergedCompleted,
          email: nextUser.email,
          displayName: nextUser.displayName,
        });
      } catch (err) {
        setNotice(err?.message || 'Could not sync cloud progress.');
      } finally {
        setCloudSyncing(false);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user || cloudLoadedUid.current !== user.uid) return;
    const timer = setTimeout(() => {
      setCloudSyncing(true);
      saveUserProgress(user.uid, {
        solved,
        solvedAt,
        saved,
        completed,
        email: user.email,
        displayName: user.displayName,
      })
        .catch(() => {})
        .finally(() => setCloudSyncing(false));
    }, 800);
    return () => clearTimeout(timer);
  }, [user, solved, solvedAt, saved, completed]);

  const loadAdminUsers = useCallback(async ({ force = false } = {}) => {
    if (!isAdmin) return;
    if (user?.email?.toLowerCase() !== 'vickyprakash768@gmail.com') {
      setAdminUsersError('Sign in with Google (vickyprakash768@gmail.com) to view signed-in users.');
      return;
    }
    if (!force && adminUsersLoaded.current) return;
    setAdminUsersLoading(true);
    setAdminUsersError('');
    try {
      const list = await listSignedInUsers();
      setAdminUsers(list);
      adminUsersLoaded.current = true;
    } catch (err) {
      setAdminUsersError(err?.message || 'Could not load signed-in users.');
    } finally {
      setAdminUsersLoading(false);
    }
  }, [isAdmin, user]);

  useEffect(() => {
    if (!isAdmin || tab !== 'About') return;
    if (user?.email?.toLowerCase() !== 'vickyprakash768@gmail.com') {
      setAdminUsersError('Sign in with Google (vickyprakash768@gmail.com) to view signed-in users.');
      return;
    }
    setAdminUsersLoading(true);
    setAdminUsersError('');
    const unsub = subscribeToSignedInUsers(
      (list) => {
        setAdminUsers(list);
        adminUsersLoaded.current = true;
        setAdminUsersLoading(false);
      },
      (err) => {
        setAdminUsersError(err?.message || 'Could not load signed-in users.');
        setAdminUsersLoading(false);
      }
    );
    return () => unsub();
  }, [isAdmin, tab, user]);

  const filteredAdminUsers = useMemo(() => {
    const q = adminUserQuery.trim().toLowerCase();
    if (!q) return adminUsers;
    return adminUsers.filter(
      (u) =>
        u.displayName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q)
    );
  }, [adminUsers, adminUserQuery]);

  const handleGoogleSignIn = useCallback(async () => {
    if (!isFirebaseConfigured) {
      setNotice(
        'Google Sign-In needs Firebase config: add VITE_FIREBASE_* keys to .env.local (see .env.example).'
      );
      return;
    }
    setAuthBusy(true);
    try {
      const signedInUser = await signInWithGoogle();
      pushToast(`Signed in as ${signedInUser.displayName || signedInUser.email}`, 'success');
    } catch (err) {
      if (err?.code !== 'auth/popup-closed-by-user') {
        setNotice(err?.message || 'Google sign-in failed.');
      }
    } finally {
      setAuthBusy(false);
    }
  }, [pushToast]);

  const handleGoogleSignOut = useCallback(async () => {
    await signOutGoogle();
    setSolved([]);
    setSolvedAt({});
    setSaved([]);
    setCompleted([]);
    writeStorage('arena-solved', []);
    writeStorage('arena-solved-at', {});
    writeStorage('arena-saved', []);
    writeStorage('arena-completed-contests', []);
    writeStorage('arena-last-uid', '');
    pushToast('Signed out of Google');
  }, [pushToast]);

  useEffect(() => {
    fetch('/api/auth', { credentials: 'same-origin' })
      .then((r) => r.json())
      .then((d) => setCookieAdmin(!!d.authenticated))
      .catch(() => setCookieAdmin(false));
  }, []);

  const checkHealth = async () => {
    if (!isAdmin || healthRequest.current || document.visibilityState === 'hidden') return;
    healthRequest.current = true;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    try {
      const r = await fetch('/api/health', { cache: 'no-store', signal: controller.signal });
      if (!r.ok) throw new Error('Sync status unavailable (' + r.status + ')');
      const d = await r.json();
      const runs = d.runs || [];
      const latest = runs[0];
      if (!latest) throw new Error('No sync runs have been recorded yet');
      setHealth({ ...latest, runs });
      const previous = localStorage.getItem('arena-last-notified-run');
      if (latest.status === 'completed') {
        if (previous && previous !== String(latest.id) && latest.conclusion === 'success') load({ force: true });
        writeStorage('arena-last-notified-run', String(latest.id));
      }
    } catch (e) {
      setHealth({
        error: e.name === 'AbortError' ? 'Sync status check timed out.' : e.message || 'Could not check sync status.',
        runs: [],
      });
    } finally {
      clearTimeout(timeout);
      healthRequest.current = false;
    }
  };

  useEffect(() => {
    if (isAdmin && tab === 'Sync health') checkHealth();
  }, [isAdmin, tab]);

  const signIn = async (e) => {
    e.preventDefault();
    setLoginBusy(true);
    setLoginError('');
    try {
      const r = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Login failed');
      setCookieAdmin(true);
      setLoginOpen(false);
      setLoginPassword('');
      pushToast('Admin mode enabled', 'success');
    } catch (err) {
      setLoginError(err.message);
    } finally {
      setLoginBusy(false);
    }
  };

  const signOut = async () => {
    await fetch('/api/auth', { method: 'DELETE', credentials: 'same-origin' });
    setCookieAdmin(false);
    changeTab('Overview');
    setNotificationsOpen(false);
    setLoginPassword('');
    pushToast('Signed out');
  };

  const runManualSync = async () => {
    if (!isAdmin || syncTriggering) return;
    setSyncTriggering(true);
    pushToast('Requesting manual contest sync…');
    try {
      const r = await fetch('/api/trigger-sync', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || 'Could not start the workflow.');
      pushToast('Manual sync queued on GitHub Actions', 'success');
      setTimeout(() => checkHealth(), 4000);
    } catch (e) {
      setNotice('Manual sync failed: ' + (e.message || 'Please try again.'));
    } finally {
      setSyncTriggering(false);
    }
  };

  useEffect(() => {
    load();
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') load();
    }, 5 * 60 * 1000);
    const prefetch = () => {
      preloadProblemsPage().catch(() => {});
    };
    const idleId =
      typeof window.requestIdleCallback === 'function'
        ? window.requestIdleCallback(prefetch, { timeout: 1200 })
        : window.setTimeout(prefetch, 350);
    return () => {
      clearInterval(timer);
      if (typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(idleId);
      else window.clearTimeout(idleId);
    };
  }, []);

  useEffect(() => {
    if (problemsLoaded) return;
    if (tab === 'Problems' || tab === 'Progress & Recommendations') {
      loadProblems();
      return;
    }
    if (tab === 'Overview') {
      if (typeof window.requestIdleCallback === 'function') {
        const idleId = window.requestIdleCallback(() => loadProblems(), { timeout: 1000 });
        return () => window.cancelIdleCallback?.(idleId);
      }
      const timerId = window.setTimeout(() => loadProblems(), 250);
      return () => window.clearTimeout(timerId);
    }
  }, [tab, problemsLoaded]);

  useEffect(() => {
    writeStorage('arena-theme', theme);
  }, [theme]);

  useEffect(() => {
    if (tab === 'Install app' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  }, [tab]);

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
      setInstallState('available');
    };
    window.addEventListener('beforeinstallprompt', handler);
    const installed = () => {
      setInstallPrompt(null);
      setInstallState('installed');
    };
    window.addEventListener('appinstalled', installed);
    if (window.matchMedia('(display-mode: standalone)').matches) setInstallState('installed');
    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
      window.removeEventListener('appinstalled', installed);
    };
  }, []);

  useEffect(() => {
    setVisibleCount(10);
  }, [platform, division, query, tab, sortOrder]);

  useEffect(() => {
    writeStorage('arena-solved', JSON.stringify(solved));
  }, [solved]);
  useEffect(() => {
    writeStorage('arena-solved-at', JSON.stringify(solvedAt));
  }, [solvedAt]);
  useEffect(() => {
    writeStorage('arena-saved', JSON.stringify(saved));
  }, [saved]);
  useEffect(() => {
    writeStorage('arena-completed-contests', JSON.stringify(completed));
  }, [completed]);

  const solvedSet = useMemo(() => new Set(solved), [solved]);
  const completedSet = useMemo(() => new Set(completed), [completed]);
  const savedSet = useMemo(() => new Set(saved), [saved]);

  const toggleCompleted = useCallback(
    (id) => {
      setCompleted((items) => {
        const exists = items.includes(id);
        pushToast(exists ? 'Contest unmarked' : 'Contest marked completed', exists ? 'info' : 'success');
        return exists ? items.filter((x) => x !== id) : [...items, id];
      });
    },
    [pushToast]
  );

  const toggle = useCallback(
    (id) => {
      setSolved((items) => {
        const alreadySolved = items.includes(id);
        setSolvedAt((current) => {
          const next = { ...current };
          if (alreadySolved) delete next[id];
          else next[id] = Date.now();
          return next;
        });
        pushToast(alreadySolved ? 'Marked incomplete' : 'Problem marked solved', alreadySolved ? 'info' : 'success');
        return alreadySolved ? items.filter((x) => x !== id) : [...items, id];
      });
    },
    [pushToast]
  );

  const toggleSaved = useCallback(
    (id) => {
      setSaved((items) => {
        const alreadySaved = items.includes(id);
        pushToast(alreadySaved ? 'Bookmark removed' : 'Bookmarked', 'info');
        return alreadySaved ? items.filter((x) => x !== id) : [...items, id];
      });
    },
    [pushToast]
  );

  const normalizedQuery = query.trim().toLowerCase().replace(/[-_]+/g, ' ').replace(/\s+/g, ' ');
  const deferredContestQuery = useDeferredValue(normalizedQuery);

  const filtered = useMemo(
    () =>
      contests
        .filter(
          (c) =>
            (platform === 'All platforms' || c.platform === platform) &&
            (division === 'All divisions' ||
              getContestDivision(c).toLowerCase() ===
                (division === 'Div. 1 + Div. 2' ? 'div. 1 + div. 2' : division).toLowerCase()) &&
            ((c.name || '').toLowerCase().includes(deferredContestQuery) ||
              (c.platform || '').toLowerCase().includes(deferredContestQuery))
        )
        .sort((a, b) =>
          sortOrder === 'desc'
            ? (b.startTimeSeconds || 0) - (a.startTimeSeconds || 0)
            : (a.startTimeSeconds || 0) - (b.startTimeSeconds || 0)
        ),
    [contests, platform, division, deferredContestQuery, sortOrder]
  );

  const past = useMemo(() => filtered.filter((c) => c.phase !== 'BEFORE'), [filtered]);
  const upcoming = useMemo(() => filtered.filter((c) => c.phase === 'BEFORE'), [filtered]);

  const platformCounts = useMemo(
    () =>
      contests.reduce(
        (counts, c) => {
          counts[c.platform] = (counts[c.platform] || 0) + 1;
          return counts;
        },
        { Codeforces: 0, CodeChef: 0, LeetCode: 0 }
      ),
    [contests]
  );

  const platformCount = (p) => (p === 'All platforms' ? contests.length : platformCounts[p] || 0);

  const problemIndexes = useMemo(() => {
    const byContest = new Map();
    const topicSet = new Set();
    for (const p of problems) {
      const tags = Array.isArray(p.tags) ? p.tags : [];
      for (const tag of tags) topicSet.add(String(tag).toLowerCase());
      const key = String(p.contestId);
      if (!byContest.has(key)) byContest.set(key, []);
      byContest.get(key).push(p);
    }
    return { byContest, topics: [...topicSet] };
  }, [problems]);

  const coreTopics = [
    'Arrays',
    'Strings',
    'Hashing',
    'Two Pointers',
    'Sliding Window',
    'Prefix Sum',
    'Binary Search',
    'Sorting',
    'Greedy',
    'Dynamic Programming',
    'Recursion',
    'Backtracking',
    'Bit Manipulation',
    'Stacks',
    'Queues',
    'Linked Lists',
    'Binary Trees',
    'Binary Search Trees',
    'Heaps / Priority Queue',
    'Tries',
    'Graphs',
    'Segment Tree',
  ];

  const topicPool = useMemo(() => {
    const candidates = [
      ...coreTopics,
      ...problemIndexes.topics.map((t) =>
        t
          .replace(/[-_]/g, ' ')
          .split(' ')
          .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ''))
          .join(' ')
      ),
    ];
    return [...new Map(candidates.map((label) => [label.toLowerCase(), label])).values()];
  }, [problemIndexes]);

  const topicSuggestions = useMemo(() => {
    if (tab !== 'Problems' || !normalizedQuery) return [];
    return topicPool
      .filter((label) => label.toLowerCase().includes(normalizedQuery))
      .sort((x, y) => {
        const ax = x.toLowerCase();
        const by = y.toLowerCase();
        return (ax.startsWith(normalizedQuery) ? 0 : 1) - (by.startsWith(normalizedQuery) ? 0 : 1) || ax.localeCompare(by);
      });
  }, [tab, normalizedQuery, topicPool]);

  const contestProblems = useCallback((c) => problemIndexes.byContest.get(String(c.id)) || [], [problemIndexes]);
  const seenUpcomingSet = useMemo(() => new Set(seenUpcoming), [seenUpcoming]);
  const upcomingTotal = useMemo(
    () => contests.reduce((n, c) => n + (c.phase === 'BEFORE' && !seenUpcomingSet.has(contestId(c)) ? 1 : 0), 0),
    [contests, seenUpcomingSet, contestId]
  );

  useEffect(() => {
    if (tab !== 'Upcoming' || !contests.length) return;
    const currentUpcomingIds = contests.filter((c) => c.phase === 'BEFORE').map((c) => contestId(c));
    if (!currentUpcomingIds.length) return;
    const hasUnseen = currentUpcomingIds.some((id) => !seenUpcomingSet.has(id));
    if (!hasUnseen) return;
    const merged = [...new Set([...seenUpcoming, ...currentUpcomingIds])];
    setSeenUpcoming(merged);
    writeStorage('arena-seen-upcoming', JSON.stringify(merged));
  }, [tab, contests, seenUpcoming, seenUpcomingSet, contestId]);

  const dismissNotification = (id) =>
    setDismissedNotifications((items) => {
      const next = items.includes(String(id)) ? items : [...items, String(id)];
      writeStorage('arena-dismissed-notifications', JSON.stringify(next));
      return next;
    });

  const clearNotifications = () => {
    const ids = [...(health?.runs || []).map((run) => String(run.id)), ...recentAdded.map((item) => 'contest-' + item.id)];
    if (health?.error) ids.push('health-error');
    setDismissedNotifications((items) => {
      const next = [...new Set([...items, ...ids])];
      writeStorage('arena-dismissed-notifications', JSON.stringify(next));
      return next;
    });
  };

  const requestNotifications = async () => {
    if (!('Notification' in window)) {
      setNotice('This browser does not support desktop notifications.');
      return;
    }
    try {
      const permission = await Notification.requestPermission();
      setNotice(
        permission === 'granted'
          ? 'Browser notifications are allowed.'
          : permission === 'denied'
          ? 'Notifications are blocked in browser settings.'
          : 'Notification permission was not granted.'
      );
    } catch {
      setNotice('Could not request notification permission in this browser.');
    }
  };

  const nav = [
    'Overview',
    'Past contests',
    'Problems',
    'Upcoming',
    'Completed contests',
    'Bookmarked',
    'Progress & Recommendations',
    'About',
    'Install app',
    'Sync health',
  ];

  const shown = useMemo(
    () =>
      tab === 'Upcoming'
        ? upcoming
        : tab === 'Completed contests'
        ? filtered.filter((c) => completedSet.has(contestId(c)))
        : tab === 'Bookmarked'
        ? filtered.filter((c) => savedSet.has(contestId(c)))
        : past,
    [tab, upcoming, filtered, completedSet, savedSet, past, contestId]
  );

  const isContestTab = ['Past contests', 'Upcoming', 'Completed contests', 'Bookmarked'].includes(tab);

  return (
    <div className={`app${theme === 'dark' ? ' theme-dark' : ' theme-light'}`}>
      {mobile && (
        <Sidebar
          nav={nav}
          tab={tab}
          onSelectTab={changeTab}
          platform={platform}
          platforms={PLATFORMS.slice(1)}
          platformCount={platformCount}
          onSelectPlatform={(p) => {
            setPlatform(p);
            setDivision('All divisions');
            setQuery('');
            setTab('Past contests');
            setVisibleCount(10);
          }}
          upcomingCount={upcomingTotal}
          completedCount={completed.length}
          mobileOpen={mobile}
          onCloseMobile={() => setMobile(false)}
          collapsed={false}
        />
      )}

      <main className="main" style={{ marginLeft: 0 }}>
        <div className="app-bg-blur" aria-hidden="true" />
        <Topbar
          tab={tab}
          onSelectTab={changeTab}
          upcomingCount={upcomingTotal}
          mobileOpen={mobile}
          onToggleSidebar={() => setMobile((v) => !v)}
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          user={user}
          authBusy={authBusy}
          onGoogleSignIn={handleGoogleSignIn}
          onGoogleSignOut={handleGoogleSignOut}
          cloudSyncing={cloudSyncing}
          isAdmin={isAdmin}
          notificationsOpen={notificationsOpen}
          onToggleNotifications={() => {
            setNotificationsOpen((v) => !v);
            checkHealth();
          }}
          hasNotificationAlert={!!(health?.error || (health?.status && health.status !== 'completed'))}
          refreshing={refreshing}
          onRefresh={refreshCurrentView}
          syncTriggering={syncTriggering}
          onRunSync={runManualSync}
          onOpenLogin={() => setLoginOpen(true)}
          onSignOut={signOut}
          onFocusSearch={focusGlobalSearch}
          onOpenOrbit={() => setShowOrbitLanding(true)}
          lastSync={lastSync}
        />

        <section className="content">
          {notice && (
            <div className="notice">
              <span>{notice}</span>
              <button onClick={() => setNotice('')}>Dismiss</button>
            </div>
          )}

          {sourceErrors.length > 0 && (
            <div className="notice">
              Some platform feeds are temporarily unavailable: {sourceErrors.join(' · ')}.
            </div>
          )}

          {loginOpen && (
            <div className="login-backdrop" onClick={() => setLoginOpen(false)}>
              <form className="login-panel" onSubmit={signIn} onClick={(e) => e.stopPropagation()}>
                <button type="button" className="login-close" onClick={() => setLoginOpen(false)}>
                  ×
                </button>
                <div className="eyebrow">PRIVATE ADMIN ACCESS</div>
                <h2>Welcome back</h2>
                <p>Sign in to manage contest sync and admin features.</p>
                <label>
                  Email
                  <input type="email" autoComplete="username" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} required />
                </label>
                <label>
                  Password
                  <input type="password" autoComplete="current-password" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} required />
                </label>
                {loginError && <div className="login-error">{loginError}</div>}
                <button className="login-submit" disabled={loginBusy}>
                  {loginBusy ? 'Signing in…' : 'Sign in'}
                </button>
              </form>
            </div>
          )}

          {tab === 'Overview' && (
            <Suspense fallback={<div className="empty"><RefreshCw className="spin" /><b>Loading overview…</b></div>}>
              <OverviewDashboard
                user={user}
                contests={contests}
                upcoming={upcoming}
                completed={completed}
                solved={solved}
                solvedAt={solvedAt}
                saved={saved}
                problems={problems}
                solvedSet={solvedSet}
                problemsCount={problems.length}
                platformCounts={platformCounts}
                lastSync={lastSync}
                onNavigate={changeTab}
                onSelectPlatform={(p) => {
                  setPlatform(p);
                  setTab('Past contests');
                }}
              />
            </Suspense>
          )}

          {tab === 'Problems' && (
            <Suspense fallback={<div className="empty"><RefreshCw className="spin" /><b>Loading Problems workspace…</b></div>}>
              <ProblemsPage
                problems={problems}
                problemsLoading={problemsLoading}
                problemError={problemError}
                problemsLoaded={problemsLoaded}
                onRetryLoad={() => loadProblems({ force: true })}
                solvedSet={solvedSet}
                savedSet={savedSet}
                onToggleSolved={toggle}
                onToggleSaved={toggleSaved}
                isAdmin={isAdmin}
                platform={platform}
                onPlatformChange={setPlatform}
                query={query}
                onQueryChange={setQuery}
                topicSuggestions={topicSuggestions}
                jumpTopic={jumpTopic}
                onClearJumpTopic={() => setJumpTopic(null)}
              />
            </Suspense>
          )}

          {isContestTab && (
            <div className="page-section">
              <div className="page-head">
                <div>
                  <h1>{tab}</h1>
                  <p>
                    {tab === 'Upcoming'
                      ? 'Scheduled programming contests across Codeforces, CodeChef, and LeetCode.'
                      : tab === 'Completed contests'
                      ? 'Contests you have marked as completed.'
                      : tab === 'Bookmarked'
                      ? 'Saved contests for quick follow-up.'
                      : 'Explore historical rounds and track your contest practice.'}
                  </p>
                </div>
                <div className="sync-badge">
                  <span className="pulse" />
                  <span>Daily sync enabled</span>
                </div>
              </div>

              <Suspense fallback={<div className="empty"><RefreshCw className="spin" /><b>Loading contests…</b></div>}>
                <ContestWorkspace
                  tab={tab}
                  onSelectTab={changeTab}
                  upcomingCount={upcomingTotal}
                  completedCount={completed.length}
                  bookmarkedCount={saved.length}
                  shown={shown}
                  visibleCount={visibleCount}
                  onLoadMore={() => setVisibleCount((n) => n + 10)}
                  loading={loading}
                  platform={platform}
                  platforms={PLATFORMS}
                  onPlatformChange={setPlatform}
                  division={division}
                  divisions={DIVS}
                  onDivisionChange={setDivision}
                  sortOrder={sortOrder}
                  onSortOrderChange={setSortOrder}
                  query={query}
                  onQueryChange={setQuery}
                  searchInputRef={searchInputRef}
                  completedSet={completedSet}
                  savedSet={savedSet}
                  onToggleCompleted={toggleCompleted}
                  onToggleSaved={toggleSaved}
                  contestId={contestId}
                  contestProblems={contestProblems}
                  isAdmin={isAdmin}
                  onRetry={() => load({ force: true })}
                />
              </Suspense>
            </div>
          )}

          {tab === 'About' && (
            <div className="feature-page">
              <div className="feature-page-head">
                <div>
                  <div className="eyebrow">BEHIND THE BUILD</div>
                  <h1>Prakash Chakali</h1>
                  <p>Builder from Hyderabad · Making daily DSA &amp; contest prep less chaotic.</p>
                </div>
              </div>
              <div className="about-grid">
                <div className="feature-card about-card">
                  <div className="about-profile-row">
                    <img
                      src="https://avatars.githubusercontent.com/u/154861416?v=4"
                      alt="Prakash Chakali"
                      className="about-photo"
                    />
                    <div>
                      <b className="about-name">Prakash Chakali</b>
                      <small className="about-role">
                        Full-Stack Java &amp; React Developer · Hyderabad
                      </small>
                    </div>
                    {isAdmin && <span className="admin-pill-badge">ADMIN</span>}
                  </div>
                  <p>
                    Hey, I&apos;m Prakash — a developer from Hyderabad who loves building clean,
                    fast software, solving DSA problems, and competing in coding contests. I enjoy
                    turning everyday ideas into practical products and sharpening my problem-solving
                    skills one day at a time.
                  </p>
                  <div className="feature-actions" style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <a
                      href="https://prakash-chakali-portfolio.vercel.app"
                      target="_blank"
                      rel="noreferrer"
                      className="btn-primary"
                      style={{ textDecoration: 'none' }}
                    >
                      View Portfolio ↗
                    </a>
                    <a
                      href="https://github.com/Chakaliprakash"
                      target="_blank"
                      rel="noreferrer"
                      className="btn-secondary"
                      style={{ textDecoration: 'none' }}
                    >
                      GitHub Profile ↗
                    </a>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => changeTab('Problems')}
                    >
                      Open DSA Sheet
                    </button>
                  </div>
                </div>
                <div className="feature-card about-card">
                  <div className="feature-card-title">WORKSPACE &amp; PROJECTS</div>
                  <div className="about-meta-list">
                    <div>
                      <span>Signed in account</span>
                      <b>{user?.email || 'Guest (local browser mode)'}</b>
                    </div>
                    <div>
                      <span>Admin access</span>
                      <b>{isAdmin ? 'Enabled (vickyprakash768@gmail.com)' : 'Standard user'}</b>
                    </div>
                    <div>
                      <span>Cloud sync</span>
                      <b>{user ? 'Firestore active' : 'Sign in with Google to sync'}</b>
                    </div>
                    <div>
                      <span>Portfolio</span>
                      <a href="https://prakash-chakali-portfolio.vercel.app" target="_blank" rel="noreferrer" className="open-link">
                        prakash-chakali-portfolio.vercel.app ↗
                      </a>
                    </div>
                    <div>
                      <span>Featured builds</span>
                      <span style={{ display: 'inline-flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                        <a href="https://sentinelx-sepia.vercel.app" target="_blank" rel="noreferrer" className="open-link">SentinelX</a>
                        <a href="https://citewise-theta.vercel.app" target="_blank" rel="noreferrer" className="open-link">CiteWise</a>
                        <a href="https://mysterystay-six.vercel.app" target="_blank" rel="noreferrer" className="open-link">MysteryStay</a>
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {isAdmin && (
                <div className="feature-card admin-users-card">
                  <div className="admin-users-head">
                    <div>
                      <div className="feature-card-title">ADMIN · SIGNED-IN USERS</div>
                      <p className="admin-users-sub">
                        {adminUsers.length} {adminUsers.length === 1 ? 'account' : 'accounts'} synced via Google Sign-In
                      </p>
                    </div>
                    <div className="admin-users-controls">
                      <input
                        type="search"
                        className="admin-users-search"
                        placeholder="Filter by name or email..."
                        value={adminUserQuery}
                        onChange={(e) => setAdminUserQuery(e.target.value)}
                      />
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => loadAdminUsers({ force: true })}
                        disabled={adminUsersLoading}
                      >
                        <RefreshCw size={13} className={adminUsersLoading ? 'spin' : ''} />
                        <span>{adminUsersLoading ? 'Loading…' : 'Refresh'}</span>
                      </button>
                    </div>
                  </div>

                  {adminUsersError ? (
                    <div className="admin-users-empty">{adminUsersError}</div>
                  ) : adminUsersLoading && !adminUsers.length ? (
                    <div className="admin-users-empty">Loading signed-in users…</div>
                  ) : filteredAdminUsers.length === 0 ? (
                    <div className="admin-users-empty">
                      {adminUserQuery ? 'No matching users found.' : 'No signed-in users recorded yet.'}
                    </div>
                  ) : (
                    <div className="admin-users-table-wrap">
                      <table className="admin-users-table">
                        <thead>
                          <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Today</th>
                            <th>Solved</th>
                            <th>Contests</th>
                            <th>Last Active</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredAdminUsers.map((u) => (
                            <tr key={u.uid}>
                              <td>
                                <b>{u.displayName || 'Unnamed user'}</b>
                              </td>
                              <td>{u.email || 'No email'}</td>
                              <td>{u.todaySolvedCount ?? 0}</td>
                              <td>{u.solvedCount}</td>
                              <td>{u.completedContestsCount}</td>
                              <td>
                                {u.updatedAt
                                  ? new Date(u.updatedAt).toLocaleString(undefined, {
                                      month: 'short',
                                      day: 'numeric',
                                      hour: '2-digit',
                                      minute: '2-digit',
                                    })
                                  : '—'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {['Progress & Recommendations', 'Install app', 'Sync health'].includes(tab) && (
            <div className="feature-page">
              <div className="feature-page-head">
                <div>
                  <div className="eyebrow">WORKSPACE / TOOLS</div>
                  <h1>{tab}</h1>
                  <p>
                    {tab === 'Progress & Recommendations'
                      ? 'Track your practice, understand weaker topics and find your next problem.'
                      : tab === 'Install app'
                      ? 'Install Contest Arena as a desktop or mobile app.'
                      : 'Check dataset freshness and platform sync status.'}
                  </p>
                </div>
              </div>

              {tab === 'Progress & Recommendations' && (
                <>
                  {problemsLoading && !problemsLoaded ? (
                    <div className="feature-card">
                      <RefreshCw className="spin" /> Loading problem catalogue…
                    </div>
                  ) : problemError && !problemsLoaded ? (
                    <div className="feature-card">
                      {problemError}{' '}
                      <button className="refresh" onClick={() => loadProblems({ force: true })}>
                        Retry
                      </button>
                    </div>
                  ) : (
                    <>
                      <ProgressPanel
                        solved={solved}
                        solvedAt={solvedAt}
                        problems={problems}
                        onLoadProblems={() => loadProblems({ force: true })}
                        problemsLoading={problemsLoading}
                      />
                      <RecommendationWorkspace
                        problems={problems}
                        solved={solved}
                        onLoad={() => loadProblems({ force: true })}
                        loading={problemsLoading}
                      />
                    </>
                  )}
                </>
              )}

              {tab === 'Install app' && (
                <div className="feature-card">
                  <div className="feature-card-title">INSTALLABLE WEB APP</div>
                  <b>
                    {installState === 'installed'
                      ? 'Already installed'
                      : installState === 'available'
                      ? 'Ready to install'
                      : 'Install availability'}
                  </b>
                  <p>Install the lightweight dashboard for app-like access.</p>
                  <div className="feature-actions">
                    {installPrompt ? (
                      <button
                        className="progress-action"
                        onClick={async () => {
                          installPrompt.prompt();
                          const choice = await installPrompt.userChoice;
                          setInstallPrompt(null);
                          setInstallState(choice.outcome === 'accepted' ? 'installed' : 'dismissed');
                        }}
                      >
                        Install Contest Arena
                      </button>
                    ) : (
                      <span className="feature-muted">
                        Use Chrome menu → Save and share → Install page as app.
                      </span>
                    )}
                  </div>
                </div>
              )}

              {tab === 'Sync health' && (
                <div className="feature-card">
                  <div className="sync-monitor-main">
                    <span className="feature-card-title">DATASET HEALTH</span>
                    <b
                      className={
                        sourceErrors.length
                          ? 'sync-degraded'
                          : lastSync && Date.now() - new Date(lastSync).getTime() < 36 * 60 * 60 * 1000
                          ? 'sync-healthy'
                          : 'sync-stale'
                      }
                    >
                      {sourceErrors.length
                        ? 'Needs attention'
                        : lastSync && Date.now() - new Date(lastSync).getTime() < 36 * 60 * 60 * 1000
                        ? 'Healthy'
                        : lastSync
                        ? 'Stale'
                        : 'Waiting for first sync'}
                    </b>
                    <small>{lastSync ? 'Last dataset update · ' + new Date(lastSync).toLocaleString() : 'No timestamp yet'}</small>
                  </div>
                  <div className="sync-platform-counts">
                    {['Codeforces', 'CodeChef', 'LeetCode'].map((name) => (
                      <span key={name}>
                        <b>{platformCounts[name] || 0}</b>
                        <small>{name}</small>
                      </span>
                    ))}
                  </div>
                  <div className="feature-actions">
                    <button className="progress-action" disabled={refreshing} onClick={() => load({ force: true })}>
                      Refresh contest data
                    </button>
                    <button className="progress-action" onClick={checkHealth}>
                      Check GitHub workflow
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          <footer className="app-footer">
            <span>DSA Contest Arena · Built for focused practice</span>
            <span>Designed &amp; developed by Prakash Chakali</span>
          </footer>
        </section>
      </main>

      <CommandPalette
        open={cmdkOpen}
        onClose={() => setCmdkOpen(false)}
        onNavigate={changeTab}
        onSelectTopic={(cat) => {
          changeTab('Problems');
          setJumpTopic(cat);
        }}
        contests={contests}
      />

      {isAdmin && notificationsOpen && (
        <div className="notification-panel" role="dialog" aria-label="Notifications and system health">
          <div className="notification-panel-head">
            <b>Notifications &amp; system health</b>
            <button type="button" onClick={() => setNotificationsOpen(false)} aria-label="Close notifications">
              ×
            </button>
          </div>
          <p className="notification-hint">Daily contest sync, GitHub Actions runs, and new contest alerts</p>
          <div className="notification-list">
            {recentAdded
              .filter((item) => !dismissedNotifications.includes('contest-' + item.id))
              .slice(0, 6)
              .map((item) => (
                <div className="notification-item new-contest" key={'contest-' + item.id}>
                  <div className="notification-item-title">
                    <b>
                      {item.platform} · {item.name}
                    </b>
                    <button
                      type="button"
                      className="notification-delete"
                      aria-label="Dismiss contest notification"
                      onClick={() => dismissNotification('contest-' + item.id)}
                    >
                      ×
                    </button>
                  </div>
                  <span>Detected {new Date(item.detectedAt).toLocaleString()}</span>
                </div>
              ))}
            {health?.runs
              ?.filter((run) => !dismissedNotifications.includes(String(run.id)))
              .slice(0, 4)
              .map((run) => (
                <div className="notification-item" key={run.id}>
                  <div className="notification-item-title">
                    <b>
                      {run.event === 'workflow_dispatch' ? 'Manual sync ' : 'Scheduled sync '}
                      {run.conclusion || run.status}
                    </b>
                    <button type="button" className="notification-delete" onClick={() => dismissNotification(run.id)}>
                      ×
                    </button>
                  </div>
                  <span>{new Date(run.created_at).toLocaleString()}</span>
                  <a href={run.html_url} target="_blank" rel="noreferrer">
                    View run details ↗
                  </a>
                </div>
              ))}
          </div>
          <div className="notification-panel-actions">
            <button type="button" className="notification-enable" onClick={requestNotifications}>
              {'Notification' in window && Notification.permission === 'granted' ? 'Alerts enabled' : 'Allow alerts'}
            </button>
            <button type="button" className="notification-refresh" onClick={checkHealth}>
              Check now
            </button>
            <button type="button" className="notification-clear-all" onClick={clearNotifications}>
              Clear all
            </button>
          </div>
        </div>
      )}

      {showOrbitLanding && (
        <LogoOrbitLanding
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          onEnter={dismissOrbitLanding}
          onNavigateTab={(targetTab) => {
            dismissOrbitLanding();
            changeTab(targetTab);
          }}
          onSelectPlatform={(p) => {
            dismissOrbitLanding();
            setPlatform(p);
            changeTab('Past contests');
          }}
          onSelectTopic={(topicName) => {
            dismissOrbitLanding();
            changeTab('Problems');
            setJumpTopic(topicName);
          }}
          problemsCount={problems.length}
          contestsCount={contests.length}
        />
      )}

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      <button
        type="button"
        className="sarab-scroll-top"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Scroll to top"
        title="Back to top"
      >
        <ChevronUp size={18} />
      </button>
    </div>
  );
}
