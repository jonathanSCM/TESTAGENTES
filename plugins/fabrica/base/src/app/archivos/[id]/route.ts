import { and, eq } from 'drizzle-orm';
import { archivos, db } from '@/db';
import { leerArchivo } from '@/lib/archivos';
import { leerSesion } from '@/lib/sesion';
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; const s = await leerSesion(); if (!s || !/^[0-9a-f-]{36}$/.test(id)) return new Response('No encontrado', { status: 404 });
  const [a] = await db.select().from(archivos).where(and(eq(archivos.id, id), eq(archivos.empresaId, s.empresaId))); const b = a && (await leerArchivo(a.id).catch(() => null));
  return b ? new Response(new Uint8Array(b), { headers: { 'Content-Type': a.tipo, 'Cache-Control': 'private, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' } }) : new Response('No encontrado', { status: 404 });
}
