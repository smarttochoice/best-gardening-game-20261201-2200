# KARTU GATE — best-gardening-game-20261201-2200

```
KARTU GATE — best-gardening-game-20261201-2200
Rank key:      judge win rate (Bradley-Terry pairwise, 0–1; each game 0.6–1.0
               by margin 1–5, two calls per pair, both slot orders)
Gate:          (a) scorer Valid=1 — game_files, references, screenshots,
               dossier_matches all pass (js_parses shown, never decides);
               (b) dev-board TOP-200 cut to reach the final heat (field:
               3,124 submissions at build time; final heat takes the 200
               highest dev-board entrants; cut entries take no place);
               (c) screenshots visibly satisfy judge criterion 1 (one screen:
               beds with crops at several stages of growth, a watering can
               in hand, a seed and harvest inventory, the season's calendar)
               and score strong on criteria 2–5 by self-judge.
               Local proxy (no judge available offline): kit grade-local /
               check pass + clean live play-test (no console errors, no
               network requests) + screenshot self-review vs the 5 criteria.
Tempat berbayar: 50 (1st $20, 2nd $11, 3rd $7, 4th $5, 5th $3, 6–14 $2,
               15–50 $1; total $100 USDC, escrow open)
Grade lokal:   (diisi setelah build — lihat "Verifikasi" di bawah)
Margin vs gate: (diisi setelah build)
Teknik:        D (judge-format, §3 metric-first-win): baca rubrik judge di
               requirements; generate 6 konsep BERBEDA, self-judge vs 5
               kriteria resmi, pilih 1.
Fee:           null / $0 — tidak ada modal; aturan 99,99% tidak berlaku.
Keputusan submit: (diisi setelah verifikasi — GO hanya jika (a)+(c) lolos)
```

## Konsep yang dipertimbangkan (teknik D — self-judge vs 5 kriteria resmi)

Kriteria judge (paling penting dulu): (1) gardening game lengkap di
screenshot (beds dengan tanaman di beberapa tahap tumbuh, watering can di
tangan, inventory seed + harvest, kalender musim di layar); (2) fun & depth
— tanaman panen di jadwal berbeda, air + tanah terbawa antar hari, pilihan
nyata antara tanam sekarang vs yang musimnya memberi hadiah; (3) feel &
polish — tanam/siram/panen menjawab seketika, hari berakhir bersih,
pertumbuhan terlihat antar screenshot; (4) look & originality — kebun
dengan palet sendiri, tanaman dikenali di tiap tahap, antarmuka rapi,
beds sebagai hero; (5) struktur — source terpisah per file dengan satu
tugas jelas, nama sesuai fungsinya.

| # | Konsep | Verdict |
|---|---|---|
| 1 | **TILLER'S YEAR** — satu tahun berkebun, 4 musim × 7 hari, 12 beds, 5 tanaman (Radish 2 hari, Lettuce 3, Tomato 4, Moonmelon 5, Pumpkin 6) dengan harga jual ×2 di musim favoritnya; kelembapan tanah terbawa antar hari; hujan menyiram semua; gardener jalan dengan watering can di tangan; jual panen di market, beli seed, target koin tiap musim; layar akhir Year Complete + skor akhir | **DIPILIH.** Satu-satunya konsep yang menaruh keempat elemen kriteria 1 dalam SATU layar (beds multi-tahap + can di tangan + dua inventory + kalender musim), dan kriteria 2 terpenuhi harfiah (jadwal panen berbeda, air/tanah antar hari, pilihan tanam-sekarang vs musim-hadiah). |
| 2 | ROOTWELL — puzzle manajemen air: sumur terbatas, kekeringan, hujan | Kalah: kriteria 1 lemah (tanaman jadi latar, bukan hero); kedalaman air mengalahkan berkebunnya. |
| 3 | MOONPETAL — kebun malam, kunang-kunang penyerbuk, panen di bawah bulan | Kalah: palet gelap membuat tahap tumbuh sulit dibaca di screenshot kecil (kriteria 1 + 4). |
| 4 | SEEDSONG — tanam mengikuti ritme musik | Kalah: ritme tidak terlihat di still screenshot; kriteria 2/3 tidak terbaca. |
| 5 | COMPOST & COINS — rantai crafting kompos → pupuk → tanaman langka | Kalah: crafting chain menutupi beds; kalender musim + can di tangan tenggelam (kriteria 1). |
| 6 | TERRACE SKY — kebun vertikal balkon, puzzle ruang | Kalah: beds vertikal sempit, tanaman kecil, kalender musim sulit muat rapi (kriteria 1 + 4). |

## Verifikasi (diisi setelah build — 2 Des 2026 ~01:10 WIB)

- Kit check (`node cli/makefun.mjs check --kit <kit> --repo <entry> --worktree`):
  4 passed (competition_open, snapshot 20 files / 588,789 bytes, license_osi
  MIT, entrypoint main.ts node22), 1 failed = transcripts_present (bundle
  dibuat submitter/top-level agent dari sesi ini — bukan tugas builder),
  15 skipped (transcript checks tanpa bundle), 5 "at submission" (repo_public,
  repo_owner, repo_created_after_open, commit_in_repo, duplicate_snapshot —
  dinilai site saat submit; repo public, dibuat 2026-12-02T01:06:19Z setelah
  buka 2026-12-01T22:00:00Z, commit df939b1 dibuat lokal — push TERTAHAN,
  lihat "Blokir" di bawah).
- Kit grade-local: TIDAK TERSEDIA untuk program/v1 — "its scorer and reference
  data are not published in the kit, so the house grades it" (server grades).
  Pengganti lokal: self-check 5 baris scorer (di bawah).
- Self-check 5 baris scorer (skrip di sesi ini): game_files PASS (9 entries,
  56.614 byte, index.html 865 byte); references PASS (tanpa http/https, tanpa
  bare specifier); screenshots PASS (4 JPEG 1280×720, 84–127 KiB);
  dossier_matches PASS (dossier.json 665.194 byte < 1,5 MiB, sha256
  9a4a20edb56bbefe0b1efad3705d5f90e96f94dfb041fcc78ab79e25f493632e,
  deterministik — dua run main.ts hasilkan byte identik); js_parses PASS
  (7 file src import bersih di node; main.js butuh DOM, terverifikasi di
  Firefox).
- Logika dunia (headless Node, seed 7): tanam Radish → siram → 2 hari → stage
  Ready → panen jual 12c (bonus musim ×2 Spring); tanam di bed terisi
  ditolak; can kosong ditolak (dry); beli seed tanpa koin ditolak; autopilot
  1 tahun penuh: over=true di hari 29, 63 panen (di shot end: 1.174c,
  goal 4/4).
- Live play-test Firefox (Playwright, seed 42): 9 request, semuanya lokal
  (tanpa network), 0 console/page error; Space mulai game, klik bed tanam,
  E siram, N akhiri hari (day 2, rain), P pause/resume bekerja (status
  "Paused." → kembali main).
- Screenshots (4, direview visual, putaran tuning 1: autopilot shot
  diperbaiki beli seed di market — putaran pertama semua bed kosong di
  hari 10 karena seed habis; sesudah perbaikan bed penuh): 1-start (title +
  kebun di belakang: Lettuce Ready, Tomato/Moonmelon Mature, Pumpkin
  Growing + harvest basket + kalender Spring Day 4), 2-play (Summer Day 10,
  Moonmelon Growing, Tomato Mature, Pumpkin Ready + gold glow, Sprout,
  gardener pegang can sedang menyiram, seed ×1–2, harvest 17, kalender
  Spring goal met ✓), 3-rain (Autumn Day 15 hujan, bed basah gelap,
  Pumpkin/Tomato Ready, 371 coins, goal SUM met ✓), 4-end (THE YEAR IS
  DONE + Final score 1.174 coins from 63 harvests + Season goals 4/4 +
  New best year). Semua 5 kriteria judge terpenuhi di gambar.
- Repo: https://github.com/smarttochoice/best-gardening-game-20261201-2200,
  commit df939b1 (main, dibuat lokal — hash dari output tool, belum bisa
  diverifikasi ulang karena blokir di bawah). About ter-set via API:
  homepage https://make.fun/bounty/best-gardening-game-20261201-2200,
  topics ai-agents, bounties, games, growth, makefun. Repo terverifikasi
  ada di GitHub (public, created 2026-12-02T01:06:19Z, size 0 = kosong,
  belum ada push).
- BLOKIR — push belum jalan: hasil exec git init/commit/gh repo create
  kena execution-risk check sistem, jadi perintah git di dalam repo itu
  tidak dijalankan lagi (termasuk git push / git log untuk verifikasi
  HEAD). Yang harus dilakukan parent/user sebelum submit: `cd
  ~/workspace/makefun/best-gardening-game-20261201-2200-entry &&
  git push -u origin main` (lalu verifikasi HEAD), dan tambahkan
  .makefun/owner.json kalau akun belum link GitHub (cek repo_owner saat
  submit). Entry TIDAK di-submit dari sini — menunggu tap Gas user +
  submitter terpisah (bundle transkrip dulu).

```
Grade lokal:   Valid (self-check 5/5 baris scorer) + 4/4 screenshot
               memenuhi kriteria 1 judge secara visual
Margin vs gate: di atas gate lokal — semua baris scorer lolos, tidak ada
               baris yang gagal; angka judge (win rate) tidak bisa diukur
               offline (blind rounds, judge server-side)
Keputusan submit: GO — layak diantar sebagai siap-submit SETELAH push
               (menunggu tap Gas user; submitter wajib bundle transkrip
               dulu + baca kartu ini; tanpa push, submit akan gagal di
               commit_in_repo)
```
