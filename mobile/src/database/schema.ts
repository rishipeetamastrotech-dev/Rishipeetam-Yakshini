// Content tables share one column set; they are rebuilt whenever the bundled content version changes.
// User tables are never dropped.
export const CONTENT_TABLES = [
  'yakshini_master', 'yakshini_names', 'yakshini_history', 'yakshini_traditions', 'yakshini_iconography',
  'yakshini_mantras', 'yakshini_stotras', 'yakshini_shlokas', 'yakshini_yantras', 'yakshini_sadhana',
  'yakshini_scriptures', 'manuscript_catalogue', 'source_references', 'temple_references',
  'image_library', 'audio_library', 'translations',
] as const;
export type ContentTable = (typeof CONTENT_TABLES)[number];

const contentDDL = (t: string) => `CREATE TABLE IF NOT EXISTS ${t} (
  id TEXT PRIMARY KEY,
  parent_id TEXT,
  sort INTEGER NOT NULL DEFAULT 0,
  sanskrit TEXT NOT NULL DEFAULT '',
  telugu TEXT NOT NULL DEFAULT '',
  english TEXT NOT NULL DEFAULT '',
  transliteration TEXT NOT NULL DEFAULT '',
  explanation TEXT NOT NULL DEFAULT '',
  source_reference TEXT NOT NULL DEFAULT '',
  chapter_page_verse TEXT NOT NULL DEFAULT '',
  verification_status TEXT NOT NULL DEFAULT 'unchecked',
  image_refs TEXT NOT NULL DEFAULT '',
  access_classification INTEGER NOT NULL DEFAULT 1 CHECK (access_classification BETWEEN 1 AND 5),
  last_reviewed TEXT NOT NULL DEFAULT '',
  data TEXT NOT NULL DEFAULT '{}'
)`;

/** Append-only. Index + 1 is the schema version stored in PRAGMA user_version. */
export const MIGRATIONS: string[][] = [
  [
    ...CONTENT_TABLES.map(contentDDL),
    ...CONTENT_TABLES.map((t) => `CREATE INDEX IF NOT EXISTS idx_${t}_parent ON ${t}(parent_id, sort)`),
    `CREATE VIRTUAL TABLE IF NOT EXISTS search_index USING fts5(
       kind UNINDEXED, ref UNINDEXED, title UNINDEXED, subtitle UNINDEXED, body,
       tokenize = "unicode61 remove_diacritics 2 categories 'L* N* Co M*'")`,
    `CREATE TABLE IF NOT EXISTS content_versions (id INTEGER PRIMARY KEY CHECK (id = 1), version INTEGER NOT NULL)`,
    `CREATE TABLE IF NOT EXISTS app_settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)`,
    `CREATE TABLE IF NOT EXISTS bookmarks (kind TEXT NOT NULL, ref TEXT NOT NULL, title TEXT NOT NULL, created_at INTEGER NOT NULL, PRIMARY KEY (kind, ref))`,
    `CREATE TABLE IF NOT EXISTS favourites (kind TEXT NOT NULL, ref TEXT NOT NULL, title TEXT NOT NULL, created_at INTEGER NOT NULL, PRIMARY KEY (kind, ref))`,
    `CREATE TABLE IF NOT EXISTS user_notes (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, body TEXT NOT NULL, created_at INTEGER NOT NULL)`,
  ],
];
