import type { Metadata } from 'next';
import { eq } from 'drizzle-orm';
import { clientes, db } from '@/db';
import { exigirSesion } from '@/lib/sesion';
import { ListaClientes } from '@/modulos/clientes/vista';
export const metadata: Metadata = { title: 'Clientes' };
export default async function Pagina() { const s = await exigirSesion(); return <ListaClientes filas={await db.select().from(clientes).where(eq(clientes.empresaId, s.empresaId))} />; }
