import { CONTENT_TABLES, ContentTable, MIGRATIONS } from './schema';

/** Minimal driver interface: op-sqlite on device, node:sqlite in tests. */
export interface Driver {
  run(sql: string, params?: (string | number | null)[]): Promise<Record<string, any>[]>;
}

export async function migrate(db: Driver) {
  const rows = await db.run('PRAGMA user_version');
  let v = Number(rows[0]?.user_version ?? 0);
  for (; v < MIGRATIONS.length; v++) {
    await db.run('BEGIN');
    try {
      for (const sql of MIGRATIONS[v]) await db.run(sql);
      await db.run(`PRAGMA user_version = ${v + 1}`);
      await db.run('COMMIT');
    } catch (e) {
      await db.run('ROLLBACK');
      throw e;
    }
  }
}

/** Lower-case and strip Latin diacritics so "surasundari" finds "Surasundarī". Indic scripts are untouched. */
export function fold(s: string) {
  return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').normalize('NFC');
}
function searchable(parts: string[]) {
  const raw = parts.join(' ');
  const plain = raw.toLowerCase().replace(/[śṣ]/g, 'sh').replace(/ṛ/g, 'ri').replace(/c(?!h)/g, 'ch');
  return `${raw} ${fold(raw)} ${fold(plain)}`;
}

export const traditions: Record<string, string> = {
  uddamara: 'ఉడ్డామరేశ్వర సంప్రదాయం', bhutadamara: 'భూతడామర సంప్రదాయం', jain: 'జైన శాసన యక్షిణులు',
  tree: 'వృక్ష యక్షిణులు', kamaratna: 'సిద్ధి యక్షిణులు', compiled: 'విశేష సాధనలు',
  buddhist: 'బౌద్ధ సంప్రదాయం', sculpture: 'శిల్ప, ఆలయ యక్షిణులు', epic: 'ఇతిహాసం', regional: 'ప్రాంతీయ సంప్రదాయం',
};

type Row = {
  id: string; parent?: string; sort?: number; sa?: string; te?: string; en?: string; iast?: string; explanation?: string;
  source?: string; cpv?: string; status?: string; image?: string; level?: number; data?: any;
};

export async function seed(db: Driver, c: any) {
  const cur = await db.run('SELECT version FROM content_versions WHERE id = 1');
  if (cur[0]?.version === c.version) return false;
  await db.run('BEGIN');
  try {
    for (const t of CONTENT_TABLES) await db.run(`DELETE FROM ${t}`);
    await db.run('DELETE FROM search_index');
    const put = (t: ContentTable, r: Row) => db.run(
      `INSERT INTO ${t} VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [r.id, r.parent ?? null, r.sort ?? 0, r.sa ?? '', r.te ?? '', r.en ?? '', r.iast ?? '', r.explanation ?? '',
       r.source ?? '', r.cpv ?? '', r.status ?? 'unchecked', r.image ?? '', r.level ?? 1, c.reviewed, JSON.stringify(r.data ?? {})],
    );
    const index = (kind: string, ref: string, title: string, subtitle: string, parts: string[]) =>
      db.run('INSERT INTO search_index (kind, ref, title, subtitle, body) VALUES (?,?,?,?,?)',
        [kind, ref, title, subtitle, searchable([title, subtitle, ...parts])]);

    for (let i = 0; i < c.entries.length; i++) {
      const e = c.entries[i];
      const source = '';
      const base = { parent: e.id, source, status: e.status };
      await put('yakshini_master', { id: e.id, parent: e.tradition, sort: i, sa: e.sa, te: e.te, iast: e.iast, explanation: e.meaning, source, status: e.status, image: e.imageId, level: e.level, data: e });
      await put('yakshini_names', { ...base, id: `n-${e.id}`, sa: e.sa, te: e.te, iast: e.iast });
      await put('yakshini_traditions', { ...base, id: `tr-${e.id}`, te: traditions[e.tradition] });
      for (let k = 0; k < e.sections.length; k++) {
        const [title, body] = e.sections[k];
        const table: ContentTable | null = title === 'ప్రతిమా లక్షణాలు' || title === 'వాహనం' ? 'yakshini_iconography'
          : title === 'సంప్రదాయ సాధనా విధానాలు' ? 'yakshini_sadhana' : title === 'ప్రాంతీయ భేదాలు' ? 'yakshini_history' : null;
        if (table) await put(table, { ...base, id: `${e.id}-${k}`, sort: k, te: title, explanation: body, level: e.level });
      }
      if (e.mantra) await put('yakshini_mantras', { ...base, id: `m-${e.id}`, sort: i, sa: e.mantra.sa, te: e.mantra.te, en: e.mantra.printed, level: e.level, data: e.mantra });
      await index('yakshini', e.id, e.te, traditions[e.tradition], [...(e.mantra?.list ?? []).map((m: any) => `${m.te} ${m.sa}`), e.sa, e.iast, e.meaning, e.region, e.mantra?.te ?? '', e.mantra?.printed ?? '', 'yakshini యక్షిణి']);
    }
    for (let i = 0; i < c.articles.length; i++) {
      const a = c.articles[i];
      const table: ContentTable = a.section === 'history' ? 'yakshini_history' : 'yakshini_sadhana';
      await put(table, { id: a.id, parent: a.section, sort: i, te: a.title, explanation: a.body, level: a.level, data: a });
      await index('article', a.id, a.title, 'వ్యాసం', [a.body]);
    }
    for (let i = 0; i < c.shlokas.length; i++) {
      const s = c.shlokas[i];
      await put('yakshini_shlokas', { id: s.id, sort: i, sa: s.sa, te: s.teLines, explanation: s.meaning, data: s });
      await put('translations', { id: `t-${s.id}`, parent: s.id, sort: i, sa: s.sa, te: s.meaning });
      await index('shloka', s.id, s.te, 'శ్లోకం', [s.sa, s.teLines, s.meaning]);
    }
    for (let i = 0; i < c.gallery.length; i++) {
      const g = c.gallery[i];
      await put('image_library', { id: g.id, sort: i, te: g.te, explanation: g.note, image: g.id, data: g });
    }
    for (let i = 0; i < c.dictionary.length; i++) {
      const d = c.dictionary[i];
      await put('translations', { id: d.id, parent: 'dictionary', sort: i, sa: d.sa, te: d.te, explanation: d.meaning });
      await index('word', d.id, d.te, d.sa, [d.meaning]);
    }
    for (const t of ['bookmarks', 'favourites'])
      await db.run(`DELETE FROM ${t} WHERE NOT EXISTS (SELECT 1 FROM search_index s WHERE s.kind = ${t}.kind AND s.ref = ${t}.ref)`);
    await db.run('INSERT OR REPLACE INTO content_versions (id, version) VALUES (1, ?)', [c.version]);
    await db.run('COMMIT');
    return true;
  } catch (e) {
    await db.run('ROLLBACK');
    throw e;
  }
}

export function ftsQuery(input: string) {
  const tokens = fold(input).split(/[^\p{L}\p{N}\p{M}]+/u).filter(Boolean).slice(0, 8);
  return tokens.map((t) => `"${t}"*`).join(' AND ');
}

export async function search(db: Driver, input: string) {
  const q = ftsQuery(input);
  if (!q) return [];
  return db.run(
    'SELECT kind, ref, title, subtitle FROM search_index WHERE search_index MATCH ? ORDER BY rank LIMIT 100', [q],
  ) as Promise<{ kind: string; ref: string; title: string; subtitle: string }[]>;
}
