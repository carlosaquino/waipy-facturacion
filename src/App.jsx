import { useState, useRef, useCallback } from 'react';
import './App.css';
import Sidebar from './components/Sidebar';
import StatsStrip from './components/StatsStrip';
import MonthCard from './components/MonthCard';
import OutputPanel from './components/OutputPanel';
import Toast from './components/Toast';
import ExportShell from './components/ExportShell';
import { MONTHS_FULL, MONTHS_SHORT, dueDateFor, formatGs, generateOutput } from './utils/billing';

const INITIAL_STATE = {
  amount: 330000,
  year: 2026,
  dueDay: 10,
  iva: false,
};

let toastTimer = null;

export default function App() {
  const [billing, setBilling] = useState(INITIAL_STATE);
  const [toast, setToast] = useState({ visible: false, message: '' });
  const [exportTarget, setExportTarget] = useState(null);
  const exportShellRef = useRef(null);

  function updateBilling(patch) {
    setBilling(prev => ({ ...prev, ...patch }));
  }

  function showToast(message) {
    setToast({ visible: true, message });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => setToast(t => ({ ...t, visible: false })), 1900);
  }

  async function copyText(text, message = 'Copiado al portapapeles') {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    showToast(message);
  }

  function handleCopyCardText(monthIdx) {
    const due = dueDateFor(monthIdx, billing.year, billing.dueDay);
    const line = `${MONTHS_FULL[monthIdx]} ${billing.year} · ${formatGs(billing.amount)} · Vence ${due}`;
    copyText(line, `Cuota de ${MONTHS_FULL[monthIdx]} copiada`);
  }

  async function handleCopyCardImage(monthIdx) {
    setExportTarget(monthIdx);
    await new Promise(r => setTimeout(r, 80));

    const html2canvas = (await import('html2canvas')).default;
    const shell = exportShellRef.current;
    if (!shell) throw new Error('export shell not ready');

    const canvas = await html2canvas(shell, {
      backgroundColor: null,
      scale: 2,
      logging: false,
      useCORS: true,
    });

    let copied = false;
    try {
      if (navigator.clipboard && window.ClipboardItem) {
        const blob = await new Promise(res => canvas.toBlob(res, 'image/png'));
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        copied = true;
      }
    } catch {}

    if (copied) {
      showToast(`Imagen de ${MONTHS_FULL[monthIdx]} copiada`);
    } else {
      const link = document.createElement('a');
      link.download = `waipy-${MONTHS_SHORT[monthIdx].toLowerCase()}-${billing.year}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      showToast('Imagen descargada (portapapeles no disponible)');
    }
    setExportTarget(null);
  }

  function handleCopyAll() {
    const text = generateOutput(billing, 'texto');
    copyText(text, `Detalle ${billing.year} copiado`);
  }

  function handleRegen() {
    setBilling(b => ({ ...b }));
    showToast('Detalle regenerado');
  }

  function handleDownload() {
    const text = generateOutput(billing, 'texto');
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `waipy-facturacion-${billing.year}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Archivo descargado');
  }

  const sidebarState = {
    ...billing,
    onCopyAll: handleCopyAll,
    onRegen: handleRegen,
    onDownload: handleDownload,
  };

  return (
    <div style={{ maxWidth: 1240, margin: '0 auto', padding: '36px 40px 80px' }}>
      {/* Topbar */}
      <header style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24,
        paddingBottom: 28,
        borderBottom: '1px solid var(--border)',
        marginBottom: 36,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{
            width: 56, height: 56, borderRadius: '50%',
            background: 'var(--surface-3)',
            display: 'grid', placeItems: 'center',
            boxShadow: 'var(--shadow-sm)',
            overflow: 'hidden',
            border: '1px solid var(--border)',
          }}>
            <img src="/waipy-logo.png" alt="WAIPY" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--text-1)' }}>WAIPY</span>
            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--teal-200)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              Resumen de Facturación
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            padding: '8px 14px', borderRadius: 999, fontSize: 13, fontWeight: 600,
            background: 'rgba(34, 168, 144, 0.12)', color: 'var(--teal-200)',
            border: '1px solid rgba(34, 168, 144, 0.25)',
          }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--teal-300)', boxShadow: '0 0 0 4px rgba(34, 168, 144, 0.18)' }} />
            Cuenta activa
          </span>
        </div>
      </header>

      {/* Layout */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '360px 1fr',
        gap: 32,
        alignItems: 'start',
      }}
        className="app-layout"
      >
        <Sidebar state={sidebarState} onStateChange={updateBilling} />

        <main style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <StatsStrip amount={billing.amount} year={billing.year} dueDay={billing.dueDay} />

          {/* Cards section */}
          <div>
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, marginBottom: 14 }}>
              <div>
                <h3 style={{ margin: '0 0 2px', fontSize: 19, fontWeight: 700, letterSpacing: '-0.01em', color: 'var(--text-1)' }}>
                  Cuotas mensuales
                </h3>
                <span style={{ fontSize: 13, color: 'var(--text-3)' }}>
                  Detalle de facturación · vencimiento día {billing.dueDay} de cada mes
                </span>
              </div>
              <span style={{ fontSize: 13, color: 'var(--text-3)', whiteSpace: 'nowrap' }}>
                Ene — Dic {billing.year}
              </span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14 }} className="cards-grid">
              {Array.from({ length: 12 }, (_, i) => (
                <MonthCard
                  key={i}
                  monthIdx={i}
                  amount={billing.amount}
                  year={billing.year}
                  dueDay={billing.dueDay}
                  onCopyText={handleCopyCardText}
                  onCopyImage={handleCopyCardImage}
                />
              ))}
            </div>
          </div>

          <OutputPanel state={billing} onCopy={copyText} />
        </main>
      </div>

      <Toast message={toast.message} visible={toast.visible} />

      {exportTarget !== null && (
        <ExportShell
          ref={exportShellRef}
          monthIdx={exportTarget}
          amount={billing.amount}
          year={billing.year}
          dueDay={billing.dueDay}
          iva={billing.iva}
        />
      )}
    </div>
  );
}
