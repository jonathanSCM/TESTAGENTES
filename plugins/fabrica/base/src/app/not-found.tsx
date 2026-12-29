import { Compass } from 'lucide-react';
import { EnlaceBoton, Vacio } from '@/components/ui/basicos';
export default function NoExiste() { return <main className="grid min-h-dvh place-items-center"><Vacio icono={Compass} titulo="Esta página no existe" texto="Puede que se haya borrado o que el enlace esté mal escrito." accion={<EnlaceBoton href="/" tipo="principal">Ir al inicio</EnlaceBoton>} /></main>; }
