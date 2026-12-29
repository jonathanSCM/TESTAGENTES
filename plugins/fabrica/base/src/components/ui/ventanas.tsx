'use client';
import { X, type LucideIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { AlertDialog, Dialog, DropdownMenu, Tabs } from 'radix-ui';
import { useState, useTransition, type ReactNode } from 'react';
import { toast } from 'sonner';
import type { Resultado } from '@/lib/accion';
import { cn } from '@/lib/utils';
import { Boton } from './basicos';

const telon = 'fixed inset-0 z-50 animate-entrar bg-black/45 backdrop-blur-[2px]';
interface Props { abierta: boolean; alCambiar: (a: boolean) => void; titulo: string; detalle?: string; children: ReactNode; ancha?: boolean }
const Cabeza = ({ titulo, detalle }: { titulo: string; detalle?: string }) => <header className="flex items-start justify-between gap-4 border-b px-5 py-4"><div><Dialog.Title className="text-lg font-bold">{titulo}</Dialog.Title><Dialog.Description className={cn('text-sm text-suave', !detalle && 'sr-only')}>{detalle ?? titulo}</Dialog.Description></div><Dialog.Close aria-label="Cerrar" className="-mr-1.5 grid size-9 shrink-0 place-items-center rounded-md text-suave hover:bg-hundido hover:text-tinta"><X className="size-5" /></Dialog.Close></header>;
/** Ventana centrada; en celular sube desde abajo. */
export const Ventana = ({ abierta, alCambiar, titulo, detalle, children, ancha }: Props) => <Dialog.Root open={abierta} onOpenChange={alCambiar}><Dialog.Portal><Dialog.Overlay className={telon} /><Dialog.Content className={cn('fixed inset-x-0 bottom-0 z-50 flex max-h-[92dvh] animate-subir flex-col rounded-t-2xl border bg-panel shadow-2xl outline-none sm:inset-0 sm:m-auto sm:h-fit sm:max-h-[88dvh] sm:rounded-xl', ancha ? 'sm:max-w-3xl' : 'sm:max-w-lg')}><Cabeza titulo={titulo} detalle={detalle} /><div className="overflow-y-auto p-5">{children}</div></Dialog.Content></Dialog.Portal></Dialog.Root>;
/** Panel lateral, para ver o editar sin perder la lista. */
export const Cajon = ({ abierta, alCambiar, titulo, detalle, children, ancha }: Props) => <Dialog.Root open={abierta} onOpenChange={alCambiar}><Dialog.Portal><Dialog.Overlay className={telon} /><Dialog.Content className={cn('fixed inset-y-0 right-0 z-50 flex w-full animate-lado flex-col border-l bg-panel shadow-2xl outline-none', ancha ? 'sm:max-w-2xl' : 'sm:max-w-md')}><Cabeza titulo={titulo} detalle={detalle} /><div className="flex-1 overflow-y-auto p-5">{children}</div></Dialog.Content></Dialog.Portal></Dialog.Root>;

/** Ejecuta una acción sin formulario (un botón) y avisa el resultado. */
export function useAccion() {
  const [ocupado, iniciar] = useTransition(); const router = useRouter();
  const correr = <T,>(fn: () => Promise<Resultado<T>>, alTerminar?: (datos: T) => void) => iniciar(async () => {
    const r = await fn().catch(() => ({ ok: false as const, error: 'No hay conexión. Intenta de nuevo.' }));
    if (r.ok) { if (r.mensaje) toast.success(r.mensaje); alTerminar?.(r.datos); router.refresh(); } else toast.error(r.error);
  });
  return { ocupado, correr };
}
/** Solo para lo que no se puede deshacer. Di qué se pierde. */
export function Confirmar({ titulo, texto, boton, accion, alTerminar, children }: { titulo: string; texto: string; boton: string; accion: () => Promise<Resultado>; alTerminar?: () => void; children: ReactNode }) {
  const [abierta, setAbierta] = useState(false); const { ocupado, correr } = useAccion();
  return <AlertDialog.Root open={abierta} onOpenChange={setAbierta}><AlertDialog.Trigger asChild>{children}</AlertDialog.Trigger><AlertDialog.Portal><AlertDialog.Overlay className={telon} /><AlertDialog.Content className="fixed inset-x-4 top-1/2 z-50 mx-auto max-w-md -translate-y-1/2 animate-entrar rounded-xl border bg-panel p-6 shadow-2xl"><AlertDialog.Title className="text-lg font-bold">{titulo}</AlertDialog.Title><AlertDialog.Description className="mt-2 text-suave">{texto}</AlertDialog.Description><div className="mt-6 flex justify-end gap-2"><AlertDialog.Cancel asChild><Boton>Volver</Boton></AlertDialog.Cancel><Boton tipo="peligro" disabled={ocupado} onClick={() => correr(accion, () => { setAbierta(false); alTerminar?.(); })}>{ocupado ? 'Un momento…' : boton}</Boton></div></AlertDialog.Content></AlertDialog.Portal></AlertDialog.Root>;
}
export interface OpcionMenu { texto: string; icono?: LucideIcon; alElegir: () => void; peligro?: boolean }
export const Menu = ({ opciones, children, cabeza }: { opciones: (OpcionMenu | false | undefined | null)[]; children: ReactNode; cabeza?: ReactNode }) => <DropdownMenu.Root><DropdownMenu.Trigger asChild>{children}</DropdownMenu.Trigger><DropdownMenu.Portal><DropdownMenu.Content align="end" sideOffset={6} className="z-60 min-w-48 animate-entrar rounded-lg border bg-panel p-1 shadow-lg">{cabeza}{opciones.map((o) => o && <DropdownMenu.Item key={o.texto} onSelect={o.alElegir} className={cn('flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 font-medium outline-none select-none data-highlighted:bg-hundido', o.peligro && 'text-mal')}>{o.icono && <o.icono className="size-4 opacity-75" />}{o.texto}</DropdownMenu.Item>)}</DropdownMenu.Content></DropdownMenu.Portal></DropdownMenu.Root>;
export const Pestanas = ({ pestanas, inicial }: { pestanas: { id: string; titulo: string; cuenta?: number; contenido: ReactNode }[]; inicial?: string }) => <Tabs.Root defaultValue={inicial ?? pestanas[0].id}><Tabs.List data-no-imprimir className="mb-5 flex gap-6 overflow-x-auto border-b">{pestanas.map((p) => <Tabs.Trigger key={p.id} value={p.id} className="-mb-px flex items-center gap-2 border-b-2 border-transparent pb-2.5 font-semibold whitespace-nowrap text-suave hover:text-tinta data-[state=active]:border-acento data-[state=active]:text-tinta">{p.titulo}{p.cuenta !== undefined && <span className="cifras rounded-full bg-hundido px-2 text-xs">{p.cuenta}</span>}</Tabs.Trigger>)}</Tabs.List>{pestanas.map((p) => <Tabs.Content key={p.id} value={p.id} className="outline-none">{p.contenido}</Tabs.Content>)}</Tabs.Root>;
