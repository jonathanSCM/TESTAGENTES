import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { leerSesion } from '@/lib/sesion';
import { CLAVE_DEMO, CUENTAS_DEMO, MARCA } from '@/marca';
import { FormularioIngreso } from './formulario';
export const metadata: Metadata = { title: 'Ingresar' };
export default async function Ingresar() {
  if (await leerSesion()) redirect('/');
  const Logo = <span className="grid size-11 place-items-center rounded-xl bg-destello text-[#14101a]"><MARCA.icono className="size-6" strokeWidth={2.25} /></span>;
  return (
    <main className="grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
      <section className="relative hidden flex-col justify-between overflow-hidden bg-barra p-12 text-barra-tinta lg:flex">
        <MARCA.icono aria-hidden strokeWidth={0.6} className="absolute -right-32 -bottom-32 size-[42rem] text-barra-activa" />
        <div className="relative flex items-center gap-3">{Logo}<span className="font-titulo text-xl font-bold">{MARCA.nombre}</span></div>
        <p className="relative max-w-lg font-titulo text-5xl leading-[1.08] font-bold tracking-tight text-balance">{MARCA.lema}</p>
        <p className="relative text-barra-suave">{MARCA.descripcion}</p>
      </section>
      <section className="grid place-items-center bg-panel px-6 py-12"><div className="w-full max-w-sm"><div className="mb-8 lg:hidden">{Logo}</div><h1 className="text-3xl font-bold">Ingresar</h1><p className="mt-1 mb-8 text-suave">Usa el correo que te dio tu administrador.</p><FormularioIngreso cuentas={CUENTAS_DEMO} clave={CUENTAS_DEMO.length ? CLAVE_DEMO : ''} /></div></section>
    </main>
  );
}
