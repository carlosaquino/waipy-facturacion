import { formatGs } from '../utils/billing';

export default function StatsStrip({ amount, year, dueDay }) {
  const total = amount * 12;

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(4, 1fr)',
      gap: 12,
    }}>
      <StatCard label="Total Anual" value={formatGs(total)} accent />
      <StatCard label="Cuota Mensual" value={formatGs(amount)} />
      <StatCard label="Día Vencimiento" value={dueDay} />
      <StatCard label="Período" value={year} />
    </div>
  );
}

function StatCard({ label, value, accent }) {
  return (
    <div style={{
      background: accent
        ? 'linear-gradient(180deg, var(--surface-2), var(--surface-1))'
        : 'var(--surface-1)',
      border: `1px solid ${accent ? 'rgba(34, 168, 144, 0.35)' : 'var(--border)'}`,
      borderRadius: 'var(--radius-md)',
      padding: '14px 16px',
    }}>
      <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-3)', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 4 }}>
        {label}
      </div>
      <div style={{ fontSize: 20, fontWeight: 800, color: accent ? 'var(--teal-200)' : 'var(--text-1)', letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums' }}>
        {value}
      </div>
    </div>
  );
}
