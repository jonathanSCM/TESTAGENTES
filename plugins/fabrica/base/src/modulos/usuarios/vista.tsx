'use client';
import { Plus, UsersRound } from 'lucide-react';
import { useState } from 'react';
import { Avatar, Boton, Encabezado, Insignia, Vacio } from '@/components/ui/basicos';
import { Campo, Entrada, Interruptor, Selector } from '@/components/ui/campos';
import { Formulario } from '@/components/ui/formulario';
import { Tabla } from '@/components/ui/tabla';
import { Ventana } from '@/components/ui/ventanas';
import { ROLES, type Rol } from '@/navegacion';
import { guardarUsuario } from './acciones';

interface Usuario { id: string; nombre: string; correo: string; rol: Rol; activo: boolean }
export function ListaUsuarios({ filas, yo }: { filas: Usuario[]; yo: string }) {
  const [u, setU] = useState<Usuario | 'nuevo' | null>(null); const e = u === 'nuevo' ? null : u; const cerrar = () => setU(null);
  return <><Encabezado titulo="Usuarios" detalle="Quién entra al sistema y qué puede hacer." acciones={<Boton tipo="principal" onClick={() => setU('nuevo')}><Plus />Nuevo usuario</Boton>} />
    <Tabla filas={filas} alTocar={setU} buscar={filas.length > 8 && 'Buscar usuario'} orden={[0, 1]} vacio={<Vacio icono={UsersRound} titulo="No hay usuarios" />} columnas={[
      { titulo: 'Nombre', valor: (f) => f.nombre, celda: (f) => <span className="flex items-center gap-3"><Avatar nombre={f.nombre} /><span className="min-w-0"><span className="block font-semibold">{f.nombre}{f.id === yo && <span className="font-normal text-suave"> (tú)</span>}</span><span className="block truncate text-sm font-normal text-suave">{f.correo}</span></span></span> },
      { titulo: 'Rol', valor: (f) => ROLES[f.rol], celda: (f) => ROLES[f.rol] }, { titulo: 'Estado', valor: (f) => (f.activo ? 'Activo' : 'Sin acceso'), celda: (f) => <Insignia punto tono={f.activo ? 'bien' : 'neutro'}>{f.activo ? 'Activo' : 'Sin acceso'}</Insignia> },
    ]} />
    <Ventana abierta={!!u} alCambiar={(a) => !a && cerrar()} titulo={e ? 'Editar usuario' : 'Nuevo usuario'}><Formulario key={e?.id ?? 'n'} accion={guardarUsuario as never} extra={{ id: e?.id } as never} alTerminar={cerrar} cancelar={cerrar}>
      <Campo nombre="nombre" etiqueta="Nombre"><Entrada defaultValue={e?.nombre} autoComplete="off" /></Campo><Campo nombre="correo" etiqueta="Correo"><Entrada type="email" defaultValue={e?.correo} autoComplete="off" /></Campo>
      <Campo nombre="rol" etiqueta="Rol"><Selector defaultValue={e?.rol ?? 'operador'} opciones={Object.entries(ROLES).map(([valor, texto]) => ({ valor, texto }))} /></Campo>
      <Campo nombre="clave" etiqueta={e ? 'Nueva contraseña' : 'Contraseña'} ayuda={e ? 'Déjala vacía para no cambiarla.' : 'Al menos 8 letras o números.'}><Entrada type="password" autoComplete="new-password" /></Campo>
      {e && e.id !== yo && <Interruptor nombre="activo" etiqueta="Puede ingresar" detalle="Si lo apagas, sale del sistema al instante." defaultChecked={e.activo} />}{e?.id === yo && <input type="hidden" name="activo" value="on" />}
    </Formulario></Ventana></>;
}
