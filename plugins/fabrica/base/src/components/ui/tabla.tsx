'use client';
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Download, Search, SearchX } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useMemo, useState, type ReactNode } from 'react';
import { cn, plano } from '@/lib/utils';
import { Boton, Tarjeta, Vacio } from './basicos';

export interface Columna<T> { titulo: string; celda: (f: T) => ReactNode; /** Valor para ordenar, buscar y exportar. */ valor?: (f: T) => string | number; numero?: boolean; /** Solo se ve en pantallas grandes. */ secundaria?: boolean }
export interface Filtro<T> { id: string; texto: string; pasa: (f: T) => boolean }
/**
 * Lista completa: busca, filtra, ordena, pagina, exporta y en celular se vuelve tarjetas.
 * La primera columna es el título de la tarjeta en celular.
 */
export function Tabla<T extends { id: string }>({ filas, columnas, ruta, alTocar, filtros, filtroInicial, acciones, vacio, buscar = 'Buscar', exportar, porPagina = 25, orden }: { filas: T[]; columnas: Columna<T>[]; ruta?: (f: T) => string; alTocar?: (f: T) => void; filtros?: Filtro<T>[]; filtroInicial?: string; acciones?: (f: T) => ReactNode; vacio: ReactNode; buscar?: string | false; exportar?: string; porPagina?: number; orden?: [number, 1 | -1] }) {
  const router = useRouter(); const [q, setQ] = useState(''); const [filtro, setFiltro] = useState(filtroInicial ?? filtros?.[0]?.id); const [por, setPor] = useState(orden); const [pag, setPag] = useState(0);
  const lista = useMemo(() => {
    const f = filtros?.find((x) => x.id === filtro); const t = plano(q.trim());
    const r = filas.filter((x) => (!f || f.pasa(x)) && (!t || plano(columnas.map((c) => c.valor?.(x) ?? '').join(' ')).includes(t))); const v = por && columnas[por[0]]?.valor;
    return v ? [...r].sort((a, b) => { const x = v(a), y = v(b); return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'es')) * por[1]; }) : r;
  }, [filas, columnas, filtros, filtro, q, por]);
  if (!filas.length) return <Tarjeta>{vacio}</Tarjeta>;
  const total = Math.ceil(lista.length / porPagina); const p = Math.min(pag, Math.max(0, total - 1)); const visibles = lista.slice(p * porPagina, (p + 1) * porPagina);
  const ir = (f: T) => (alTocar ? alTocar(f) : ruta && router.push(ruta(f))); const toca = !!(alTocar || ruta);
  const bajar = () => { const cols = columnas.filter((c) => c.valor); const s = (x: unknown) => `"${String(x).replace(/^([=+\-@])/, "'$1").replaceAll('"', '""')}"`; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff', [cols.map((c) => s(c.titulo)), ...lista.map((f) => cols.map((c) => { const v = c.valor!(f); return typeof v === 'number' ? String(v).replace('.', ',') : s(v); }))].map((l) => l.join(';')).join('\r\n')], { type: 'text/csv' })); a.download = `${exportar}.csv`; a.click(); URL.revokeObjectURL(a.href); };
  return (
    <div className="grid gap-3">
      <div data-no-imprimir className="flex flex-wrap items-center gap-2">
        {buscar && <div className="relative w-full sm:w-72"><Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-suave" /><input type="search" aria-label={buscar} placeholder={buscar} value={q} onChange={(e) => { setQ(e.target.value); setPag(0); }} className="h-10 w-full rounded-lg border border-tinta/20 bg-panel pr-3 pl-9 text-base shadow-xs placeholder:text-suave/80 focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-acento sm:text-[0.9375rem]" /></div>}
        {filtros && <div className="-mx-4 flex w-[calc(100%+2rem)] gap-1.5 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:w-auto sm:px-0">{filtros.map((f) => { const n = filas.filter(f.pasa).length; return <button key={f.id} type="button" aria-pressed={f.id === filtro} onClick={() => { setFiltro(f.id); setPag(0); }} className={cn('flex h-9 items-center gap-1.5 rounded-full border px-3 text-sm font-semibold whitespace-nowrap transition-colors', f.id === filtro ? 'border-tinta bg-tinta text-panel' : 'bg-panel text-suave hover:text-tinta')}>{f.texto}<span className="cifras opacity-65">{n}</span></button>; })}</div>}
        {exportar && <Boton tipo="fantasma" tamano="sm" onClick={bajar} className="ml-auto max-sm:hidden"><Download />Exportar</Boton>}
      </div>
      <Tarjeta className="overflow-hidden">
        {!visibles.length ? <Vacio icono={SearchX} titulo="Nada coincide" texto="Prueba con otra palabra o cambia el filtro." /> : <>
          <table className="hidden w-full md:table">
            <thead><tr className="border-b bg-hundido/50 text-left text-sm text-suave">{columnas.map((c, i) => <th key={c.titulo} aria-sort={por?.[0] === i ? (por[1] === 1 ? 'ascending' : 'descending') : undefined} className={cn('px-4 py-2.5 font-semibold first:pl-5', c.numero && 'text-right', c.secundaria && 'max-lg:hidden')}>{c.valor ? <button type="button" onClick={() => setPor(por?.[0] === i ? [i, por[1] === 1 ? -1 : 1] : [i, 1])} className="inline-flex items-center gap-1 hover:text-tinta">{c.titulo}{por?.[0] === i && (por[1] === 1 ? <ArrowUp className="size-3.5" /> : <ArrowDown className="size-3.5" />)}</button> : c.titulo}</th>)}{acciones && <th className="w-0"><span className="sr-only">Acciones</span></th>}</tr></thead>
            <tbody>{visibles.map((f) => <tr key={f.id} tabIndex={toca ? 0 : undefined} onClick={() => ir(f)} onKeyDown={(e) => { if (e.key === 'Enter' && e.target === e.currentTarget) ir(f); }} className={cn('border-b last:border-0', toca && 'cursor-pointer hover:bg-hundido/60 focus-visible:-outline-offset-2')}>{columnas.map((c) => <td key={c.titulo} className={cn('px-4 py-3 first:pl-5', c.numero && 'cifras text-right', c.secundaria && 'max-lg:hidden')}>{c.celda(f)}</td>)}{acciones && <td className="py-2 pr-3 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>{acciones(f)}</td>}</tr>)}</tbody>
          </table>
          <ul className="divide-y md:hidden">{visibles.map((f) => <li key={f.id} className="flex items-start gap-2 p-4 active:bg-hundido" onClick={() => ir(f)}><div className="min-w-0 flex-1"><div className="font-semibold">{columnas[0].celda(f)}</div><dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm">{columnas.slice(1).filter((c) => !c.secundaria && c.valor?.(f) !== '').map((c) => <div key={c.titulo} className="min-w-0"><dt className="text-suave">{c.titulo}</dt><dd className="cifras break-words">{c.celda(f)}</dd></div>)}</dl></div>{acciones && <div onClick={(e) => e.stopPropagation()}>{acciones(f)}</div>}</li>)}</ul>
        </>}
      </Tarjeta>
      {total > 1 && <div data-no-imprimir className="flex items-center justify-between text-sm text-suave"><span className="cifras">{p * porPagina + 1} a {Math.min((p + 1) * porPagina, lista.length)} de {lista.length}</span><div className="flex gap-1.5"><Boton tamano="icono" aria-label="Página anterior" disabled={!p} onClick={() => setPag(p - 1)}><ChevronLeft /></Boton><Boton tamano="icono" aria-label="Página siguiente" disabled={p >= total - 1} onClick={() => setPag(p + 1)}><ChevronRight /></Boton></div></div>}
    </div>
  );
}
