'use client';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { diaLargo, hoy, mesLargo, sumarDias, type Dia } from '@/lib/fechas';
import { cn } from '@/lib/utils';
import { Boton, Tarjeta, TONOS, type Tono } from './basicos';

export interface Evento { id: string; dia: Dia; titulo: string; detalle?: string; tono?: Tono; ruta?: string }
/** Mes completo en escritorio; en celular, puntos por día y la lista del día elegido. */
export function Calendario({ eventos, inicial }: { eventos: Evento[]; inicial?: Dia }) {
  const h = hoy(); const [mes, setMes] = useState((inicial ?? h).slice(0, 7)); const [elegido, setElegido] = useState(inicial ?? h);
  const primero = `${mes}-01`; const desde = sumarDias(primero, -((new Date(`${primero}T12:00Z`).getUTCDay() + 6) % 7)); const mover = (n: number) => setMes(sumarDias(primero, n > 0 ? 32 : -1).slice(0, 7));
  const dias = Array.from({ length: 42 }, (_, i) => sumarDias(desde, i)).filter((_, i, a) => i < 35 || a[35].slice(0, 7) === mes);
  const de = (d: Dia) => eventos.filter((e) => e.dia === d);
  const Ficha = ({ e }: { e: Evento }) => { const c = cn('block truncate rounded-md px-1.5 py-0.5 text-xs font-semibold', TONOS[e.tono ?? 'acento']); return e.ruta ? <Link href={e.ruta} title={`${e.titulo} ${e.detalle ?? ''}`} className={cn(c, 'hover:brightness-95')}>{e.titulo}</Link> : <span className={c}>{e.titulo}</span>; };
  return (
    <div className="grid gap-4"><Tarjeta className="overflow-hidden">
      <header className="flex items-center justify-between border-b px-4 py-3"><h2 className="text-lg font-bold first-letter:uppercase">{mesLargo(primero)}</h2><div className="flex gap-1.5"><Boton tamano="sm" className="h-9" onClick={() => { setMes(h.slice(0, 7)); setElegido(h); }}>Hoy</Boton><Boton tamano="icono" aria-label="Mes anterior" onClick={() => mover(-1)}><ChevronLeft /></Boton><Boton tamano="icono" aria-label="Mes siguiente" onClick={() => mover(1)}><ChevronRight /></Boton></div></header>
      <div className="grid grid-cols-7 border-b bg-hundido/50 text-center text-sm font-semibold text-suave">{['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'].map((d) => <span key={d} className="py-2">{d}</span>)}</div>
      <div className="grid grid-cols-7">{dias.map((d) => { const l = de(d); return <div key={d} onClick={() => setElegido(d)} className={cn('min-h-14 min-w-0 cursor-pointer border-r border-b p-1.5 nth-[7n]:border-r-0 md:min-h-28', d.slice(0, 7) !== mes && 'bg-hundido/40 text-suave', d === elegido && 'max-md:bg-acento/8')}><button type="button" aria-label={`${diaLargo(d)}, ${l.length} registros`} className={cn('cifras grid size-7 place-items-center rounded-full text-sm font-semibold max-md:mx-auto', d === h && 'bg-acento text-sobre-acento')}>{Number(d.slice(8))}</button><div className="mt-1 hidden gap-1 md:grid">{l.slice(0, 3).map((e) => <Ficha key={e.id} e={e} />)}{l.length > 3 && <span className="px-1.5 text-xs font-semibold text-suave">{l.length - 3} más</span>}</div><div className="mt-1 flex justify-center gap-0.5 md:hidden">{l.slice(0, 4).map((e) => <i key={e.id} className="size-1.5 rounded-full bg-acento" />)}</div></div>; })}</div>
    </Tarjeta>
      <Tarjeta className="p-4"><h3 className="mb-3 font-semibold first-letter:uppercase">{diaLargo(elegido)}</h3>{de(elegido).length ? <ul className="grid gap-1">{de(elegido).map((e) => <li key={e.id}><Link href={e.ruta ?? '#'} className="flex items-center gap-3 rounded-lg p-2 hover:bg-hundido"><i className={cn('h-9 w-1 rounded-full', { neutro: 'bg-suave', acento: 'bg-acento', bien: 'bg-bien', ojo: 'bg-ojo', mal: 'bg-mal', info: 'bg-info' }[e.tono ?? 'acento'])} /><span className="min-w-0"><span className="block truncate font-semibold">{e.titulo}</span>{e.detalle && <span className="block truncate text-sm text-suave">{e.detalle}</span>}</span></Link></li>)}</ul> : <p className="text-suave">Sin registros este día.</p>}</Tarjeta></div>
  );
}
