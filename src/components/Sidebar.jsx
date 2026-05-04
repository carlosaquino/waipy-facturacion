import { useState } from 'react';
import { formatGs, formatNumPlain, parseAmount } from '../utils/billing';

export default function Sidebar({ state, onStateChange }) {
  const [rawAmount, setRawAmount] = useState(formatNumPlain(state.amount));
  const total = state.amount * 12;

  function handleAmountInput(e) {
    const raw = e.target.value;
    setRawAmount(raw);
    const parsed = parseAmount(raw);
    if (parsed >= 0) onStateChange({ amount: parsed });
  }

  function handleAmountBlur() {
    setRawAmount(formatNumPlain(state.amount));
  }

  function handleYear(e) {
    const y = parseInt(e.target.value, 10);
    if (!isNaN(y)) onStateChange({ year: y });
  }

  function handleDueDay(e) {
    let d = parseInt(e.target.value, 10);
    if (isNaN(d)) d = 1;
    d = Math.max(1, Math.min(28, d));
    onStateChange({ dueDay: d });
  }

  return (
    <aside style={{
      position: 'sticky', top: 24,
      background: 'var(--surface-1)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)',
      boxShadow: 'var(--shadow-md)',
      overflow: 'hidden',
    }}>
      <div style={{
        padding: '22px 24px 18px',
        borderBottom: '1px solid var(--border)',
        background: 'linear-gradient(180deg, var(--surface-2), var(--surface-1))',
      }}>
        <h2 style={{ margin: '0 0 4px', fontSize: 17, fontWeight: 700, letterSpacing: '-0.01em', color: 'var(--text-1)' }}>
          Generador de detalle
        </h2>
        <p style={{ margin: 0, fontSize: 13, color: 'var(--text-3)' }}>
          Configurá importe, año y día de vencimiento. El detalle se actualiza al instante.
        </p>
      </div>

      <div style={{ padding: '22px 24px 24px', display: 'flex', flexDirection: 'column', gap: 18 }}>
        {/* Amount */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <label style={labelStyle}>Importe mensual</label>
          <div style={inputWrapStyle}>
            <span style={prefixStyle}>Gs.</span>
            <input
              type="text"
              inputMode="numeric"
              value={rawAmount}
              onChange={handleAmountInput}
              onBlur={handleAmountBlur}
              style={inputStyle}
            />
          </div>
          <span style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 2 }}>Se aplicará a las 12 cuotas del año.</span>
        </div>

        {/* Year + Due day */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label style={labelStyle}>Año</label>
            <div style={inputWrapStyle}>
              <input
                type="number"
                min="2020"
                max="2099"
                value={state.year}
                onChange={handleYear}
                style={{ ...inputStyle, paddingLeft: 14 }}
              />
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label style={labelStyle}>Día venc.</label>
            <div style={inputWrapStyle}>
              <input
                type="number"
                min="1"
                max="28"
                value={state.dueDay}
                onChange={handleDueDay}
                style={{ ...inputStyle, paddingLeft: 14 }}
              />
            </div>
          </div>
        </div>

        {/* IVA toggle */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '12px 14px',
          background: 'var(--surface-3)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-md)',
          fontSize: 13, fontWeight: 600, color: 'var(--text-2)',
        }}>
          <span>Incluir IVA 10% en detalle</span>
          <Toggle on={state.iva} onToggle={() => onStateChange({ iva: !state.iva })} />
        </div>

        {/* Summary box */}
        <div style={{
          background: 'radial-gradient(circle at 100% 0%, rgba(107, 220, 195, 0.18), transparent 55%), linear-gradient(180deg, var(--teal-500), var(--teal-700))',
          color: 'white',
          borderRadius: 'var(--radius-md)',
          padding: '16px 18px',
          display: 'flex', flexDirection: 'column', gap: 6,
          border: '1px solid rgba(107, 220, 195, 0.20)',
        }}>
          <span style={{ fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase', opacity: 0.85, fontWeight: 700 }}>
            Total anual
          </span>
          <span style={{ fontSize: 26, fontWeight: 800, letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums' }}>
            {formatGs(total)}
          </span>
          <span style={{ fontSize: 12, opacity: 0.85 }}>
            12 cuotas × {formatGs(state.amount)} · vence día {state.dueDay}
          </span>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button
            onClick={state.onCopyAll}
            style={{ ...btnStyle, ...btnPrimaryStyle, width: '100%' }}
          >
            <CopyIcon /> Copiar detalle completo
          </button>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <button onClick={state.onRegen} style={{ ...btnStyle, ...btnGhostStyle }}>
              <RegenIcon /> Regenerar
            </button>
            <button onClick={state.onDownload} style={{ ...btnStyle, ...btnGhostStyle }}>
              <DownloadIcon /> Descargar
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}

function Toggle({ on, onToggle }) {
  return (
    <div
      role="switch"
      aria-checked={on}
      onClick={onToggle}
      style={{
        position: 'relative', width: 38, height: 22, flexShrink: 0,
        background: on ? 'var(--teal-500)' : 'var(--surface-4)',
        border: `1px solid ${on ? 'var(--teal-400)' : 'var(--border-strong)'}`,
        borderRadius: 999,
        cursor: 'pointer',
        transition: 'background .15s, border-color .15s',
      }}
    >
      <div style={{
        position: 'absolute',
        top: 2, left: 2,
        width: 16, height: 16,
        background: on ? 'white' : 'var(--text-2)',
        borderRadius: '50%',
        transform: on ? 'translateX(16px)' : 'none',
        transition: 'transform .18s, background .18s',
      }} />
    </div>
  );
}

const labelStyle = {
  fontSize: 11, fontWeight: 700, color: 'var(--text-2)',
  letterSpacing: '0.06em', textTransform: 'uppercase',
};

const inputWrapStyle = {
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
  background: 'var(--surface-3)',
  border: '1px solid var(--border)',
  borderRadius: 'var(--radius-md)',
};

const prefixStyle = {
  padding: '0 4px 0 14px',
  fontSize: 14, fontWeight: 600,
  color: 'var(--text-3)',
  fontFamily: "'JetBrains Mono', monospace",
};

const inputStyle = {
  flex: 1, border: 0, outline: 0,
  background: 'transparent',
  padding: '12px 14px 12px 4px',
  fontSize: 15, fontWeight: 600,
  color: 'var(--text-1)',
  fontFamily: 'inherit',
  width: '100%',
};

const btnStyle = {
  border: 0, cursor: 'pointer',
  fontFamily: 'inherit', fontWeight: 700, fontSize: 14,
  borderRadius: 'var(--radius-md)',
  padding: '12px 16px',
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8,
  transition: 'transform .08s, background .15s, box-shadow .15s',
  letterSpacing: '0.005em',
};

const btnPrimaryStyle = {
  background: 'var(--teal-400)',
  color: '#03110e',
  boxShadow: '0 6px 18px rgba(34, 168, 144, 0.32)',
};

const btnGhostStyle = {
  background: 'var(--surface-3)',
  color: 'var(--text-2)',
  border: '1px solid var(--border)',
};

function CopyIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="9" width="13" height="13" rx="2"/>
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
    </svg>
  );
}

function RegenIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/>
      <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
      <polyline points="7 10 12 15 17 10"/>
      <line x1="12" y1="15" x2="12" y2="3"/>
    </svg>
  );
}
