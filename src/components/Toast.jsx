import { useEffect, useRef } from 'react';

export default function Toast({ message, visible }) {
  return (
    <div
      style={{
        position: 'fixed',
        bottom: 28,
        left: '50%',
        transform: visible ? 'translate(-50%, 0)' : 'translate(-50%, 20px)',
        background: 'var(--surface-4)',
        color: 'var(--text-1)',
        padding: '12px 18px',
        border: '1px solid var(--border-strong)',
        borderRadius: 999,
        fontSize: 13,
        fontWeight: 600,
        boxShadow: 'var(--shadow-lg)',
        opacity: visible ? 1 : 0,
        pointerEvents: 'none',
        transition: 'opacity .2s, transform .2s',
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        zIndex: 50,
      }}
    >
      <span style={{
        width: 18, height: 18, borderRadius: '50%',
        background: 'var(--teal-400)',
        display: 'grid', placeItems: 'center', flexShrink: 0,
      }}>
        <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="#03110e" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
      </span>
      <span>{message}</span>
    </div>
  );
}
