// El dinero se guarda en centavos enteros. Nunca se calcula con decimales.
export const MONEDA = { simbolo: 'Bs', region: 'es-BO' };

export const dinero = (centavos: number) =>
  `${centavos < 0 ? '-' : ''}${MONEDA.simbolo} ${(Math.abs(centavos) / 100).toLocaleString(MONEDA.region, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
/** Para gráficos y espacios chicos: "Bs 12,4 mil". */
export const dineroCorto = (centavos: number) =>
  `${MONEDA.simbolo} ${(centavos / 100).toLocaleString(MONEDA.region, { notation: 'compact', maximumFractionDigits: 1 })}`;
/** "1.250,50", "1250.5" o "1250" a centavos. Devuelve null si no es un monto. */
export function aCentavos(texto: string): number | null {
  const t = texto.trim().replace(/\s|Bs/g, '');
  const coma = t.lastIndexOf(','); const punto = t.lastIndexOf('.');
  const limpio = coma > punto ? t.replace(/\./g, '').replace(',', '.') : /\.\d{3}$/.test(t) && !t.includes(',') ? t.replace(/\./g, '') : t.replace(/,/g, '');
  return /^\d{1,9}(\.\d{1,2})?$/.test(limpio) ? Math.round(Number(limpio) * 100) : null;
}
export const aTexto = (centavos: number) => (centavos / 100).toFixed(2).replace('.', ',');
