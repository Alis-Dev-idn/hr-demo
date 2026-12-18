# SE-137: Refactor Struktur Pages, Types, Utils & Setup Test Coverage 80% + SonarQube Clean

| Field | Nilai |
|---|---|
| Peran | Software Engineer |
| Status | in-progress |
| Jenis | refactor |
| Prioritas | P1 |
| Induk | - |
| Dari | User (langsung) |
| Dibuat | 2026-12-14 |
| Update | 2026-12-14 09:47 |

## Tugas
Merapikan struktur `hr-frontend`:
1. Mengelompokkan `src/pages/*.tsx` ke folder per domain/menu (`src/pages/<domain>/`).
2. Memindahkan domain/shared `type` & `interface` ke `src/data/types/` (dipecah per domain).
3. Mengekstrak fungsi berulang/murni dari `pages/` ke `src/utils/`.
4. Setup Vitest + Testing Library + `@vitest/coverage-v8` (`lcov`), menulis unit/component test hingga coverage ≥ 80%.
5. Menjalankan scan SonarQube (`https://sonarqube.id/`, kredensial dari `sonar.txt` tanpa di-commit) dan membereskan temuan hingga **0 issues** dan **0% duplikasi**.

## Referensi
- `.agent/memory/project.md`
- `sonar.txt` (lokal, jangan di-commit)

## Keputusan & Klarifikasi
<!-- Level: penuh — refactor lintas seluruh pages/types/utils + setup test framework + target SonarQube -->
| Tanggal | Pertanyaan | Jawaban user / keputusan | Sumber |
|---|---|---|---|
| 2026-12-14 | Pengelompokan `src/pages/` | Per domain/menu (mengikuti pola `src/features/`) | User (setujui rekomendasi) |
| 2026-12-14 | Cakupan `src/data/types/` | Domain/shared types & API DTO di `src/data/types/`, Props komponen lokal tetap di komponen | User (setujui rekomendasi) |
| 2026-12-14 | Lokasi fungsi berulang | Folder baru `src/utils/` untuk pure functions/formatter/mapper | User (setujui rekomendasi) |
| 2026-12-14 | URL SonarQube | `https://sonarqube.id/` | User |

## Kriteria Selesai
- [ ] `src/pages/` tertata rapi dalam folder per domain/menu dan seluruh import (`App.tsx`, dll.) valid.
- [ ] Domain/shared `type` & `interface` dipusatkan di `src/data/types/` dengan re-export bila perlu agar bersih.
- [ ] Fungsi berulang/murni diekstrak ke `src/utils/` tanpa duplikasi.
- [ ] `npm.cmd run typecheck` dan `npm.cmd run build` lulus tanpa error.
- [ ] Vitest + coverage terpasang dan test lulus dengan coverage ≥ 80%.
- [ ] Scan SonarQube di `https://sonarqube.id/` mencapai ≥ 80% coverage, 0 issues, dan 0% duplikasi.

## Checklist Pengerjaan
- [x] Inventarisasi `src/pages/`, `src/features/`, `type`/`interface`, dan fungsi berulang/duplikasi.
- [x] Pindahkan `src/pages/*.tsx` ke folder domain + update `src/App.tsx` & import relatif; verifikasi `typecheck` & `build`.
- [x] Konsolidasikan domain/shared `type` & `interface` ke `src/data/types/`; verifikasi `typecheck` & `build`.
- [x] Ekstrak fungsi berulang ke `src/utils/` dan hilangkan duplikasi awal (`select-theme`, `use-floating-popover`, `OrgDateFilterFields`).
- [x] Setup Vitest + Testing Library + `@vitest/coverage-v8` + `sonar-project.properties` (tanpa secret).
- [ ] Tulis test bertahap untuk `utils/`, `lib/`, `data/`, `features/`, `components/`, dan `pages/` hingga coverage ≥ 80% (saat ini: 40 file test lulus; SonarQube coverage 42.4%, line 50.3%).
- [ ] Jalankan SonarQube scan & perbaiki seluruh issue/duplikasi hingga 0 issues & 0% duplikasi (saat ini: 0 bugs, 0 vulnerabilities, 0 hotspots, 503 code smells, 6.6% duplikasi / 78 blocks).
- [ ] Perbaiki type error pada file `*.test.ts(x)` agar `npm.cmd run typecheck` hijau, lalu update `.agent/context/` & tutup/handoff.

## Log Progres
- 2026-12-14 09:47 — SonarQube scan ke-2 (`https://sonarqube.id/dashboard?id=hr-frontend`): 0 bugs (turun dari 30), 0 vulnerabilities, 0 hotspots, 503 code smells (turun dari 537), 6.6% duplikasi / 78 blocks (turun dari 7.6% / 89 blocks), coverage 42.4% (line 50.3%).
- 2026-12-14 09:22 — Tiket dibuat dari panggilan langsung user (jalur refactor + test/quality). Level: penuh.

## Hasil
<!-- diisi saat status jadi review/done -->
- Ringkasan:
- Artefak:
- Verifikasi:
- Handoff:
