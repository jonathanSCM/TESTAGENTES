import { and, eq } from 'drizzle-orm';
import { notFound } from 'next/navigation';
import { Dato, Encabezado, Tarjeta } from '@/components/ui/basicos';
import { clientes, db } from '@/db';
import { exigirSesion } from '@/lib/sesion';
import { AccionesCliente } from '@/modulos/clientes/vista';
export default async function Pagina({ params }: { params: Promise<{ id: string }> }) {
  const s = await exigirSesion(); const { id } = await params; if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const [c] = await db.select().from(clientes).where(and(eq(clientes.id, id), eq(clientes.empresaId, s.empresaId))); if (!c) notFound();
  return <><Encabezado titulo={c.nombre} volver={{ ruta: '/clientes', texto: 'Clientes' }} acciones={<AccionesCliente cliente={c} />} /><Tarjeta className="p-5"><dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4"><Dato titulo="Teléfono">{c.telefono}</Dato><Dato titulo="CI o NIT">{c.documento}</Dato><Dato titulo="Dirección">{c.direccion}</Dato><Dato titulo="Notas">{c.notas}</Dato></dl></Tarjeta></>;
}
