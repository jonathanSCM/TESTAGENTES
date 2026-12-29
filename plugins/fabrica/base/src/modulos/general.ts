'use server';
import { compare } from 'bcryptjs';
import { and, eq, ilike, or } from 'drizzle-orm';
import { redirect } from 'next/navigation';
import { clientes, db, usuarios } from '@/db';
import type { Resultado } from '@/lib/accion';
import { abrirSesion, cerrarSesion, exigirSesion } from '@/lib/sesion';

export interface Hallazgo { titulo: string; detalle: string; tipo: string; ruta: string }
/** Buscador general (Ctrl K). Agrega aquí cada cosa que la gente buscaría por nombre o número. */
export async function buscarTodo(q: string): Promise<Hallazgo[]> {
  const s = await exigirSesion(); const t = `%${String(q).trim().slice(0, 60).replace(/[%_\\]/g, '\\$&')}%`; if (t.length < 4) return [];
  const c = await db.select().from(clientes).where(and(eq(clientes.empresaId, s.empresaId), or(ilike(clientes.nombre, t), ilike(clientes.telefono, t), ilike(clientes.documento, t)))).limit(6);
  return c.map((x) => ({ titulo: x.nombre, detalle: x.telefono || 'Sin teléfono', tipo: 'Cliente', ruta: `/clientes/${x.id}` }));
}
const FALSA = '$2b$10$CwTycUXWue0Thq9StjUM0uJ8n1vFq0rYH7mY3y3m0m1lq0p8yF7mS';
export async function ingresar(e: { correo: string; clave: string }): Promise<Resultado<null>> {
  const correo = String(e.correo ?? '').trim().toLowerCase(); const mal = { ok: false as const, error: 'El correo o la contraseña no coinciden.' };
  const [u] = await db.select().from(usuarios).where(eq(usuarios.correo, correo));
  if (u?.bloqueadoHasta && u.bloqueadoHasta > new Date()) return { ok: false, error: 'Demasiados intentos. Espera 10 minutos.' };
  const bien = await compare(String(e.clave ?? ''), u?.clave ?? FALSA);
  if (!u || !u.activo || !bien) { if (u) { const n = u.intentos + 1; await db.update(usuarios).set(n >= 6 ? { intentos: 0, bloqueadoHasta: new Date(Date.now() + 600000) } : { intentos: n }).where(eq(usuarios.id, u.id)); } return mal; }
  await db.update(usuarios).set({ intentos: 0, bloqueadoHasta: null }).where(eq(usuarios.id, u.id)); await abrirSesion(u.id); return { ok: true, datos: null };
}
export async function salir() { await cerrarSesion(); redirect('/ingresar'); }
