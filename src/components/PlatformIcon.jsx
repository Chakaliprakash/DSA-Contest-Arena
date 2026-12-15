import React from 'react';

export default function PlatformIcon({ platform, size = 14, className = '' }) {
  const key = String(platform || '').toLowerCase();

  if (key === 'codeforces') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        className={`platform-svg platform-svg-cf ${className}`.trim()}
        aria-hidden="true"
      >
        <rect x="2" y="10" width="5" height="11" rx="1.4" fill="#F59E0B" />
        <rect x="9.5" y="4" width="5" height="17" rx="1.4" fill="#0E6BA8" />
        <rect x="17" y="8" width="5" height="13" rx="1.4" fill="#DC2626" />
      </svg>
    );
  }

  if (key === 'codechef') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        className={`platform-svg platform-svg-cc ${className}`.trim()}
        aria-hidden="true"
      >
        <path
          d="M6.5 14.5C4.5 14.2 3 12.6 3 10.6C3 8.5 4.8 6.8 7 7C7.8 4.7 9.8 3.2 12 3.2C14.2 3.2 16.2 4.7 17 7C19.2 6.8 21 8.5 21 10.6C21 12.6 19.5 14.2 17.5 14.5V18.5C17.5 19.6 16.6 20.5 15.5 20.5H8.5C7.4 20.5 6.5 19.6 6.5 18.5V14.5Z"
          stroke="#C26D10"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M9 17H15" stroke="#C26D10" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  if (key === 'leetcode') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        className={`platform-svg platform-svg-lc ${className}`.trim()}
        aria-hidden="true"
      >
        <path
          d="M14.8 4.2L8.4 10.6C7.6 11.4 7.6 12.6 8.4 13.4L14.8 19.8"
          stroke="#E59819"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M11.5 12H19.5"
          stroke="#1E824C"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        <path
          d="M15.8 7.5L13.2 4.9"
          stroke="#16202A"
          strokeOpacity="0.45"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return null;
}
