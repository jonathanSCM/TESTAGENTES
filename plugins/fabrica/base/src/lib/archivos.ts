import 'server-only';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { archivos, db } from '@/db';
import { Aviso } from './accion';

const carpeta = () => path.resolve(/* turbopackIgnore: true */ process.cwd(), process.env.CARPETA_ARCHIVOS ?? '.datos/archivos');
const TIPOS: Record<string, string> = { 'image/jpeg': 'ffd8ff', 'image/png': '89504e47', 'image/webp': '52494646', 'application/pdf': '25504446' };
/** Guarda una imagen o PDF que llegó como data URL. Se sirve en /archivos/ID, solo a su empresa. */
export async function guardarArchivo(empresaId: string, dataUrl: string) {
  const m = /^data:([\w/+.-]+);base64,(.+)$/.exec(dataUrl); const b = m && Buffer.from(m[2], 'base64');
  if (!m || !b || !TIPOS[m[1]] || !b.toString('hex', 0, 8).startsWith(TIPOS[m[1]]) || b.length > 8e6) throw new Aviso('El archivo no sirve. Usa una foto o un PDF de hasta 8 MB.');
  const [a] = await db.insert(archivos).values({ empresaId, tipo: m[1] }).returning({ id: archivos.id });
  await mkdir(carpeta(), { recursive: true }); await writeFile(path.join(carpeta(), a.id), b); return a.id;
}
export const leerArchivo = (id: string) => readFile(path.join(carpeta(), id));
