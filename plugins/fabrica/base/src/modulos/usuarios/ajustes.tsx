'use client';
import { Tarjeta } from '@/components/ui/basicos';
import { Campo, Entrada } from '@/components/ui/campos';
import { Formulario } from '@/components/ui/formulario';
import { guardarEmpresa } from './acciones';
export const FormularioEmpresa = ({ e }: { e: { nombre: string; telefono: string; direccion: string } }) => <Tarjeta className="max-w-2xl p-5 sm:p-6"><Formulario accion={guardarEmpresa} className="sm:grid-cols-2"><Campo nombre="nombre" etiqueta="Nombre del negocio" ayuda="Aparece en el menú y en los documentos que imprimes." className="sm:col-span-2"><Entrada defaultValue={e.nombre} /></Campo><Campo nombre="telefono" etiqueta="Teléfono"><Entrada type="tel" defaultValue={e.telefono} /></Campo><Campo nombre="direccion" etiqueta="Dirección"><Entrada defaultValue={e.direccion} /></Campo></Formulario></Tarjeta>;
