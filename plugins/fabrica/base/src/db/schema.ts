import { boolean, index, integer, pgEnum, pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';

// Columnas que toda tabla del negocio lleva. La empresa siempre sale de la sesión.
const id = () => uuid().primaryKey().defaultRandom();
const creado = () => timestamp({ withTimezone: true }).notNull().defaultNow();
const empresaId = () => uuid().notNull().references(() => empresas.id, { onDelete: 'cascade' });

export const empresas = pgTable('empresas', {
  id: id(),
  nombre: text().notNull(),
  telefono: text().notNull().default(''),
  direccion: text().notNull().default(''),
  creado: creado(),
});

export const rol = pgEnum('rol', ['dueno', 'encargado', 'operador']);
export const usuarios = pgTable('usuarios', {
  id: id(),
  empresaId: empresaId(),
  nombre: text().notNull(),
  correo: text().notNull().unique(),
  clave: text().notNull(),
  rol: rol().notNull().default('operador'),
  activo: boolean().notNull().default(true),
  intentos: integer().notNull().default(0),
  bloqueadoHasta: timestamp({ withTimezone: true }),
  creado: creado(),
});
export const sesiones = pgTable('sesiones', {
  huella: text().primaryKey(),
  usuarioId: uuid().notNull().references(() => usuarios.id, { onDelete: 'cascade' }),
  vence: timestamp({ withTimezone: true }).notNull(),
});
export const archivos = pgTable('archivos', {
  id: id(),
  empresaId: empresaId(),
  tipo: text().notNull(),
  creado: creado(),
});

export const clientes = pgTable('clientes', {
  id: id(),
  empresaId: empresaId(),
  nombre: text().notNull(),
  telefono: text().notNull().default(''),
  documento: text().notNull().default(''),
  direccion: text().notNull().default(''),
  notas: text().notNull().default(''),
  creado: creado(),
}, (t) => [index().on(t.empresaId, t.nombre)]);

void uniqueIndex; // disponible para reglas como "un código por empresa"
