import type { Metadata } from 'next';
import { eq } from 'drizzle-orm';
import { Encabezado } from '@/components/ui/basicos';
import { db, empresas } from '@/db';
import { exigirSesion } from '@/lib/sesion';
import { FormularioEmpresa } from '@/modulos/usuarios/ajustes';
export const metadata: Metadata = { title: 'Ajustes' };
export default async function Pagina() { const s = await exigirSesion('dueno'); const [e] = await db.select().from(empresas).where(eq(empresas.id, s.empresaId)); return <><Encabezado titulo="Ajustes" detalle="Los datos de tu negocio." /><FormularioEmpresa e={e} /></>; }
