import { forwardRef } from 'react';
import { MONTHS_FULL, MONTHS_SHORT, dueDateFor, statusFor, formatNumPlain, pad } from '../utils/billing';

const BADGE_STYLES = {
  paid:    { background: 'rgba(34, 168, 144, 0.15)', color: '#3dc8ad', border: '1px solid rgba(34, 168, 144, 0.30)' },
  due:     { background: 'rgba(217, 147, 64, 0.14)', color: '#d99340', border: '1px solid rgba(217, 147, 64, 0.3)' },
  overdue: { background: 'rgba(226, 92, 74, 0.14)',  color: '#e25c4a', border: '1px solid rgba(226, 92, 74, 0.3)' },
  pending: { background: '#172b26', color: '#a9bdb6', border: '1px solid #2a4a43' },
};

const ExportShell = forwardRef(function ExportShell({ monthIdx, amount, year, dueDay, iva }, ref) {
  if (monthIdx === null) return null;
  const due = dueDateFor(monthIdx, year, dueDay);
  const status = statusFor(monthIdx, year, dueDay);
  const badgeStyle = BADGE_STYLES[status.key];

  return (
    <div
      ref={ref}
      style={{
        position: 'fixed',
        top: -10000,
        left: -10000,
        width: 480,
        background: 'linear-gradient(160deg, #0c1815, #07100e)',
        padding: 28,
        borderRadius: 22,
        border: '1px solid #2a4a43',
        color: '#e6f5ef',
        fontFamily: "'Plus Jakarta Sans', sans-serif",
        boxShadow: '0 22px 50px rgba(0,0,0,.45), 0 6px 14px rgba(0,0,0,.3)',
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 18, marginBottom: 18, borderBottom: '1px solid #1e352f' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 40, height: 40, borderRadius: '50%', background: '#172b26', border: '1px solid #1e352f', overflow: 'hidden' }}>
            <img src="/waipy-logo.png" alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          </div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 800, letterSpacing: '-0.01em' }}>WAIPY</div>
            <div style={{ fontSize: 10, fontWeight: 700, color: '#3dc8ad', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Comprobante de cuota</div>
          </div>
        </div>
        <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: '#6e8580', fontWeight: 600 }}>{year}</div>
      </div>

      {/* Month + badge */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-0.02em' }}>{MONTHS_FULL[monthIdx]}</div>
        <span style={{ fontSize: 10.5, fontWeight: 700, padding: '4px 9px', borderRadius: 999, textTransform: 'uppercase', letterSpacing: '0.05em', fontFamily: "'JetBrains Mono', monospace", ...badgeStyle }}>
          {status.label}
        </span>
      </div>

      {/* Amount */}
      <div>
        <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 14, color: '#6e8580', fontWeight: 600, marginRight: 6 }}>Gs.</span>
        <span style={{ fontSize: 36, fontWeight: 800, letterSpacing: '-0.03em', color: '#3dc8ad', fontVariantNumeric: 'tabular-nums', lineHeight: 1.1 }}>
          {formatNumPlain(amount)}
        </span>
      </div>

      {/* Meta */}
      <div style={{ marginTop: 22, paddingTop: 18, borderTop: '1px dashed #2a4a43', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div>
          <div style={{ fontSize: 10, fontWeight: 700, color: '#6e8580', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 4 }}>Vencimiento</div>
          <div style={{ fontSize: 14, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>{due}</div>
        </div>
        <div>
          <div style={{ fontSize: 10, fontWeight: 700, color: '#6e8580', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 4 }}>Cuota</div>
          <div style={{ fontSize: 14, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>{pad(monthIdx + 1)} / 12</div>
        </div>
      </div>

      {/* Footer */}
      <div style={{ marginTop: 22, paddingTop: 14, borderTop: '1px solid #1e352f', fontSize: 10.5, color: '#4d6661', fontFamily: "'JetBrains Mono', monospace", letterSpacing: '0.04em', textTransform: 'uppercase' }}>
        Generado · WAIPY · {iva ? 'IVA 10% incluido' : 'Importes en Guaraníes'}
      </div>
    </div>
  );
});

export default ExportShell;
