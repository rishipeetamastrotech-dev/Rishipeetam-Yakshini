# Build and test report — 2026-12-18 (app 1.1)

| Check | Result |
|---|---|
| Content | 137 entries, 101 with mantra, 16 articles, 2 photos |
| Jest | 22 / 22 pass in the release build |
| `tsc --noEmit` | pass (run before the last tab-icon and wording fixes) |
| Release APK | built by `scripts/apk-build/build.ps1`, signed, versionCode 2 |

Emulator (Android 14, Wi-Fi and data off), by hand: install, intro, home, one profile, mantra tab,
Follow tab, bottom toolbar. No fatal errors logged.

Not tested: a physical phone, audio, links opening their apps, notes PIN, upgrade from 1.0 over saved data.
The debug APK was not rebuilt after these changes.
