import { open } from '@op-engineering/op-sqlite';
import { Driver, migrate, seed } from './core';

let driver: Driver | null = null;

export async function initDb() {
  if (driver) return;
  const raw = open({ name: 'yakshini.db' });
  const d: Driver = { run: async (sql, params = []) => (await raw.execute(sql, params)).rows as any };
  await migrate(d);
  await seed(d, require('../assets/content.json'));
  driver = d;
}

export function db(): Driver {
  if (!driver) throw new Error('Database not initialised');
  return driver;
}
