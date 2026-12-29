import type { Metadata } from 'next';
import { eq } from 'drizzle-orm';
import { db, usuarios } from '@/db';
import { exigirSesion } from '@/lib/sesion';
import { ListaUsuarios } from '@/modulos/usuarios/vista';
export const metadata: Metadata = { title: 'Usuarios' };
export default async function Pagina() { const s = await exigirSesion('dueno'); return <ListaUsuarios yo={s.usuarioId} filas={await db.select({ id: usuarios.id, nombre: usuarios.nombre, correo: usuarios.correo, rol: usuarios.rol, activo: usuarios.activo }).from(usuarios).where(eq(usuarios.empresaId, s.empresaId))} />; }
