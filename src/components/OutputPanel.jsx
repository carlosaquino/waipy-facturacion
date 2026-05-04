import { useState, useMemo } from 'react';
import { generateOutput } from '../utils/billing';

const FORMATS = [
  { key: 'texto', label: 'Texto' },
  { key: 'csv',   label: 'CSV'   },
  { key: 'json',  label: 'JSON'  },
];

export default function OutputPanel({ state, onCopy }) {
  const [format, setFormat] = useState('texto');

  const outputText = useMemo(() => generateOutput(state, format), [state, format]);

  const infoLabel = format === 'texto'
    ? '12 líneas · listo para copiar'
    : format === 'csv'
    ? '13 filas (con cabecera)'
    : 'Objeto JSON estructurado';

  return (
    <div style={{
      background: 'var(--surface-1)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)',
      overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '16px 22px',
        borderBottom: '1px solid var(--border)',
        background: 'var(--surface-2)',
      }}>
        <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: 'var(--text-1)' }}>Detalle generado</h3>
        <div style={{ display: 'flex', gap: 4 }}>
          {FORMATS.map(f => (
            <button
              key={f.key}
              onClick={() => setFormat(f.key)}
              style={{
                background: format === f.key ? 'var(--surface-4)' : 'transparent',
                border: 0, padding: '6px 12px', borderRadius: 8,
                fontSize: 12, fontWeight: 600, cursor: 'pointer',
                color: format === f.key ? 'var(--teal-200)' : 'var(--text-3)',
                fontFamily: 'inherit',
                transition: 'background .15s, color .15s',
              }}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Body */}
      <div style={{ padding: 0, background: '#050d0b', maxHeight: 380, overflow: 'auto' }}>
        <pre style={{
          margin: 0, padding: '18px 22px',
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 12.5, lineHeight: 1.7,
          color: '#c8e4dc', whiteSpace: 'pre',
        }}>
          {outputText}
        </pre>
      </div>

      {/* Footer */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '14px 22px',
        borderTop: '1px solid var(--border)',
        background: 'var(--surface-1)',
      }}>
        <span style={{ fontSize: 12, color: 'var(--text-3)' }}>{infoLabel}</span>
        <button
          onClick={() => onCopy(outputText, 'Copiado al portapapeles')}
          style={{
            border: 0, cursor: 'pointer', fontFamily: 'inherit', fontWeight: 700, fontSize: 13,
            borderRadius: 'var(--radius-md)', padding: '9px 14px',
            display: 'inline-flex', alignItems: 'center', gap: 8,
            background: 'var(--teal-400)', color: '#03110e',
            boxShadow: '0 6px 18px rgba(34, 168, 144, 0.32)',
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="9" y="9" width="13" height="13" rx="2"/>
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
          </svg>
          Copiar
        </button>
      </div>
    </div>
  );
}
