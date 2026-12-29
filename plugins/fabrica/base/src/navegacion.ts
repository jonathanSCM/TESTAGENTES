import { ContactRound, LayoutDashboard, Settings, UsersRound, type LucideIcon } from 'lucide-react';

export const ROLES = { dueno: 'Dueño', encargado: 'Encargado', operador: 'Operador' } as const;
export type Rol = keyof typeof ROLES;
export interface Enlace { titulo: string; ruta: string; icono: LucideIcon; roles?: Rol[]; /** Aparece en la barra de abajo del celular (máximo 4). */ movil?: boolean }
/** El menú sale de aquí. Agrupa por cómo trabaja el negocio, no por tablas. */
export const NAVEGACION: { grupo?: string; enlaces: Enlace[] }[] = [
  { enlaces: [
    { titulo: 'Inicio', ruta: '/', icono: LayoutDashboard, movil: true },
    { titulo: 'Clientes', ruta: '/clientes', icono: ContactRound, movil: true },
  ] },
  { grupo: 'Administración', enlaces: [
    { titulo: 'Usuarios', ruta: '/usuarios', icono: UsersRound, roles: ['dueno'] },
    { titulo: 'Ajustes', ruta: '/ajustes', icono: Settings, roles: ['dueno'] },
  ] },
];
