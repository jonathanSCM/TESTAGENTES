import 'server-only';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import type { Rol } from '@/navegacion';
import { aCentavos } from './dinero';
import { leerSesion, type Sesion } from './sesion';

export type Resultado<T = unknown> = { ok: true; datos: T; mensaje?: string } | { ok: false; error: string; campos?: Record<string, string> };
/** Un error que la persona debe leer: throw new Aviso('Solo quedan 20 sillas'). */
export class Aviso extends Error { constructor(m: string, public campos?: Record<string, string>) { super(m); } }

/** Envuelve toda acción que cambia datos: sesión, permiso, validación y errores entendibles. */
export function accion<E extends z.ZodType, S>(esquema: E, opciones: { roles?: Rol[]; mensaje?: string }, fn: (datos: z.output<E>, s: Sesion) => Promise<S>) {
  return async (entrada: z.input<E>): Promise<Resultado<S>> => {
    const s = await leerSesion();
    if (!s) return { ok: false, error: 'Tu sesión terminó. Vuelve a ingresar.' };
    if (opciones.roles && !opciones.roles.includes(s.rol)) return { ok: false, error: 'No tienes permiso para hacer esto.' };
    const v = esquema.safeParse(entrada);
    if (!v.success) return { ok: false, error: 'Revisa los datos marcados.', campos: Object.fromEntries(v.error.issues.map((i) => [i.path.join('.'), i.message])) };
    try { const datos = await fn(v.data, s); revalidatePath('/', 'layout'); return { ok: true, datos, mensaje: opciones.mensaje }; } catch (e) {
      if (e instanceof Aviso) return { ok: false, error: e.message, campos: e.campos };
      const codigo = ((e as { cause?: { code?: string } }).cause ?? (e as { code?: string })).code;
      if (codigo === '23503') return { ok: false, error: 'No se puede: hay otros registros que dependen de este.' };
      if (codigo === '23505') return { ok: false, error: 'Ya existe un registro con esos datos.' };
      console.error(e); return { ok: false, error: 'Algo falló de nuestro lado. Intenta de nuevo.' };
    }
  };
}
// Piezas de validación con mensajes en español.
export const texto = (max = 120) => z.string().trim().min(1, 'Escribe este dato').max(max, `Máximo ${max} letras`);
export const opcional = (max = 300) => z.string().trim().max(max, `Máximo ${max} letras`).default('');
export const entero = (min = 0, max = 1_000_000) => z.coerce.number('Escribe un número').int('Sin decimales').min(min, `Mínimo ${min}`).max(max, `Máximo ${max}`);
export const monto = (min = 0) => z.string().transform((t, c) => { const v = aCentavos(t); if (v === null || v < min) { c.addIssue({ code: 'custom', message: v === null ? 'Escribe un monto, por ejemplo 12,50' : 'El monto debe ser mayor' }); return z.NEVER; } return v; });
export const dia = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Elige una fecha');
export const id = z.uuid('Elige una opción');
export { z };
