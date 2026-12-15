export const ORDERED_CATEGORIES = [
  'Arrays & Prefix Sum',
  'Sorting',
  'Hashing',
  'Binary Search',
  'Strings',
  'Matrix',
  'Two Pointers & Sliding Window',
  'Recursion',
  'Backtracking',
  'Linked List',
  'Bit Manipulation',
  'Stack & Queues',
  'Greedy Algorithms',
  'Heaps & Priority Queue',
  'Trees & Binary Trees',
  'Binary Search Trees',
  'Tries',
  'Graphs',
  'Dynamic Programming',
  'Segment Tree & BIT',
  'Math & Number Theory',
  'Simulation & Design',
  'Other DSA Topics',
  'General / Uncategorized',
];

const CATEGORY_RULES = [
  { name: 'Dynamic Programming', match: ['dynamic programming', 'dp', 'memoization'] },
  { name: 'Tries', match: ['trie'] },
  { name: 'Segment Tree & BIT', match: ['segment tree', 'binary indexed tree', 'fenwick tree'] },
  { name: 'Binary Search Trees', match: ['binary search tree'] },
  { name: 'Trees & Binary Trees', match: ['binary tree', 'tree', 'trees'] },
  {
    name: 'Graphs',
    match: [
      'graph theory',
      'graphs',
      'shortest path',
      'topological sort',
      'minimum spanning tree',
      'union-find',
      'dsu',
      'disjoint set',
      'breadth-first search',
      'depth-first search',
      'dfs and similar',
      'bfs',
      'dfs',
    ],
  },
  { name: 'Heaps & Priority Queue', match: ['heap (priority queue)', 'heap'] },
  { name: 'Backtracking', match: ['backtracking'] },
  { name: 'Recursion', match: ['recursion'] },
  { name: 'Bit Manipulation', match: ['bit manipulation', 'bitmask', 'bitmasks'] },
  { name: 'Linked List', match: ['linked list'] },
  { name: 'Stack & Queues', match: ['stack', 'monotonic stack', 'queue', 'monotonic queue', 'deque'] },
  { name: 'Two Pointers & Sliding Window', match: ['sliding window', 'two pointers'] },
  { name: 'Binary Search', match: ['binary search', 'ternary search'] },
  { name: 'Greedy Algorithms', match: ['greedy'] },
  { name: 'Hashing', match: ['hash table', 'hashing', 'hash function', 'rolling hash'] },
  {
    name: 'Sorting',
    match: ['sorting', 'sortings', 'merge sort', 'quickselect', 'counting sort', 'radix sort', 'bucket sort'],
  },
  { name: 'Strings', match: ['string', 'strings', 'string matching'] },
  { name: 'Matrix', match: ['matrix'] },
  { name: 'Arrays & Prefix Sum', match: ['array', 'arrays', 'prefix sum'] },
  { name: 'Math & Number Theory', match: ['math', 'number theory', 'combinatorics', 'geometry', 'probabilities'] },
  {
    name: 'Simulation & Design',
    match: [
      'simulation',
      'design',
      'implementation',
      'constructive algorithms',
      'brute force',
      'data structures',
      'ordered set',
      'divide and conquer',
      'counting',
      'enumeration',
      'database',
    ],
  },
];

export function getProblemCategory(problem) {
  const tags = Array.isArray(problem?.tags) ? problem.tags : [];
  if (!tags.length) return 'General / Uncategorized';
  const normalized = tags.map((t) => String(t).toLowerCase().trim()).filter(Boolean);
  if (!normalized.length) return 'General / Uncategorized';

  for (const rule of CATEGORY_RULES) {
    if (normalized.some((t) => rule.match.includes(t))) {
      return rule.name;
    }
  }
  return 'Other DSA Topics';
}

export function getDifficultyBucket(problem) {
  const diff = String(problem?.difficulty || '').trim().toLowerCase();
  if (diff === 'easy' || diff === 'medium' || diff === 'hard') return diff;
  const rating = Number(problem?.rating);
  if (Number.isFinite(rating) && rating > 0) {
    if (rating < 1200) return 'easy';
    if (rating < 1800) return 'medium';
    return 'hard';
  }
  return 'unrated';
}

export function formatDifficultyLabel(problem) {
  if (problem?.difficulty) return problem.difficulty;
  if (problem?.rating) return String(problem.rating);
  return '—';
}
