'use server';
import { hash } from 'bcryptjs';
import { and, eq, ne } from 'drizzle-orm';
import { db, empresas, sesiones, usuarios } from '@/db';
import { accion, Aviso, id, opcional, texto, z } from '@/lib/accion';

const rol = z.enum(['dueno', 'encargado', 'operador'], 'Elige un rol');
export const guardarUsuario = accion(z.object({ id: id.optional(), nombre: texto(80), correo: z.email('Escribe un correo válido').transform((c) => c.toLowerCase()), rol, clave: z.string().max(72).default(''), activo: z.union([z.literal('on'), z.undefined()]) }), { roles: ['dueno'], mensaje: 'Usuario guardado' }, async (d, s) => {
  if (d.clave ? d.clave.length < 8 : !d.id) throw new Aviso('Revisa los datos marcados.', { clave: 'Usa al menos 8 letras o números' });
  const activo = !d.id || d.activo === 'on'; if (d.id === s.usuarioId && (!activo || d.rol !== 'dueno')) throw new Aviso('No puedes quitarte tu propio acceso.');
  const [otro] = await db.select({ id: usuarios.id }).from(usuarios).where(and(eq(usuarios.correo, d.correo), d.id ? ne(usuarios.id, d.id) : undefined)); if (otro) throw new Aviso('Revisa los datos marcados.', { correo: 'Ese correo ya se usa' });
  const v = { nombre: d.nombre, correo: d.correo, rol: d.rol, activo, ...(d.clave && { clave: await hash(d.clave, 10), intentos: 0, bloqueadoHasta: null }) };
  if (!d.id) { await db.insert(usuarios).values({ ...v, clave: v.clave!, empresaId: s.empresaId }); return; }
  const [u] = await db.update(usuarios).set(v).where(and(eq(usuarios.id, d.id), eq(usuarios.empresaId, s.empresaId))).returning(); if (!u) throw new Aviso('Ese usuario ya no existe.');
  if ((d.clave || !activo) && u.id !== s.usuarioId) await db.delete(sesiones).where(eq(sesiones.usuarioId, u.id));
});
export const guardarEmpresa = accion(z.object({ nombre: texto(80), telefono: opcional(30), direccion: opcional(200) }), { roles: ['dueno'], mensaje: 'Ajustes guardados' }, async (d, s) => { await db.update(empresas).set(d).where(eq(empresas.id, s.empresaId)); });
