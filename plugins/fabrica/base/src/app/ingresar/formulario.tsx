'use client';
import { useAccion } from '@/components/ui/ventanas';
import { Campo, Entrada } from '@/components/ui/campos';
import { Formulario } from '@/components/ui/formulario';
import { ingresar } from '@/modulos/general';
export function FormularioIngreso({ cuentas, clave }: { cuentas: { nombre: string; correo: string }[]; clave: string }) {
  const { ocupado, correr } = useAccion();
  return <><Formulario accion={ingresar} boton="Ingresar" botonAncho volverA="/"><Campo nombre="correo" etiqueta="Correo"><Entrada type="email" autoComplete="username" autoFocus /></Campo><Campo nombre="clave" etiqueta="Contraseña"><Entrada type="password" autoComplete="current-password" /></Campo></Formulario>
    {!!cuentas.length && <div className="mt-10 border-t pt-5"><p className="mb-2.5 text-sm text-suave">Prueba el sistema como:</p><div className="flex flex-wrap gap-2">{cuentas.map((c) => <button key={c.correo} type="button" disabled={ocupado} onClick={() => correr(() => ingresar({ correo: c.correo, clave }))} className="h-9 rounded-full border px-4 text-sm font-semibold hover:bg-hundido disabled:opacity-50">{c.nombre}</button>)}</div></div>}</>;
}
