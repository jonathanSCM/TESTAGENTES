import 'server-only';
import { createHash, randomBytes } from 'node:crypto';
import { and, eq, gt } from 'drizzle-orm';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { db, empresas, sesiones, usuarios } from '@/db';
import type { Rol } from '@/navegacion';

const COOKIE = 'sesion'; const DIAS = 30;
const huella = (t: string) => createHash('sha256').update(t).digest('hex');
export interface Sesion { usuarioId: string; nombre: string; correo: string; rol: Rol; empresaId: string; empresa: string }

export const leerSesion = cache(async (): Promise<Sesion | null> => {
  const t = (await cookies()).get(COOKIE)?.value; if (!t) return null;
  const [s] = await db.select({ usuarioId: usuarios.id, nombre: usuarios.nombre, correo: usuarios.correo, rol: usuarios.rol, empresaId: empresas.id, empresa: empresas.nombre })
    .from(sesiones).innerJoin(usuarios, eq(usuarios.id, sesiones.usuarioId)).innerJoin(empresas, eq(empresas.id, usuarios.empresaId))
    .where(and(eq(sesiones.huella, huella(t)), gt(sesiones.vence, new Date()), eq(usuarios.activo, true)));
  return s ?? null;
});
/** Toda página y consulta empieza aquí. Con roles, quien no puede vuelve al inicio. */
export async function exigirSesion(...roles: Rol[]): Promise<Sesion> {
  const s = await leerSesion(); if (!s) redirect('/ingresar');
  if (roles.length && !roles.includes(s.rol)) redirect('/');
  return s;
}
export async function abrirSesion(usuarioId: string) {
  const t = randomBytes(32).toString('base64url'); const vence = new Date(Date.now() + DIAS * 86400000);
  await db.insert(sesiones).values({ huella: huella(t), usuarioId, vence });
  // Sin https (uso local) el navegador no guardaría una cookie segura.
  (await cookies()).set(COOKIE, t, { httpOnly: true, sameSite: 'lax', secure: process.env.COOKIE_SEGURA === '1', path: '/', expires: vence });
}
export async function cerrarSesion() {
  const c = await cookies(); const t = c.get(COOKIE)?.value;
  if (t) await db.delete(sesiones).where(eq(sesiones.huella, huella(t)));
  c.delete(COOKIE);
}
