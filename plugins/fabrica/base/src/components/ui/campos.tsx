'use client';
import { Check, ChevronDown, Minus, Plus, Search } from 'lucide-react';
import { Popover, Select, Switch } from 'radix-ui';
import { createContext, useContext, useId, useMemo, useState, type ComponentProps, type ReactNode } from 'react';
import { MONEDA } from '@/lib/dinero';
import { cn, plano } from '@/lib/utils';

export const Errores = createContext<Record<string, string>>({});
const Actual = createContext<{ id: string; nombre: string; error?: string } | null>(null);
const useCampo = () => { const c = useContext(Actual); return c ? { id: c.id, name: c.nombre, 'aria-invalid': c.error ? true : undefined, 'aria-describedby': c.error ? `${c.id}-e` : undefined } : {}; };
const caja = 'w-full rounded-lg border border-tinta/20 bg-panel px-3 text-base sm:text-[0.9375rem] shadow-xs transition-colors placeholder:text-suave/70 hover:border-tinta/35 focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-acento aria-invalid:border-mal disabled:bg-hundido disabled:text-suave';

/** Etiqueta, ayuda y error. El `nombre` es el del dato en la acción. */
export function Campo({ nombre, etiqueta, ayuda, className, children }: { nombre: string; etiqueta: ReactNode; ayuda?: ReactNode; className?: string; children: ReactNode }) {
  const id = useId(); const error = useContext(Errores)[nombre];
  return <div className={cn('grid content-start gap-1.5', className)}><label htmlFor={id} className="text-sm font-semibold">{etiqueta}</label><Actual value={{ id, nombre, error }}>{children}</Actual>{error ? <p id={`${id}-e`} role="alert" className="text-sm font-medium text-mal">{error}</p> : ayuda && <p className="text-sm text-suave">{ayuda}</p>}</div>;
}
export const Entrada = ({ className, ...p }: ComponentProps<'input'>) => <input {...useCampo()} className={cn(caja, 'h-11 sm:h-10', className)} {...p} />;
export const Area = ({ className, ...p }: ComponentProps<'textarea'>) => <textarea {...useCampo()} rows={3} className={cn(caja, 'py-2.5', className)} {...p} />;
export const EntradaMonto = (p: ComponentProps<'input'>) => <div className="relative"><span className="pointer-events-none absolute inset-y-0 left-3 grid place-items-center text-sm text-suave">{MONEDA.simbolo}</span><Entrada inputMode="decimal" placeholder="0,00" autoComplete="off" {...p} className={cn('cifras pl-9', p.className)} /></div>;

export interface Opcion { valor: string; texto: string; detalle?: string }
export function Selector({ opciones, defaultValue, value, onChange, placeholder = 'Elegir', className, compacto }: { opciones: Opcion[]; defaultValue?: string; value?: string; onChange?: (v: string) => void; placeholder?: string; className?: string; compacto?: boolean }) {
  const { name, id, ...c } = useCampo() as { name?: string; id?: string };
  return (
    <Select.Root name={name} defaultValue={defaultValue} value={value} onValueChange={onChange}>
      <Select.Trigger id={id} {...c} className={cn(caja, 'flex items-center justify-between gap-2 text-left data-placeholder:text-suave', compacto ? 'h-9 w-auto' : 'h-11 sm:h-10', className)}><Select.Value placeholder={placeholder} /><ChevronDown className="size-4 shrink-0 text-suave" /></Select.Trigger>
      <Select.Portal><Select.Content position="popper" sideOffset={4} className="z-60 max-h-72 min-w-(--radix-select-trigger-width) animate-entrar overflow-hidden rounded-lg border bg-panel p-1 shadow-lg"><Select.Viewport>
        {opciones.map((o) => <Select.Item key={o.valor} value={o.valor} className="flex cursor-pointer items-center justify-between gap-3 rounded-md px-2.5 py-2 outline-none select-none data-highlighted:bg-hundido"><Select.ItemText>{o.texto}</Select.ItemText><Select.ItemIndicator><Check className="size-4 text-acento" /></Select.ItemIndicator></Select.Item>)}
      </Select.Viewport></Select.Content></Select.Portal>
    </Select.Root>
  );
}
/** Para listas largas: se escribe y filtra. `alCrear` ofrece agregar lo que no existe. */
export function Buscable({ opciones, defaultValue = '', value, onChange, placeholder = 'Buscar y elegir', alCrear, vacio = 'Sin resultados' }: { opciones: Opcion[]; defaultValue?: string; value?: string; onChange?: (v: string) => void; placeholder?: string; alCrear?: (texto: string) => void; vacio?: string }) {
  const { name, id, ...c } = useCampo() as { name?: string; id?: string };
  const [abierto, setAbierto] = useState(false); const [propio, setPropio] = useState(defaultValue); const [q, setQ] = useState(''); const [foco, setFoco] = useState(0);
  const v = value ?? propio; const elegida = opciones.find((o) => o.valor === v);
  const lista = useMemo(() => opciones.filter((o) => plano(`${o.texto} ${o.detalle ?? ''}`).includes(plano(q))).slice(0, 50), [opciones, q]);
  const elegir = (x: string) => { setPropio(x); onChange?.(x); setAbierto(false); setQ(''); };
  return (
    <Popover.Root open={abierto} onOpenChange={(a) => { setAbierto(a); setFoco(0); }}>
      {name && <input type="hidden" name={name} value={v} />}
      <Popover.Trigger id={id} {...c} className={cn(caja, 'flex h-11 items-center justify-between gap-2 text-left sm:h-10')}><span className={cn('truncate', !elegida && 'text-suave')}>{elegida?.texto ?? placeholder}</span><ChevronDown className="size-4 shrink-0 text-suave" /></Popover.Trigger>
      <Popover.Portal><Popover.Content align="start" sideOffset={4} className="z-60 w-(--radix-popover-trigger-width) min-w-64 animate-entrar rounded-lg border bg-panel shadow-lg">
        <div className="flex items-center gap-2 border-b px-3"><Search className="size-4 text-suave" /><input autoFocus aria-label="Buscar" value={q} onChange={(e) => { setQ(e.target.value); setFoco(0); }} placeholder="Escribe para buscar" className="h-11 w-full bg-transparent text-base outline-none sm:text-sm"
          onKeyDown={(e) => { if (e.key === 'ArrowDown') { e.preventDefault(); setFoco((f) => Math.min(f + 1, lista.length - 1)); } if (e.key === 'ArrowUp') { e.preventDefault(); setFoco((f) => Math.max(f - 1, 0)); } if (e.key === 'Enter') { e.preventDefault(); if (lista[foco]) elegir(lista[foco].valor); } }} /></div>
        <div role="listbox" className="max-h-64 overflow-y-auto p-1">
          {lista.map((o, i) => <button key={o.valor} type="button" role="option" aria-selected={o.valor === v} onClick={() => elegir(o.valor)} onMouseMove={() => setFoco(i)} className={cn('flex w-full items-center justify-between gap-3 rounded-md px-2.5 py-2 text-left', i === foco && 'bg-hundido')}><span className="min-w-0"><span className="block truncate">{o.texto}</span>{o.detalle && <span className="block truncate text-sm text-suave">{o.detalle}</span>}</span>{o.valor === v && <Check className="size-4 shrink-0 text-acento" />}</button>)}
          {!lista.length && <p className="px-3 py-4 text-center text-sm text-suave">{vacio}</p>}
          {alCrear && q.trim() && <button type="button" onClick={() => { alCrear(q.trim()); setAbierto(false); setQ(''); }} className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left font-semibold text-acento hover:bg-hundido"><Plus className="size-4" />Crear “{q.trim()}”</button>}
        </div>
      </Popover.Content></Popover.Portal>
    </Popover.Root>
  );
}
/** Contador con botones grandes, para usar con el pulgar. */
export function Cantidad({ value, onChange, min = 0, max = 1_000_000, etiqueta, className }: { value: number; onChange: (n: number) => void; min?: number; max?: number; etiqueta: string; className?: string }) {
  const poner = (n: number) => onChange(Math.max(min, Math.min(max, Number.isFinite(n) ? Math.trunc(n) : min)));
  const b = 'grid size-10 shrink-0 place-items-center text-suave hover:bg-hundido hover:text-tinta disabled:opacity-35';
  return <div className={cn('inline-flex h-10 items-center overflow-hidden rounded-lg border border-tinta/20 bg-panel shadow-xs focus-within:outline-2 focus-within:outline-acento', className)}><button type="button" aria-label={`Quitar uno de ${etiqueta}`} disabled={value <= min} onClick={() => poner(value - 1)} className={b}><Minus className="size-4" /></button><input aria-label={etiqueta} inputMode="numeric" value={value} onFocus={(e) => e.target.select()} onChange={(e) => poner(Number(e.target.value.replace(/\D/g, '')))} className="cifras h-full w-14 min-w-0 flex-1 bg-transparent text-center font-semibold outline-none" /><button type="button" aria-label={`Agregar uno de ${etiqueta}`} disabled={value >= max} onClick={() => poner(value + 1)} className={b}><Plus className="size-4" /></button></div>;
}
export const Interruptor = ({ etiqueta, nombre, detalle, ...p }: { etiqueta: string; nombre?: string; detalle?: string } & Omit<ComponentProps<typeof Switch.Root>, 'name'>) => <label className="flex cursor-pointer items-center justify-between gap-4"><span><span className="block font-semibold">{etiqueta}</span>{detalle && <span className="text-sm text-suave">{detalle}</span>}</span><Switch.Root name={nombre} className="h-6 w-11 shrink-0 rounded-full bg-tinta/25 p-0.5 transition-colors data-[state=checked]:bg-acento" {...p}><Switch.Thumb className="block size-5 rounded-full bg-white shadow transition-transform data-[state=checked]:translate-x-5" /></Switch.Root></label>;
