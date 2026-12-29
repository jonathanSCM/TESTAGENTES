'use client';
import { TriangleAlert } from 'lucide-react';
import { Boton, Tarjeta, Vacio } from '@/components/ui/basicos';
export default function Fallo({ reset }: { reset: () => void }) { return <Tarjeta><Vacio icono={TriangleAlert} titulo="No pudimos cargar esta pantalla" texto="Tus datos están a salvo. Intenta de nuevo en un momento." accion={<Boton tipo="principal" onClick={reset}>Intentar de nuevo</Boton>} /></Tarjeta>; }
