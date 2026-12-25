# Runs validation + tests, then builds the signed release APK using the portable toolchain.
$ErrorActionPreference = 'Continue'  # each step checks its exit code
$root = (Resolve-Path "$PSScriptRoot\..\..").Path
$tool = 'C:\sadhana\.toolchain'
$env:JAVA_HOME = (Get-ChildItem "$tool\jdk" -Directory | Select-Object -First 1).FullName
$env:ANDROID_HOME = "$tool\android-sdk"
$env:GRADLE_USER_HOME = "$tool\gradle-home"
node "$root\scripts\build-content.mjs"; if ($LASTEXITCODE) { exit 1 }
Push-Location "$root\mobile"
try {
  npm test; if ($LASTEXITCODE) { throw 'tests failed' }
  # Native paths exceed 260 characters in the source folder, so Gradle runs in a short copy.
  $work = 'C:\sadhana\yk'
  robocopy $root $work /E /NFL /NDL /NJH /NJS /NP /XD .cxx .gradle build | Out-Null
  if ($LASTEXITCODE -ge 8) { throw 'copy failed' }
  # /XD build also skips packages' own build folders, so copy node_modules separately.
  robocopy "$root\mobile\node_modules" "$work\mobile\node_modules" /E /NFL /NDL /NJH /NJS /NP /XD .cxx "$root\mobile\node_modules\react-native-reanimated\android\build" | Out-Null
  if ($LASTEXITCODE -ge 8) { throw 'copy failed' }
  Set-Location "$work\mobile\android"
  .\gradlew.bat assembleRelease; if ($LASTEXITCODE) { throw 'gradle build failed' }
  $out = "$root\mobile\android\app\build\outputs\apk\release"
  New-Item -ItemType Directory -Force $out | Out-Null
  Copy-Item "$work\mobile\android\app\build\outputs\apk\release\app-release.apk" $out -Force -ErrorAction Stop
} finally { Pop-Location }
Write-Host "APK: $root\mobile\android\app\build\outputs\apk\release\app-release.apk"
