import { useState } from 'react';
import { MONTHS_FULL, MONTHS_SHORT, dueDateFor, statusFor, formatGs, formatNumPlain, pad } from '../utils/billing';

const BADGE_STYLES = {
  paid:    { background: 'rgba(34, 168, 144, 0.15)', color: 'var(--teal-200)', borderColor: 'rgba(34, 168, 144, 0.30)' },
  due:     { background: 'var(--warning-bg)', color: 'var(--warning)', borderColor: 'rgba(217, 147, 64, 0.3)' },
  overdue: { background: 'var(--danger-bg)', color: 'var(--danger)', borderColor: 'rgba(226, 92, 74, 0.3)' },
  pending: { background: 'var(--surface-3)', color: 'var(--text-2)', borderColor: 'var(--border-strong)' },
};

export default function MonthCard({ monthIdx, amount, year, dueDay, onCopyText, onCopyImage }) {
  const [imgBtnState, setImgBtnState] = useState('idle');
  const due = dueDateFor(monthIdx, year, dueDay);
  const status = statusFor(monthIdx, year, dueDay);
  const badgeStyle = BADGE_STYLES[status.key];

  async function handleCopyImage() {
    setImgBtnState('loading');
    try {
      await onCopyImage(monthIdx);
      setImgBtnState('success');
      setTimeout(() => setImgBtnState('idle'), 1800);
    } catch {
      setImgBtnState('idle');
    }
  }

  return (
    <div
      style={{
        background: 'var(--surface-1)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-md)',
        display: 'flex', flexDirection: 'column',
        transition: 'transform .12s, box-shadow .15s, border-color .15s',
        position: 'relative',
        overflow: 'hidden',
      }}
      className="month-card"
    >
      <div style={{
        padding: '16px 18px 14px',
        display: 'flex', flexDirection: 'column', gap: 10,
        background: 'var(--surface-1)',
        position: 'relative', overflow: 'hidden',
      }}>
        {/* Watermark */}
        <img
          src="/waipy-logo.png"
          alt=""
          style={{
            position: 'absolute', right: -28, bottom: -28,
            width: 140, height: 140,
            opacity: 0.05, pointerEvents: 'none',
            transform: 'rotate(-8deg)',
          }}
        />

        {/* Header row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 26, height: 26, borderRadius: '50%',
              background: 'var(--surface-3)', border: '1px solid var(--border)',
              overflow: 'hidden', flexShrink: 0,
              display: 'grid', placeItems: 'center',
            }}>
              <img src="/waipy-logo.png" alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
              <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, fontWeight: 600, color: 'var(--text-4)', letterSpacing: '0.02em' }}>
                {pad(monthIdx + 1)}
              </span>
              <span style={{ fontSize: 17, fontWeight: 700, letterSpacing: '-0.01em', color: 'var(--text-1)', textTransform: 'capitalize' }}>
                {MONTHS_FULL[monthIdx]}
              </span>
            </div>
          </div>
          <span style={{
            fontSize: 10.5, fontWeight: 700,
            padding: '4px 9px',
            borderRadius: 999,
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            fontFamily: "'JetBrains Mono', monospace",
            border: '1px solid',
            ...badgeStyle,
          }}>
            {status.label}
          </span>
        </div>

        {/* Amount */}
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, position: 'relative', zIndex: 1 }}>
          <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, fontWeight: 600, color: 'var(--text-3)' }}>Gs.</span>
          <span style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--text-1)', fontVariantNumeric: 'tabular-nums' }}>
            {formatNumPlain(amount)}
          </span>
        </div>

        {/* Due date */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8,
          paddingTop: 10,
          borderTop: '1px dashed var(--border-strong)',
          fontSize: 12, color: 'var(--text-3)',
          position: 'relative', zIndex: 1,
        }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600, color: 'var(--text-2)', fontFamily: "'JetBrains Mono', monospace", fontSize: 12 }}>
            <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.75 }}>
              <rect x="3" y="4" width="18" height="18" rx="2"/>
              <line x1="16" y1="2" x2="16" y2="6"/>
              <line x1="8" y1="2" x2="8" y2="6"/>
              <line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
            Vence {due}
          </span>
        </div>
      </div>

      {/* Card actions */}
      <div style={{ display: 'flex', borderTop: '1px solid var(--border)', background: 'var(--surface-2)' }}>
        <CardActionBtn
          onClick={() => onCopyText(monthIdx)}
          icon={<CopyTextIcon />}
          label="Copiar texto"
        />
        <CardActionBtn
          onClick={handleCopyImage}
          icon={imgBtnState === 'loading' ? <SpinnerIcon /> : imgBtnState === 'success' ? <CheckIcon /> : <ImageIcon />}
          label={imgBtnState === 'loading' ? 'Generando…' : imgBtnState === 'success' ? '¡Copiado!' : 'Copiar imagen'}
          success={imgBtnState === 'success'}
          disabled={imgBtnState === 'loading'}
          borderLeft
        />
      </div>
    </div>
  );
}

function CardActionBtn({ onClick, icon, label, success, disabled, borderLeft }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        flex: 1,
        border: 0,
        borderLeft: borderLeft ? '1px solid var(--border)' : 'none',
        background: success ? 'rgba(34, 168, 144, 0.10)' : 'transparent',
        color: success ? 'var(--teal-200)' : 'var(--text-3)',
        cursor: disabled ? 'default' : 'pointer',
        padding: '10px 8px',
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6,
        fontSize: 11.5, fontWeight: 600,
        fontFamily: 'inherit',
        transition: 'color .15s, background .15s',
        letterSpacing: '0.02em',
      }}
    >
      {icon}
      {label}
    </button>
  );
}

function CopyTextIcon() {
  return (
    <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="9" width="13" height="13" rx="2"/>
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
    </svg>
  );
}

function ImageIcon() {
  return (
    <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="2"/>
      <circle cx="8.5" cy="8.5" r="1.5"/>
      <polyline points="21 15 16 10 5 21"/>
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12"/>
    </svg>
  );
}

function SpinnerIcon() {
  return (
    <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.2">
      <circle cx="12" cy="12" r="9" strokeDasharray="40 20">
        <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="0.9s" repeatCount="indefinite"/>
      </circle>
    </svg>
  );
}
