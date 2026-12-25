# Rishipeetam – Complete Yakshini Tantra Sadhana

Offline Android app (React Native 0.87, TypeScript, SQLite + FTS5, Zustand). Package `com.rishipeetam.yakshini`.

## Commands
    npm run content   # compile and validate content/ into the app, export database/master-catalogue.csv
    npm test          # database, search, persistence, screen and link tests (also writes database/yakshini.db)
    npm run apk       # content + tests + signed release APK
APK: `mobile/android/app/build/outputs/apk/release/app-release.apk`. Toolchain: `C:\sadhana\.toolchain`.

## Signing key
`keys/yakshini-release.keystore`, passwords in `mobile/android/keystore.properties`.
Back up both. Without them no update can be installed over this app.

## Editing
- Yakshini facts: `content/yakshinis.mjs`. Articles, shlokas, dictionary: `content/library.mjs`.
- Contact details: `mobile/src/config/links.ts`.
- After changing content, raise `VERSION` in `scripts/build-content.mjs`.

## Building on Windows
The native build fails in this folder ("manifest 'build.ninja' still dirty": paths exceed 260 characters).
Build from a short copy such as `C:\sadhana\yk`; `npm run apk` does the copy and brings the APK back.

## Content status (2026-12-18, app 1.1, content 3)
- 137 entries, 101 with a mantra. Every profile has 47 sections, about 1,400-1,650 Telugu words
  (target was 3,000). Much of the text is shared between profiles.
- The app shows no citations or draft notes, at the owner's request. Sources are recorded here and in
  `content/`: names, mantras and verses come from two copyrighted books (Dixit, Hindi; Medavarapu, Telugu),
  web abstracts, 84000 and Jainpedia. **Get permission and have the mantras proofread before distributing.**
- Procedures, stotra, kavacha and namavali text in `content/guide.mjs` is Rishipeetam's own new writing
  (AI-drafted), not ancient scripture. It needs a scholar's review.
- Left out: rites to control or harm people, and dangerous cremation-ground practices.
- Only the two CC0 photographs are bundled; others would require a credit line.

## Not built
Content expansion package and import utility; Drizzle (typed SQL is used directly); Node backend.
