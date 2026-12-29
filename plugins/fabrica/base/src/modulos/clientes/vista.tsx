'use client';
import { ContactRound, Pencil, Plus, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Avatar, Boton, Encabezado, Vacio } from '@/components/ui/basicos';
import { Area, Campo, Entrada } from '@/components/ui/campos';
import { Formulario } from '@/components/ui/formulario';
import { Tabla } from '@/components/ui/tabla';
import { Confirmar, Ventana } from '@/components/ui/ventanas';
import type { clientes } from '@/db/schema';
import { borrarCliente, guardarCliente } from './acciones';

export type Cliente = typeof clientes.$inferSelect;
export function FormularioCliente({ cliente, alTerminar, cancelar }: { cliente?: Cliente; alTerminar: (c: Cliente) => void; cancelar: () => void }) {
  return <Formulario accion={guardarCliente} extra={{ id: cliente?.id }} alTerminar={alTerminar} cancelar={cancelar} className="sm:grid-cols-2">
    <Campo nombre="nombre" etiqueta="Nombre o empresa" className="sm:col-span-2"><Entrada defaultValue={cliente?.nombre} autoFocus /></Campo>
    <Campo nombre="telefono" etiqueta="Teléfono"><Entrada type="tel" defaultValue={cliente?.telefono} /></Campo><Campo nombre="documento" etiqueta="CI o NIT"><Entrada defaultValue={cliente?.documento} /></Campo>
    <Campo nombre="direccion" etiqueta="Dirección" className="sm:col-span-2"><Entrada defaultValue={cliente?.direccion} /></Campo><Campo nombre="notas" etiqueta="Notas" className="sm:col-span-2"><Area defaultValue={cliente?.notas} /></Campo>
  </Formulario>;
}
export function ListaClientes({ filas }: { filas: Cliente[] }) {
  const [abierta, setAbierta] = useState(false); const router = useRouter(); const nuevo = <Boton tipo="principal" onClick={() => setAbierta(true)}><Plus />Nuevo cliente</Boton>;
  return <><Encabezado titulo="Clientes" detalle="Las personas y empresas con las que trabajas." acciones={nuevo} />
    <Tabla filas={filas} ruta={(f) => `/clientes/${f.id}`} buscar="Buscar por nombre, teléfono o CI" exportar="clientes" orden={[0, 1]} vacio={<Vacio icono={ContactRound} titulo="Todavía no hay clientes" texto="Agrega el primero para empezar a registrar su actividad." accion={nuevo} />} columnas={[
      { titulo: 'Nombre', valor: (f) => f.nombre, celda: (f) => <span className="flex items-center gap-3"><Avatar nombre={f.nombre} /><span className="font-semibold">{f.nombre}</span></span> },
      { titulo: 'Teléfono', valor: (f) => f.telefono, celda: (f) => f.telefono || '—' }, { titulo: 'CI o NIT', valor: (f) => f.documento, celda: (f) => f.documento || '—', secundaria: true }, { titulo: 'Dirección', valor: (f) => f.direccion, celda: (f) => f.direccion || '—', secundaria: true },
    ]} />
    <Ventana abierta={abierta} alCambiar={setAbierta} titulo="Nuevo cliente"><FormularioCliente cancelar={() => setAbierta(false)} alTerminar={(c) => { setAbierta(false); router.push(`/clientes/${c.id}`); }} /></Ventana></>;
}
export function AccionesCliente({ cliente }: { cliente: Cliente }) {
  const [abierta, setAbierta] = useState(false); const router = useRouter();
  return <><Boton onClick={() => setAbierta(true)}><Pencil />Editar</Boton><Confirmar titulo={`¿Eliminar a ${cliente.nombre}?`} texto="Se borran sus datos de contacto. No se puede deshacer." boton="Eliminar" accion={() => borrarCliente({ id: cliente.id })} alTerminar={() => router.push('/clientes')}><Boton tamano="icono" className="size-10" aria-label="Eliminar cliente"><Trash2 /></Boton></Confirmar>
    <Ventana abierta={abierta} alCambiar={setAbierta} titulo="Editar cliente"><FormularioCliente cliente={cliente} cancelar={() => setAbierta(false)} alTerminar={() => setAbierta(false)} /></Ventana></>;
}
