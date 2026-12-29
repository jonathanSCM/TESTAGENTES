'use client';
import { Command } from 'cmdk';
import { CornerDownLeft, Ellipsis, LogOut, Moon, Search, Sun, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import { Dialog } from 'radix-ui';
import { useEffect, useState, type ReactNode } from 'react';
import { buscarTodo, salir, type Hallazgo } from '@/modulos/general';
import { cn, iniciales } from '@/lib/utils';
import { MARCA } from '@/marca';
import { NAVEGACION, ROLES, type Rol } from '@/navegacion';
import { Menu } from '../ui/ventanas';

interface Datos { nombre: string; correo: string; rol: Rol; empresa: string }
const activa = (ruta: string, aqui: string) => (ruta === '/' ? aqui === '/' : aqui === ruta || aqui.startsWith(`${ruta}/`));

export function Marco({ sesion, children }: { sesion: Datos; children: ReactNode }) {
  const aqui = usePathname(); const [buscando, setBuscando] = useState(false); const [mas, setMas] = useState(false);
  const grupos = NAVEGACION.map((g) => ({ ...g, enlaces: g.enlaces.filter((e) => !e.roles || e.roles.includes(sesion.rol)) })).filter((g) => g.enlaces.length); const todos = grupos.flatMap((g) => g.enlaces);
  const abajo = todos.filter((e) => e.movil).slice(0, 4); const resto = todos.filter((e) => !abajo.includes(e));
  useEffect(() => { const t = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setBuscando((b) => !b); } }; window.addEventListener('keydown', t); return () => window.removeEventListener('keydown', t); }, []);
  const [previa, setPrevia] = useState(aqui); if (previa !== aqui) { setPrevia(aqui); setMas(false); }
  const Logo = <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-destello text-[#14101a]"><MARCA.icono className="size-5" strokeWidth={2.25} /></span>;
  return (
    <div className="min-h-dvh lg:pl-64 print:pl-0">
      <aside data-no-imprimir className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-transparent bg-barra text-barra-tinta lg:flex">
        <Link href="/" className="flex items-center gap-3 px-5 pt-5 pb-4">{Logo}<span className="min-w-0"><span className="block truncate font-titulo text-lg leading-tight font-bold">{MARCA.nombre}</span><span className="block truncate text-sm text-barra-suave">{sesion.empresa}</span></span></Link>
        <button type="button" onClick={() => setBuscando(true)} className="mx-3 mb-3 flex h-10 items-center gap-2.5 rounded-lg bg-barra-activa/60 px-3 text-sm text-barra-suave hover:bg-barra-activa hover:text-barra-tinta"><Search className="size-4" />Buscar<kbd className="ml-auto font-sans text-xs opacity-70">Ctrl K</kbd></button>
        <nav className="flex-1 overflow-y-auto px-3 pb-4">{grupos.map((g, i) => <div key={g.grupo ?? i} className={cn(i > 0 && 'mt-6')}>{g.grupo && <p className="mb-1.5 px-3 text-sm text-barra-suave">{g.grupo}</p>}<ul className="grid gap-0.5">{g.enlaces.map((e) => { const a = activa(e.ruta, aqui); return <li key={e.ruta}><Link href={e.ruta} aria-current={a ? 'page' : undefined} className={cn('flex h-10 items-center gap-3 rounded-lg px-3 font-medium transition-colors', a ? 'bg-barra-activa text-barra-tinta' : 'text-barra-suave hover:bg-barra-activa/50 hover:text-barra-tinta')}><e.icono className="size-[1.125rem]" strokeWidth={a ? 2.4 : 2} />{e.titulo}</Link></li>; })}</ul></div>)}</nav>
        <Cuenta sesion={sesion} />
      </aside>
      <header data-no-imprimir className="sticky top-0 z-20 flex h-14 items-center gap-3 bg-barra px-4 text-barra-tinta lg:hidden"><Link href="/" className="flex min-w-0 flex-1 items-center gap-2.5">{Logo}<span className="truncate font-titulo text-lg font-bold">{MARCA.nombre}</span></Link><button type="button" aria-label="Buscar" onClick={() => setBuscando(true)} className="grid size-10 place-items-center rounded-lg hover:bg-barra-activa"><Search className="size-5" /></button></header>
      <main className="mx-auto max-w-7xl px-4 pt-6 pb-28 sm:px-6 lg:px-8 lg:pt-8 lg:pb-12">{children}</main>
      <nav data-no-imprimir aria-label="Principal" className="fixed inset-x-0 bottom-0 z-30 flex border-t bg-panel pb-[env(safe-area-inset-bottom)] lg:hidden">{abajo.map((e) => { const a = activa(e.ruta, aqui); return <Link key={e.ruta} href={e.ruta} aria-current={a ? 'page' : undefined} className={cn('flex h-16 flex-1 flex-col items-center justify-center gap-1 text-xs font-semibold', a ? 'text-acento' : 'text-suave')}><e.icono className="size-[1.375rem]" strokeWidth={a ? 2.5 : 2} />{e.titulo}</Link>; })}<button type="button" onClick={() => setMas(true)} className="flex h-16 flex-1 flex-col items-center justify-center gap-1 text-xs font-semibold text-suave"><Ellipsis className="size-[1.375rem]" />Más</button></nav>
      <Dialog.Root open={mas} onOpenChange={setMas}><Dialog.Portal><Dialog.Overlay className="fixed inset-0 z-40 animate-entrar bg-black/45" /><Dialog.Content aria-describedby={undefined} className="fixed inset-x-0 bottom-0 z-50 animate-subir rounded-t-2xl bg-barra p-3 pb-[max(1rem,env(safe-area-inset-bottom))] text-barra-tinta outline-none"><div className="flex items-center justify-between px-3 py-1"><Dialog.Title className="font-bold">{sesion.empresa}</Dialog.Title><Dialog.Close aria-label="Cerrar" className="grid size-10 place-items-center"><X className="size-5" /></Dialog.Close></div>{resto.map((e) => <Link key={e.ruta} href={e.ruta} className="flex h-12 items-center gap-3 rounded-lg px-3 font-medium active:bg-barra-activa"><e.icono className="size-5 text-barra-suave" />{e.titulo}</Link>)}<Cuenta sesion={sesion} /></Dialog.Content></Dialog.Portal></Dialog.Root>
      <Buscador abierto={buscando} alCambiar={setBuscando} enlaces={todos} />
    </div>
  );
}
function Cuenta({ sesion }: { sesion: Datos }) {
  const { resolvedTheme, setTheme } = useTheme(); const oscuro = resolvedTheme === 'dark';
  return <div className="border-t border-barra-activa p-3"><Menu cabeza={<div className="border-b px-2.5 pt-1.5 pb-2.5 mb-1"><p className="font-semibold">{sesion.nombre}</p><p className="text-sm text-suave">{sesion.correo}</p></div>} opciones={[{ texto: oscuro ? 'Modo claro' : 'Modo oscuro', icono: oscuro ? Sun : Moon, alElegir: () => setTheme(oscuro ? 'light' : 'dark') }, { texto: 'Cerrar sesión', icono: LogOut, alElegir: () => void salir() }]}><button type="button" className="flex w-full items-center gap-3 rounded-lg p-2 text-left hover:bg-barra-activa"><span className="grid size-9 shrink-0 place-items-center rounded-full bg-barra-activa text-xs font-bold">{iniciales(sesion.nombre)}</span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{sesion.nombre}</span><span className="block text-sm text-barra-suave">{ROLES[sesion.rol]}</span></span><Ellipsis className="size-4 text-barra-suave" /></button></Menu></div>;
}
function Buscador({ abierto, alCambiar, enlaces }: { abierto: boolean; alCambiar: (a: boolean) => void; enlaces: { titulo: string; ruta: string; icono: typeof Search }[] }) {
  const router = useRouter(); const [q, setQ] = useState(''); const [r, setR] = useState<Hallazgo[]>([]);
  useEffect(() => { if (q.trim().length < 2) return; let vale = true; const t = setTimeout(() => void buscarTodo(q).then((x) => vale && setR(x), () => {}), 180); return () => { vale = false; clearTimeout(t); }; }, [q]);
  const ir = (ruta: string) => { alCambiar(false); setQ(''); router.push(ruta); }; const hallados = q.trim().length < 2 ? [] : r;
  const item = 'flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 data-[selected=true]:bg-hundido';
  return <Dialog.Root open={abierto} onOpenChange={alCambiar}><Dialog.Portal><Dialog.Overlay className="fixed inset-0 z-50 animate-entrar bg-black/45 backdrop-blur-[2px]" /><Dialog.Content aria-describedby={undefined} className="fixed inset-x-3 top-[10vh] z-50 mx-auto max-w-xl animate-entrar overflow-hidden rounded-xl border bg-panel shadow-2xl"><Dialog.Title className="sr-only">Buscar en el sistema</Dialog.Title><Command shouldFilter={false} loop><div className="flex items-center gap-3 border-b px-4"><Search className="size-5 text-suave" /><Command.Input value={q} onValueChange={setQ} placeholder="Busca una persona, un registro o una pantalla" className="h-14 w-full bg-transparent text-base outline-none placeholder:text-suave" /></div><Command.List className="max-h-[50vh] overflow-y-auto p-2"><Command.Empty className="py-8 text-center text-suave">Nada coincide con “{q}”.</Command.Empty>
    {hallados.map((h) => <Command.Item key={h.ruta} value={h.ruta} onSelect={() => ir(h.ruta)} className={item}><span className="min-w-0 flex-1"><span className="block truncate font-semibold">{h.titulo}</span><span className="block truncate text-sm text-suave">{h.detalle}</span></span><span className="text-sm text-suave">{h.tipo}</span></Command.Item>)}
    {enlaces.filter((e) => e.titulo.toLowerCase().includes(q.trim().toLowerCase())).map((e) => <Command.Item key={e.ruta} value={`ir ${e.ruta}`} onSelect={() => ir(e.ruta)} className={item}><e.icono className="size-4 text-suave" /><span className="flex-1 font-medium">{e.titulo}</span><CornerDownLeft className="size-4 text-suave opacity-60" /></Command.Item>)}
  </Command.List></Command></Dialog.Content></Dialog.Portal></Dialog.Root>;
}
