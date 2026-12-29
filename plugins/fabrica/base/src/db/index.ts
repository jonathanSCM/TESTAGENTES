import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import * as schema from './schema';

const global_ = globalThis as unknown as { pool?: pg.Pool };
const pool = (global_.pool ??= new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 10 }));
export const db = drizzle(pool, { schema, casing: 'snake_case' });
export type Transaccion = Parameters<Parameters<typeof db.transaction>[0]>[0];
export * from './schema';
