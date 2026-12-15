import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  CalendarDays,
  Code2,
  FolderKanban,
  LayoutDashboard,
  Layers,
  Search,
  Trophy,
} from 'lucide-react';
import { ORDERED_CATEGORIES } from '../utils/problemCategories';
import PlatformIcon from './PlatformIcon';

const PAGES = [
  { id: 'Overview', label: 'Overview Dashboard', hint: 'KPIs, next contest & activity', icon: LayoutDashboard },
  { id: 'Problems', label: 'Problems Sheet', hint: 'Striver-style DSA categories', icon: Code2 },
  { id: 'Past contests', label: 'Past Contests', hint: 'Browse contest archive', icon: Layers },
  { id: 'Upcoming', label: 'Upcoming Contests', hint: 'Scheduled rounds & countdowns', icon: CalendarDays },
];

export default function CommandPalette({
  open,
  onClose,
  onNavigate,
  onSelectTopic,
  contests,
}) {
  const [input, setInput] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) {
      setInput('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const items = useMemo(() => {
    const q = input.trim().toLowerCase();
    const results = [];

    for (const p of PAGES) {
      if (!q || p.label.toLowerCase().includes(q) || p.hint.toLowerCase().includes(q)) {
        results.push({ type: 'page', id: p.id, label: p.label, hint: p.hint, icon: p.icon });
      }
    }

    const topicMatches = ORDERED_CATEGORIES.filter(
      (cat) => !q || cat.toLowerCase().includes(q)
    ).slice(0, q ? 6 : 4);

    for (const cat of topicMatches) {
      results.push({
        type: 'topic',
        id: cat,
        label: cat,
        hint: 'Jump to DSA topic',
        icon: FolderKanban,
      });
    }

    if (q.length >= 2) {
      const contestMatches = contests
        .filter((c) => (c.name || '').toLowerCase().includes(q) || (c.platform || '').toLowerCase().includes(q))
        .slice(0, 5);
      for (const c of contestMatches) {
        results.push({
          type: 'contest',
          id: String(c.id || c.url),
          label: c.name,
          hint: c.platform,
          platform: c.platform,
          url: c.url,
          icon: Trophy,
        });
      }
    }

    return results;
  }, [input, contests]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [items.length]);

  const handleSelect = (item) => {
    if (!item) return;
    if (item.type === 'page') {
      onNavigate(item.id);
    } else if (item.type === 'topic') {
      onSelectTopic(item.id);
    } else if (item.type === 'contest' && item.url) {
      window.open(item.url, '_blank', 'noreferrer');
    }
    onClose();
  };

  if (!open) return null;

  return (
    <div className="cmdk-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Command palette">
      <div className="cmdk-modal" onClick={(e) => e.stopPropagation()}>
        <div className="cmdk-input-row">
          <Search size={16} />
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.preventDefault();
                onClose();
              } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelectedIndex((i) => (items.length ? (i + 1) % items.length : 0));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelectedIndex((i) => (items.length ? (i - 1 + items.length) % items.length : 0));
              } else if (e.key === 'Enter' && items[selectedIndex]) {
                e.preventDefault();
                handleSelect(items[selectedIndex]);
              }
            }}
            placeholder="Jump to page, DSA category, or contest..."
            aria-label="Command search"
          />
          <kbd>ESC</kbd>
        </div>

        <div className="cmdk-list">
          {items.length === 0 ? (
            <div className="cmdk-empty">No matching pages, topics, or contests.</div>
          ) : (
            items.map((item, idx) => {
              const Icon = item.icon;
              return (
                <button
                  key={`${item.type}-${item.id}`}
                  type="button"
                  className={`cmdk-item${idx === selectedIndex ? ' selected' : ''}`}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={() => handleSelect(item)}
                >
                  <span className="cmdk-item-left">
                    {item.platform ? <PlatformIcon platform={item.platform} size={15} /> : <Icon size={15} />}
                    <span className="cmdk-item-label">{item.label}</span>
                  </span>
                  <span className="cmdk-item-right">
                    <small>{item.hint}</small>
                    <ArrowRight size={13} />
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
