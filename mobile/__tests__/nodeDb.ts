const { DatabaseSync } = require('node:sqlite');
import type { Driver } from '../src/database/core';
export function nodeDriver(path = ':memory:'): Driver & { close(): void } {
  const d = new DatabaseSync(path);
  return {
    close: () => d.close(),
    run: async (sql, params = []) => d.prepare(sql).all(...params).map((r: any) => ({ ...r })),
  };
}
