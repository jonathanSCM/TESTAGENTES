'use client';
import { Camera, Eraser, LoaderCircle, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Boton } from './basicos';

/** Firma con el dedo. Devuelve una imagen PNG, o '' si está vacía. */
export function Firma({ onChange, etiqueta = 'Firma aquí' }: { onChange: (png: string) => void; etiqueta?: string }) {
  const ref = useRef<HTMLCanvasElement>(null); const activo = useRef(false); const [hay, setHay] = useState(false);
  const preparar = () => { const c = ref.current!; const r = c.getBoundingClientRect(); const d = window.devicePixelRatio || 1; c.width = r.width * d; c.height = r.height * d; const x = c.getContext('2d')!; x.scale(d, d); x.fillStyle = '#fff'; x.fillRect(0, 0, r.width, r.height); x.lineWidth = 2.4; x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = '#111827'; };
  useEffect(preparar, []);
  const punto = (e: React.PointerEvent) => { const r = ref.current!.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] as const; };
  return <div><div className="relative overflow-hidden rounded-lg border-2 border-dashed border-tinta/20 bg-white"><canvas ref={ref} role="img" aria-label={etiqueta} className="block h-44 w-full touch-none" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); activo.current = true; const x = ref.current!.getContext('2d')!; x.beginPath(); x.moveTo(...punto(e)); setHay(true); }} onPointerMove={(e) => { if (!activo.current) return; const x = ref.current!.getContext('2d')!; x.lineTo(...punto(e)); x.stroke(); }} onPointerUp={() => { activo.current = false; onChange(ref.current!.toDataURL('image/png')); }} />{!hay && <span className="pointer-events-none absolute inset-0 grid place-items-center text-gray-500">{etiqueta}</span>}</div>{hay && <Boton tipo="fantasma" tamano="sm" className="mt-1.5" onClick={() => { preparar(); setHay(false); onChange(''); }}><Eraser />Borrar firma</Boton>}</div>;
}
async function achicar(f: File) { const b = await createImageBitmap(f); const e = Math.min(1, 1400 / Math.max(b.width, b.height)); const c = document.createElement('canvas'); c.width = b.width * e; c.height = b.height * e; c.getContext('2d')!.drawImage(b, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', 0.8); }
/** Fotos de cámara o galería, reducidas en el teléfono para que suban rápido. */
export function Fotos({ value, onChange, max = 6 }: { value: string[]; onChange: (f: string[]) => void; max?: number }) {
  const [ocupado, setOcupado] = useState(false);
  return <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">{value.map((f, i) => <div key={f.slice(-40) + i} className="relative aspect-square overflow-hidden rounded-lg border"><img src={f} alt={`Foto ${i + 1}`} className="size-full object-cover" /><button type="button" aria-label={`Quitar foto ${i + 1}`} onClick={() => onChange(value.filter((_, j) => j !== i))} className="absolute top-1 right-1 grid size-8 place-items-center rounded-full bg-black/60 text-white"><X className="size-4" /></button></div>)}{value.length < max && <label className="grid aspect-square cursor-pointer place-content-center justify-items-center gap-1 rounded-lg border-2 border-dashed border-tinta/20 text-sm font-semibold text-suave focus-within:outline-2 focus-within:outline-acento hover:bg-hundido">{ocupado ? <LoaderCircle className="size-6 animate-spin" /> : <Camera className="size-6" />}Agregar<input type="file" accept="image/*" multiple className="sr-only" onChange={async (e) => { const l = [...(e.target.files ?? [])].slice(0, max - value.length); e.target.value = ''; setOcupado(true); try { onChange([...value, ...(await Promise.all(l.map(achicar)))]); } catch { toast.error('Esa imagen no se pudo leer. Prueba con otra.'); } setOcupado(false); }} /></label>}</div>;
}
