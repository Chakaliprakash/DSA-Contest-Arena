import React, { useMemo } from 'react';
import { getDifficultyBucket } from '../utils/problemCategories';

const RADIUS = 46;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const GAP = 12;
const SEG_LEN = (CIRCUMFERENCE - 3 * GAP) / 3;

export default function DsaProgressWheel({ problems = [], solvedSet, compact = false }) {
  const stats = useMemo(() => {
    let easyTotal = 0;
    let easyDone = 0;
    let medTotal = 0;
    let medDone = 0;
    let hardTotal = 0;
    let hardDone = 0;
    let totalAll = problems.length;
    let totalDone = 0;

    for (const p of problems) {
      const isDone = solvedSet ? solvedSet.has(p.id) : false;
      if (isDone) totalDone++;
      const bucket = p._diffBucket || getDifficultyBucket(p);
      if (bucket === 'easy') {
        easyTotal++;
        if (isDone) easyDone++;
      } else if (bucket === 'medium') {
        medTotal++;
        if (isDone) medDone++;
      } else if (bucket === 'hard') {
        hardTotal++;
        if (isDone) hardDone++;
      }
    }

    return {
      totalAll,
      totalDone,
      tiers: [
        {
          key: 'easy',
          label: 'Easy',
          done: easyDone,
          total: easyTotal,
          color: '#22C55E',
          trackColor: 'rgba(34, 197, 94, 0.18)',
          angle: -120,
        },
        {
          key: 'medium',
          label: 'Medium',
          done: medDone,
          total: medTotal,
          color: '#F59E0B',
          trackColor: 'rgba(245, 158, 11, 0.18)',
          angle: 0,
        },
        {
          key: 'hard',
          label: 'Hard',
          done: hardDone,
          total: hardTotal,
          color: '#EF4444',
          trackColor: 'rgba(239, 68, 68, 0.18)',
          angle: 120,
        },
      ],
    };
  }, [problems, solvedSet]);

  return (
    <div className={`tuf-wheel-card${compact ? ' is-compact' : ''}`}>
      <div className="tuf-wheel-ring">
        <svg viewBox="0 0 120 120" className="tuf-wheel-svg" aria-hidden="true">
          {stats.tiers.map((tier) => {
            const ratio = tier.total > 0 ? Math.min(1, tier.done / tier.total) : 0;
            const fillLen = ratio > 0 ? Math.max(4, SEG_LEN * ratio) : 0;
            return (
              <g key={tier.key} transform={`rotate(${tier.angle} 60 60)`}>
                <circle
                  cx="60"
                  cy="60"
                  r={RADIUS}
                  fill="none"
                  stroke={tier.trackColor}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={`${SEG_LEN} ${CIRCUMFERENCE - SEG_LEN}`}
                />
                {fillLen > 0 && (
                  <circle
                    cx="60"
                    cy="60"
                    r={RADIUS}
                    fill="none"
                    stroke={tier.color}
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={`${fillLen} ${CIRCUMFERENCE - fillLen}`}
                  />
                )}
              </g>
            );
          })}
        </svg>
        <div className="tuf-wheel-center">
          <strong>{stats.totalDone.toLocaleString()}</strong>
          <span>/ {stats.totalAll.toLocaleString()}</span>
        </div>
      </div>

      <div className="tuf-tier-list">
        {stats.tiers.map((tier) => (
          <div key={tier.key} className="tuf-tier-item">
            <span className="tuf-tier-label">
              <i style={{ background: tier.color }} aria-hidden="true" />
              {tier.label}
            </span>
            <span className="tuf-tier-count">
              <b>{tier.done.toLocaleString()}</b> / {tier.total.toLocaleString()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
