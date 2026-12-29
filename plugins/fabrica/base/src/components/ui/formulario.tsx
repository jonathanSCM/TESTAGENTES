'use client';
import { LoaderCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useRef, useState, useTransition, type ReactNode } from 'react';
import { toast } from 'sonner';
import type { Resultado } from '@/lib/accion';
import { cn } from '@/lib/utils';
import { Boton } from './basicos';
import { Errores } from './campos';

/**
 * Formulario conectado a una acción de servidor: espera, errores por campo, aviso y refresco.
 * `extra` agrega datos que no se escriben (ids, listas). `volverA` navega al terminar.
 */
export function Formulario<E, S>({ accion, extra, boton = 'Guardar', alTerminar, volverA, cancelar, pie = true, botonAncho, className, children }: { accion: (e: E) => Promise<Resultado<S>>; extra?: Partial<E> | (() => Partial<E>); boton?: string; alTerminar?: (datos: S) => void; volverA?: string | ((datos: S) => string); cancelar?: () => void; pie?: boolean; botonAncho?: boolean; className?: string; children: ReactNode }) {
  const [errores, setErrores] = useState<Record<string, string>>({}); const [general, setGeneral] = useState(''); const [ocupado, iniciar] = useTransition(); const router = useRouter(); const ref = useRef<HTMLFormElement>(null);
  const enviar = (f: FormData) => iniciar(async () => {
    const e = { ...Object.fromEntries(f), ...(typeof extra === 'function' ? extra() : extra) } as E;
    const r = await accion(e).catch(() => ({ ok: false as const, error: 'No hay conexión. Lo que escribiste sigue aquí; intenta de nuevo.', campos: undefined }));
    if (r.ok) { setErrores({}); setGeneral(''); if (r.mensaje) toast.success(r.mensaje); alTerminar?.(r.datos); if (volverA) router.push(typeof volverA === 'function' ? volverA(r.datos) : volverA); router.refresh(); return; }
    setErrores(r.campos ?? {}); setGeneral(r.error);
    requestAnimationFrame(() => ref.current?.querySelector<HTMLElement>('[aria-invalid]')?.focus());
  });
  return (
    <form ref={ref} noValidate onSubmit={(e) => { e.preventDefault(); if (!ocupado) enviar(new FormData(e.currentTarget)); }}>
      <Errores value={errores}><div className={cn('grid gap-4', className)}>{children}</div></Errores>
      {general && <p role="alert" className="mt-4 rounded-lg bg-mal/10 px-3 py-2.5 font-medium text-mal">{general}</p>}
      {pie && <div className="mt-6 flex justify-end gap-2">{cancelar && <Boton onClick={cancelar}>Cancelar</Boton>}<Boton type="submit" tipo="principal" disabled={ocupado} className={cn('min-w-28 max-sm:flex-1', botonAncho && 'flex-1')}>{ocupado && <LoaderCircle className="animate-spin" />}{boton}</Boton></div>}
    </form>
  );
}
