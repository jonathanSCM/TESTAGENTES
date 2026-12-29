import { Boxes, type LucideIcon } from 'lucide-react';
/** Nombre e identidad. El color y la letra están en app/tema.css. */
export const MARCA: { nombre: string; lema: string; descripcion: string; icono: LucideIcon } = {
  nombre: 'Sistema', lema: 'Todo tu negocio en un solo lugar.', descripcion: 'Gestión del negocio', icono: Boxes,
};
/** Se muestran en el ingreso mientras se prueba. Bórralos antes de publicar. */
export const CUENTAS_DEMO = process.env.NODE_ENV === 'production' && process.env.MOSTRAR_DEMO !== '1' ? [] : [
  { nombre: 'Dueño', correo: 'dueno@demo.com' }, { nombre: 'Encargado', correo: 'encargado@demo.com' }, { nombre: 'Operador', correo: 'operador@demo.com' },
];
export const CLAVE_DEMO = 'demo1234';
