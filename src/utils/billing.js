export const MONTHS_FULL = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
export const MONTHS_SHORT = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];

export function formatGs(n) {
  return 'Gs. ' + Math.round(n).toLocaleString('es-PY').replace(/,/g, '.');
}

export function formatNumPlain(n) {
  return Math.round(n).toLocaleString('es-PY').replace(/,/g, '.');
}

export function parseAmount(str) {
  if (typeof str === 'number') return str;
  const cleaned = String(str).replace(/[^\d]/g, '');
  return cleaned ? parseInt(cleaned, 10) : 0;
}

export function pad(n) {
  return String(n).padStart(2, '0');
}

export function dueDateFor(monthIdx, year, day) {
  const lastDay = new Date(year, monthIdx + 1, 0).getDate();
  const d = Math.min(day, lastDay);
  return `${pad(d)}/${pad(monthIdx + 1)}/${year}`;
}

export function statusFor(monthIdx, year, day) {
  const today = new Date();
  const due = new Date(year, monthIdx, Math.min(day, new Date(year, monthIdx + 1, 0).getDate()));
  const diffDays = Math.round((due - today) / (1000 * 60 * 60 * 24));
  if (diffDays < -3) return { key: 'paid', label: 'Pagado' };
  if (diffDays < 0) return { key: 'overdue', label: 'Vencido' };
  if (diffDays <= 14) return { key: 'due', label: 'Por vencer' };
  return { key: 'pending', label: 'Pendiente' };
}

export function buildRows(state) {
  const rows = [];
  for (let i = 0; i < 12; i++) {
    const due = dueDateFor(i, state.year, state.dueDay);
    const subtotal = state.iva ? Math.round(state.amount / 1.10) : state.amount;
    const iva = state.iva ? state.amount - subtotal : 0;
    rows.push({
      n: i + 1,
      mes: MONTHS_FULL[i],
      mesAbbr: MONTHS_SHORT[i],
      periodo: `${MONTHS_SHORT[i]}-${state.year}`,
      diaVencimiento: state.dueDay,
      vencimiento: due,
      subtotal,
      iva,
      total: state.amount,
    });
  }
  return rows;
}

export function generateOutput(state, format) {
  const rows = buildRows(state);
  if (format === 'texto') {
    let text = `WAIPY · Detalle de facturación ${state.year}\n`;
    text += `Importe mensual: ${formatGs(state.amount)}${state.iva ? ' (IVA 10% incluido)' : ''}\n`;
    text += `Día de vencimiento: ${state.dueDay} de cada mes\n`;
    text += `Total anual: ${formatGs(state.amount * 12)}\n`;
    text += `${'─'.repeat(58)}\n`;
    rows.forEach(r => {
      text += `${pad(r.n)}. ${r.mes.padEnd(11)} · ${formatGs(r.total).padEnd(14)} · Vence ${r.vencimiento}\n`;
    });
    return text;
  } else if (format === 'csv') {
    const headers = state.iva
      ? ['N','Mes','Periodo','DiaVencimiento','Vencimiento','Subtotal','IVA 10%','Total']
      : ['N','Mes','Periodo','DiaVencimiento','Vencimiento','Importe'];
    let text = headers.join(',') + '\n';
    rows.forEach(r => {
      if (state.iva) {
        text += `${r.n},${r.mes},${r.periodo},${r.diaVencimiento},${r.vencimiento},${r.subtotal},${r.iva},${r.total}\n`;
      } else {
        text += `${r.n},${r.mes},${r.periodo},${r.diaVencimiento},${r.vencimiento},${r.total}\n`;
      }
    });
    return text;
  } else {
    const payload = {
      empresa: 'WAIPY',
      anio: state.year,
      importeMensual: state.amount,
      diaVencimiento: state.dueDay,
      ivaIncluido: state.iva,
      totalAnual: state.amount * 12,
      cuotas: rows,
    };
    return JSON.stringify(payload, null, 2);
  }
}
