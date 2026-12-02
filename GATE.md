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

## Verifikasi (diisi setelah build)

- (diisi setelah build)
