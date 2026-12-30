import type { LucideIcon } from 'lucide-react';
import { ArrowDownRight, ArrowUpRight, ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import type { ComponentProps, ReactNode } from 'react';
import { cn, iniciales } from '@/lib/utils';

const TIPOS = {
  principal: 'bg-acento text-sobre-acento hover:bg-acento/90 shadow-xs',
  normal: 'bg-panel text-tinta border hover:bg-hundido shadow-xs',
  suave: 'bg-acento/10 text-acento-texto hover:bg-acento/18',
  fantasma: 'text-suave hover:bg-hundido hover:text-tinta',
  peligro: 'bg-mal text-panel hover:bg-mal/90 shadow-xs',
};
const TAMANOS = { sm: 'h-8 px-2.5 text-sm gap-1.5 rounded-md', md: 'h-10 px-4 gap-2 rounded-lg', lg: 'h-12 px-5 gap-2 rounded-lg text-base', icono: 'size-9 rounded-md' };
interface Estilo { tipo?: keyof typeof TIPOS; tamano?: keyof typeof TAMANOS }
const boton = ({ tipo = 'normal', tamano = 'md' }: Estilo, c?: string) =>
  cn('inline-flex shrink-0 items-center justify-center font-semibold whitespace-nowrap transition-colors select-none disabled:opacity-50 disabled:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0', TIPOS[tipo], TAMANOS[tamano], c);
export const Boton = ({ tipo, tamano, className, type = 'button', ...p }: Omit<ComponentProps<'button'>, 'type'> & Estilo & { type?: 'button' | 'submit' }) => <button type={type} className={boton({ tipo, tamano }, className)} {...p} />;
export const EnlaceBoton = ({ tipo, tamano, className, ...p }: ComponentProps<typeof Link> & Estilo) => <Link className={boton({ tipo, tamano }, className)} {...p} />;

export const TONOS = {
  neutro: 'bg-hundido text-suave', acento: 'bg-acento/12 text-acento-texto', bien: 'bg-bien/12 text-bien-texto', ojo: 'bg-ojo/14 text-ojo-texto', mal: 'bg-mal/12 text-mal-texto', info: 'bg-info/12 text-info-texto',
};
export type Tono = keyof typeof TONOS;
/** Estado corto. Siempre con palabra: el color solo no alcanza. */
export const Insignia = ({ tono = 'neutro', punto, className, children }: { tono?: Tono; punto?: boolean; className?: string; children: ReactNode }) => (
  <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap', TONOS[tono], className)}>{punto && <i className="size-1.5 rounded-full bg-current" />}{children}</span>
);

export const Tarjeta = ({ className, ...p }: ComponentProps<'section'>) => <section className={cn('rounded-xl border bg-panel', className)} {...p} />;
export const TituloTarjeta = ({ titulo, detalle, accion, className }: { titulo: ReactNode; detalle?: ReactNode; accion?: ReactNode; className?: string }) => (
  <header className={cn('flex items-start justify-between gap-3 px-5 pt-4 pb-3', className)}><div className="min-w-0"><h2 className="text-base font-semibold">{titulo}</h2>{detalle && <p className="text-sm text-suave">{detalle}</p>}</div>{accion}</header>
);

export const Encabezado = ({ titulo, detalle, acciones, volver }: { titulo: ReactNode; detalle?: ReactNode; acciones?: ReactNode; volver?: { ruta: string; texto: string } }) => (
  <header className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
    <div className="min-w-0">
      {volver && <Link href={volver.ruta} data-no-imprimir className="toque mb-1 -ml-1 inline-flex items-center gap-0.5 text-sm font-medium text-suave hover:text-tinta"><ChevronLeft className="size-4" />{volver.texto}</Link>}
      <h1 className="text-2xl font-bold sm:text-3xl">{titulo}</h1>{detalle && <div className="mt-1 text-suave">{detalle}</div>}
    </div>
    {acciones && <div data-no-imprimir className="flex flex-wrap items-center gap-2 max-sm:has-[>:nth-child(3)]:w-full max-sm:[&>:last-child:nth-child(n+3)]:grow">{acciones}</div>}
  </header>
);

/** Pantalla o lista sin nada: qué es esto y qué hacer primero. */
export const Vacio = ({ icono: I, titulo, texto, accion, className }: { icono: LucideIcon; titulo: string; texto?: string; accion?: ReactNode; className?: string }) => (
  <div className={cn('flex flex-col items-center px-6 py-12 text-center', className)}><span className="mb-3 grid size-12 place-items-center rounded-full bg-hundido text-suave"><I className="size-5" /></span><p className="font-semibold">{titulo}</p>{texto && <p className="mt-1 max-w-sm text-sm text-suave">{texto}</p>}{accion && <div className="mt-4">{accion}</div>}</div>
);

/** Un número que ayuda a decidir. `ruta` lleva a la lista que lo explica. */
export function Cifra({ titulo, valor, detalle, icono: I, tono = 'neutro', cambio, ruta }: { titulo: string; valor: ReactNode; detalle?: ReactNode; icono?: LucideIcon; tono?: Tono; cambio?: number; ruta?: string }) {
  const c = (
    <div className="flex h-full flex-col p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2"><span className="text-sm font-medium text-suave">{titulo}</span>{I && <span className={cn('grid size-8 shrink-0 place-items-center rounded-lg', TONOS[tono])}><I className="size-4" /></span>}</div>
      <p className="cifras mt-2 font-titulo text-xl font-bold tracking-tight whitespace-nowrap sm:text-2xl xl:text-[1.75rem]">{valor}</p>
      <div className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-suave">
        {cambio !== undefined && <span className={cn('inline-flex items-center font-semibold', cambio >= 0 ? 'text-bien' : 'text-mal')}>{cambio >= 0 ? <ArrowUpRight className="size-4" /> : <ArrowDownRight className="size-4" />}{Math.abs(cambio)}%</span>}{detalle}
      </div>
    </div>
  );
  return <Tarjeta className={cn(ruta && 'transition-colors hover:border-acento/50')}>{ruta ? <Link href={ruta} className="block h-full rounded-xl">{c}</Link> : c}</Tarjeta>;
}
export const Avatar = ({ nombre, className }: { nombre: string; className?: string }) => <span aria-hidden className={cn('grid size-9 shrink-0 place-items-center rounded-full bg-acento/14 text-xs font-bold text-acento-texto', className)}>{iniciales(nombre)}</span>;
export const Dato = ({ titulo, children, className }: { titulo: string; children: ReactNode; className?: string }) => <div className={cn('min-w-0', className)}><dt className="text-sm text-suave">{titulo}</dt><dd className="mt-0.5 font-medium break-words">{children || <span className="text-suave">Sin dato</span>}</dd></div>;
export const Progreso = ({ valor, tono = 'acento', className }: { valor: number; tono?: 'acento' | 'bien' | 'ojo' | 'mal'; className?: string }) => <div className={cn('h-1.5 overflow-hidden rounded-full bg-hundido', className)}><div className={cn('h-full rounded-full', { acento: 'bg-acento', bien: 'bg-bien', ojo: 'bg-ojo', mal: 'bg-mal' }[tono])} style={{ width: `${Math.max(0, Math.min(100, valor))}%` }} /></div>;
export const Esqueleto = ({ className }: { className?: string }) => <div className={cn('animate-pulse rounded-lg bg-hundido', className)} />;
