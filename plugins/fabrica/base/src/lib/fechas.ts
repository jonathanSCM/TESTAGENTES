// Los días se manejan como texto AAAA-MM-DD en la zona del negocio: así "hoy" no cambia según el servidor.
export const ZONA = 'America/La_Paz';
const REGION = 'es-BO';
export type Dia = string;

export const hoy = (): Dia => new Date().toLocaleDateString('en-CA', { timeZone: ZONA });
const aFecha = (d: Dia) => new Date(`${d}T12:00:00Z`);
export const sumarDias = (d: Dia, n: number): Dia => { const f = aFecha(d); f.setUTCDate(f.getUTCDate() + n); return f.toISOString().slice(0, 10); };
export const diasEntre = (a: Dia, b: Dia) => Math.round((aFecha(b).getTime() - aFecha(a).getTime()) / 86400000);
const con = (o: Intl.DateTimeFormatOptions) => (d: Dia) => aFecha(d).toLocaleDateString(REGION, { timeZone: 'UTC', ...o }).replace(/\./g, '');
export const diaCorto = con({ day: 'numeric', month: 'short' });
export const diaLargo = con({ weekday: 'long', day: 'numeric', month: 'long' });
export const diaCompleto = con({ day: 'numeric', month: 'short', year: 'numeric' });
export const semana = con({ weekday: 'short' });
export const mesLargo = con({ month: 'long', year: 'numeric' });
/** "hoy", "mañana", "ayer", "en 3 días" o la fecha. */
export function relativo(d: Dia) {
  const n = diasEntre(hoy(), d);
  if (n === 0) return 'hoy'; if (n === 1) return 'mañana'; if (n === -1) return 'ayer';
  return n > 1 && n < 7 ? `en ${n} días` : n < 0 && n > -31 ? `hace ${-n} días` : diaCorto(d);
}
export const momento = (f: Date) => f.toLocaleString(REGION, { timeZone: ZONA, day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).replace(/\./g, '');
