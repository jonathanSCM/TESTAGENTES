// Datos de ejemplo creíbles: nombres, fechas y montos que el negocio reconocería. Se puede correr las veces que haga falta.
import { hash } from 'bcryptjs';
import { CLAVE_DEMO } from '@/marca';
import { clientes, db, empresas, usuarios } from './index';

async function sembrar() {
  await db.delete(empresas);
  const [e] = await db.insert(empresas).values({ nombre: 'Negocio de ejemplo', telefono: '3 345 6789', direccion: 'Av. San Martín 450, Santa Cruz' }).returning();
  const clave = await hash(CLAVE_DEMO, 10);
  await db.insert(usuarios).values([
    { empresaId: e.id, nombre: 'Carla Méndez', correo: 'dueno@demo.com', clave, rol: 'dueno' },
    { empresaId: e.id, nombre: 'Luis Vaca', correo: 'encargado@demo.com', clave, rol: 'encargado' },
    { empresaId: e.id, nombre: 'Rosa Chávez', correo: 'operador@demo.com', clave, rol: 'operador' },
  ]);
  await db.insert(clientes).values([['Ana Lucía Peña', '7001 2345'], ['Restaurante La Casona', '3 333 1122'], ['Jorge Suárez', '7122 8890'], ['Colegio San Agustín', '3 355 4410']].map(([nombre, telefono]) => ({ empresaId: e.id, nombre, telefono })));
}
sembrar().then(() => process.exit(0), (e) => { console.error(e); process.exit(1); });
