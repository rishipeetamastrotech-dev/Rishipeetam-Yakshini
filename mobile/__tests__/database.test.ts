import fs from 'fs';
import os from 'os';
import path from 'path';
import { migrate, search, seed } from '../src/database/core';
import { nodeDriver } from './nodeDb';

const content = require('../src/assets/content.json');
const file = path.join(os.tmpdir(), `yakshini-test-${process.pid}.db`);
afterAll(() => fs.rmSync(file, { force: true }));

test('schema, seed, search and persistence across a restart', async () => {
  let db = nodeDriver(file);
  await migrate(db);
  expect(await seed(db, content)).toBe(true);
  expect(await seed(db, content)).toBe(false);
  const n = async (t: string) => Number((await db.run(`SELECT COUNT(*) AS n FROM ${t}`))[0].n);
  expect(await n('yakshini_master')).toBe(137);
  expect(await n('yakshini_mantras')).toBe(101);

  // Telugu, Devanagari, plain Latin spelling, and prefix
  for (const q of ['సురసుందరి', 'सुरसुन्दरी', 'surasundari', 'Surasund']) {
    expect((await search(db, q)).map((r) => r.ref)).toContain('b1');
  }
  expect((await search(db, 'పద్మావతి')).map((r) => r.ref)).toContain('j23');
  expect(await search(db, '"; DROP TABLE yakshini_master; --')).toEqual([]);
  expect(await n('yakshini_master')).toBe(137);

  await db.run("INSERT INTO bookmarks VALUES ('yakshini','u1','విచిత్ర',1)");
  await db.run("INSERT INTO user_notes (title, body, created_at) VALUES ('a','b',1)");
  db.close();
  db = nodeDriver(file);
  await migrate(db);
  await seed(db, { ...content, version: content.version + 1 }); // content update keeps user data
  expect(await n('bookmarks')).toBe(1);
  expect(await n('user_notes')).toBe(1);
  expect((await db.run('PRAGMA integrity_check'))[0].integrity_check).toBe('ok');
  await db.run('DELETE FROM bookmarks');
  await db.run('DELETE FROM user_notes');
  await db.run('UPDATE content_versions SET version = ' + content.version);
  fs.copyFileSync(file, path.join(__dirname, '../../database/yakshini.db'));
  db.close();
});
