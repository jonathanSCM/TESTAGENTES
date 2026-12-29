import { count, eq } from 'drizzle-orm';
import { ContactRound } from 'lucide-react';
import { Cifra, Encabezado } from '@/components/ui/basicos';
import { clientes, db } from '@/db';
import { diaLargo, hoy } from '@/lib/fechas';
import { exigirSesion } from '@/lib/sesion';
/** El inicio responde "¿qué tengo que hacer hoy?". Reemplázalo con lo del negocio: pendientes primero, números después. */
export default async function Inicio() {
  const s = await exigirSesion(); const [{ n }] = await db.select({ n: count() }).from(clientes).where(eq(clientes.empresaId, s.empresaId));
  return <><Encabezado titulo={`Hola, ${s.nombre.split(' ')[0]}`} detalle={<span className="inline-block first-letter:uppercase">{diaLargo(hoy())}</span>} /><div className="grid gap-4 sm:grid-cols-3"><Cifra titulo="Clientes" valor={n} icono={ContactRound} tono="acento" ruta="/clientes" /></div></>;
}
