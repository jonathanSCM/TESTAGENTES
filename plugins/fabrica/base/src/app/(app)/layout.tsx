import type { ReactNode } from 'react';
import { Marco } from '@/components/app/marco';
import { exigirSesion } from '@/lib/sesion';
export default async function Interior({ children }: { children: ReactNode }) { const s = await exigirSesion(); return <Marco sesion={{ nombre: s.nombre, correo: s.correo, rol: s.rol, empresa: s.empresa }}>{children}</Marco>; }
