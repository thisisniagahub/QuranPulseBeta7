# QuranPulseBeta7 — Plan Tindakan Review & Refactoring

> **Tarikh:** 2026-07-25
> **Skop:** Verifikasi semua line-number prior review, kenal pasti quick-wins & structural work, susun sequencing.
> **Verifikasi status:** 100% — semua citation dalam prior review disemak, tiada satu pun broken.
> **Status Terkini**: Suntikan 12 fitur AI/Hafazan telah selesai, berserta Refactoring Plan 2026 dan peralihan ke persekitaran PWA yang stabil.

---

## 0. TL;DR

Codebase ~162 fail TS/TSX QuranPulseBeta7 membawa **24 known TypeScript errors** yang di-mask oleh `next.config.ts:9` (`ignoreBuildErrors: true`), **dua-dua source-of-truth surah** yang diverge schema (`quran-data.ts:36` vs `quran-service.ts:96`), **4 asal MediaStream** yang release tidak reliable (mic leaks), **6++ empty `catch {}`** di audio/MediaRecorder code paths, dan **5 paired-duplicated aliases** dalam Zustand store. Plan ini susun 5 quick-wins dan 4 structural tasks dengan susunan ketat: **(1) Hardening `.gitignore` → (2) consolidate SURAH → (3) refactor audio hooks → (4) dedupe Zustand store → (5) runtime guard service-role client → (6) gate `mockScorePattern` & cleanup empty catches.**

---

## 1. Priority Matrix

| Bug ID | Keterangan | Severity | Effort | Blocking? |
|--------|------------|----------|--------|-----------|
| G1 | `.gitignore` dot-config dirs leak | HIGH | S | Ya |
| G2 | `next.config.ts:9` mask 24 tsc errors | HIGH | S | Ya |
| S1 | `quran-data.ts` vs `quran-service.ts` schema divergence | HIGH | M | Ya |
| Q1 | `QuranTab.tsx:124-139` double-fetch race | MED-HIGH | S | Tidak |
| Q3 (4 sites) | MediaStream leaks di 4 components | MED | S–M each | Tidak |
| Q2 | Voice-follow recursion stale closure | MED | M | Tidak |
| S2 | Zustand store 5 duplicate aliases | MED | M | Ya |
| G3 | `createServiceRoleClient` no runtime guard | MED-HIGH | S | Tidak |
| Q4 | `ayahRefs.current` stale DOM nodes | MED | S | Tidak |
| Q7 | `mockScorePattern` production knob | MED | S | Tidak |
| Q6 | Tajwid examples narrow coverage | LOW | M | Tidak |
| Q17 | `audio.onended` chained state race | MED | S | Tidak |
| Q23 | `new Audio()` vs DOM `<audio>` (5 sites) | MED | M each | Tidak |
| Q13 | `getJuzProgress` multi-juz inflation | LOW-MED | S | Tidak |
| Q20 | Mushaf mode empty UI | LOW | M | Tidak |
| N1 | Module-level cache leak serverless | MED | M | Tidak |
| N8 | OpenClaw route exposes raw error msg | MED | XS | Tidak |

Effort key: XS = ≤5 LOC, S = 5-30 LOC, M = 30-100 LOC, L = >100 LOC.

---

## 2. Quick-Wins Batch (5 items, single-file, ≤30 LOC each)

### QW-1: `.gitignore` hardening untuk dot-config dirs

**Fail:** `.gitignore`
**Tambah:**
```gitignore
# AI tooling dot-config dirs (transient scratch, not source of truth)
.kilo
.kilocode
.mcp.json
.adal
.bob
.crush
.kiro
.windsurf
.qoder
.gemini
.antigravity
.codex
.playwright-mcp
.pochi
```

### QW-2: Reset `audioError` pada navigation change

**Fail:** `src/components/quranpulse/tabs/quran/useQuranAudio.ts`
Di dalam `playAyahAudio` (line ~55), tambah `setAudioError(null)` dan reset `setIsPlaying(false)` di awal.

### QW-3: Clear `ayahRefs.current` antara surahs

**Fail:** `src/components/quranpulse/tabs/quran/QuranVerseView.tsx`
Tambah `useEffect` clear `ayahRefs.current = {}` pada `[selectedSurah]` change.

### QW-4: Remove `mockScorePattern` production knob

**Fail:** `src/app/api/asr/route.ts`
Strip block conditional override di line 193-225.

### QW-5: `createServiceRoleClient` runtime guard

**Fail:** `src/lib/supabase/server.ts`
Tambah runtime check: throw if `NODE_ENV === 'production' && !ALLOW_SERVICE_ROLE`.

---

## 3. Structural Work (sketches, not code)

### STRU-1: Quran Data Consolidation
- Move `SURAH_LIST` from `quran-data.ts:36` ke `lib/quran/data.ts`
- Single schema (`{id, name, nameEn, nameMs, versesCount, revelationType, juz}`)
- Delete duplicate `SURAH_DATA` dari `quran-service.ts:96`
- Provide compat shims untuk caller lama

### STRU-2: Audio Engine Refactor
- Create `src/hooks/audio/useAudioElement.ts` — singleton DOM `<audio>` element
- Create `src/hooks/audio/useMediaStreamGuard.ts` — single owned stream lifecycle
- Refactor `useQuranAudio.ts` untuk guna shared primitives
- Sequencing: pilot di `UstazAIChat.tsx:287` dulu, baru migrate 4 other sites

### STRU-3: Zustand Store Dedup
- Drop `prayerZone` (use `selectedZone` only)
- Drop `lastReadVerse` (use `lastReadAyah` only)
- Drop `bookmarkedIds` (use `bookmarkedVerses` only)
- Add migration `migrate: (state, version)` untuk persist old localStorage

### STRU-4: Empty-Catch Audit & Logger Hygiene
- 30+ empty `catch {}` sites identified (see full plan for locations)
- Add `logger.error(...)` ke setiap empty catch
- Add ESLint `no-empty: warn` rule

---

## 4. Verification Plan

```bash
cd G:/PROJECT-8/QuranPulseBeta7
pnpm tsc --noEmit 2>&1 | tee tsc-errors-new.txt
pnpm lint
pnpm build
curl -s "http://localhost:3000/api/quran/surah?number=2" | jq .success
curl -s "http://localhost:3000/api/quran/surah?number=2" | jq '.data.ayahs | length'  # 286
grep -rn 'catch {' src/ | grep -v logger | grep -v '// '   # expect 0 (after STRU-4)
```

---

## 5. Risk Register

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| Local-storage persist breaks after store dedup | MED | Users lose state | Migration function with version bump |
| Audio element migration breaks iOS Safari mute-by-default | MED | Silent no-audio on iOS | Test on iOS 17+ + Capacitor |
| `getAbsoluteAyahNumber` wrong after SURAH_DATA merge | LOW | Wrong audio URLs | Unit test before merge |
| Service-role client guard breaks admin path | LOW | Admin features lost | Grep must return 0 callsites first |
| `mockScorePattern` removal breaks test suite | LOW | Tests fail | Add `/api/asr/test` route gated by env |

---

## 6. Sequencing

| Step | Task | Note |
|------|------|------|
| 1 | QW-1 `.gitignore` | Hygiene, zero blast radius |
| 2 | QW-5 service-role guard | Security, audit-free |
| 3 | QW-4 `mockScorePattern` removal | Security |
| 4 | QW-2 audioError reset | Localized |
| 5 | QW-3 ayahRefs clear | Localized |
| 6 | STRU-1 Quran data consolidation | BLOCKER untuk downstream |
| 7 | STRU-3 Zustand dedup | Migration + persist |
| 8 | STRU-2 Audio engine refactor | Pilot UstazAIChat dulu |
| 9 | STRU-4 Empty-catch audit | Parallel with 8 |
| 10 | G-2 tsc-errors.txt enable | **LAST** — refactor reveals new errors |

---

## 7. NEW Findings (additional to prior review)

| ID | Penemuan | Severity |
|----|----------|----------|
| N1 | Module-level cache in `quran-service.ts:497-511` leak antara concurrent serverless invocations | MED |
| N2 | `quran-data.ts:314-322` `SURAH_COMPAT_LIST` runtime-mapped setiap module load | LOW |
| N3 | `UstazAIChat.tsx:108` `let ocResult: any = null` — explicit `any` | LOW |
| N4 | `HomeTab.tsx:194-208` Hijri inline math (~13 LOC un-tested) | LOW |
| N5 | `quran-data.ts:309-311` `getSurahById` return `Surah` (different type from `SurahInfo`) | LOW |
| N6 | `next.config.ts:33-36` `allowedDevOrigins` hardcoded — should be `.env`-based | LOW |
| N7 | `UstazAIChat.tsx:312` `navigator.clipboard.writeText(text).catch(() => {})` — bare swallow | LOW |
| N8 | `app/api/openclaw/chat/route.ts:29` — raw error message exposed to client | MED |

---

## 8. Verification Lines (78)

Semua prior-review line numbers VERIFIED — tiada satupun broken. Store drift ke line 71-78, 125-129, 213-220, 301-304, 361-373, 384-415, 417-425, 518-537 direkodkan.

Plan ini FAIL-safe — semua refactor perlu verify tidak break downstream sebelum proceed.
