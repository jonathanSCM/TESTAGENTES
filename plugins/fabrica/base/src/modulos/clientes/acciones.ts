'use server';
import { and, eq } from 'drizzle-orm';
import { clientes, db } from '@/db';
import { accion, Aviso, id, opcional, texto, z } from '@/lib/accion';

const datos = z.object({ id: id.optional(), nombre: texto(), telefono: opcional(30), documento: opcional(30), direccion: opcional(200), notas: opcional(500) });
export const guardarCliente = accion(datos, { mensaje: 'Cliente guardado' }, async ({ id, ...d }, s) => {
  const [c] = id ? await db.update(clientes).set(d).where(and(eq(clientes.id, id), eq(clientes.empresaId, s.empresaId))).returning() : await db.insert(clientes).values({ ...d, empresaId: s.empresaId }).returning();
  if (!c) throw new Aviso('Ese cliente ya no existe.'); return c;
});
export const borrarCliente = accion(z.object({ id }), { roles: ['dueno', 'encargado'], mensaje: 'Cliente eliminado' }, async ({ id }, s) => { await db.delete(clientes).where(and(eq(clientes.id, id), eq(clientes.empresaId, s.empresaId))); });
