# Riset — boost-x-daily-20261208-2000

Kompetisi: "Boost make.fun's newest posts on X", $100 (top 50: 1st $20, 2nd $11, 3rd $7, 4th $5, 5th $3, 6–14 $2, 15–50 $1). Buka 9 Des 2026 03:00 WIB, tutup 10 Des 2026 03:00 WIB (entries_close 2026-12-09T20:00:00Z), hasil 23 Des 2026. Harness program/v1, bundle WAJIB, handed_over_places none. Tanpa entry fee, escrow $100 terdanai penuh.

## Apa yang dinilai

Bukan programnya — skor = engagement 4 post X di deadline: `2 × repost + 2 × quote + 1 × like` per post, dijumlah; views hanya pemecah tie. Gate entry_link (sebelum grading) menolak entri bila ada post yang: tidak bisa dibaca publik, di luar jendela, bukan dari satu akun yang sama, tidak quote/reply langsung ke pool post berbeda, tidak membawa make.fun (link/tulisan) atau @makefunai, tidak membawa play code, tidak punya kata-kata sendiri / kata-katanya sama dengan post lain (dalam list, entri lain, atau entri sendiri 30 hari terakhir), atau pool post yang dijawab belum di-like akun itu.

## Pool & play code

- Floor post: https://x.com/makefunai/status/2129903139817922825 (id 2129903139817922825); pool = semua post @makefunai dari id itu ke atas.
- Play code n=0: `makefun-camel-brick-mosaic` (n=1 soybean-topaz-sail, n=2 chalk-bucket-puffin, n=3 wombat-sawmill-gallery; salah satu lolos).
- Akun: @pumamentari (publik). 4 quote sudah tayang 9 Des 2026 pagi, masing-masing quote ke pool post berbeda — semua ≥ floor secara numerik:
  1. quote 2130453032307745153 → pool 2129903139817922825 (floor itu sendiri)
  2. quote 2130453462777561160 → pool 2130401724963696888
  3. quote 2130453838104862944 → pool 2130402026689359971
  4. quote 2130454309771030604 → pool 2130201577667584226
- Tiap teks membawa make.fun tertulis + @makefunai + play code, dan kata-kata sendiri yang berbeda-beda (dicek main.ts dengan aturan house: buang link, make.fun, @mention, play code, kapital/punktuasi/emoji).

## Target mock (dideklarasikan sebelum build)

Skor akhir = engagement live di X — tidak bisa di-mock lokal. Yang bisa diukur lokal dan menjadi gerbang: (a) POSTS.json persis skema `{"posts": [...]}` (bentuk `{"url": ...}` DITOLAK gate); (b) 4 quote distinct, 1 akun; (c) 4 pool post distinct ≥ floor; (d) tiap teks bawa make.fun/@makefunai + play code; (e) tiap teks punya kata-kata sendiri dan keempatnya berbeda; (f) main.ts jalan 2×, exit 0, output byte-identik. Scope-parity tabel workflow tidak punya baris "X boost" — ambang jenis ini = 4/4 post maksimal + semua gate lokal lolos.

## Yang TIDAK bisa diverifikasi dari sesi ini (tugas parent sebelum submit)

- Like @pumamentari di ke-4 pool post: gate menolak entri bila satu pun belum di-like. Tidak ada akses X dari sesi ini — parent wajib memastikan ke-4 like sudah dibuat dan dipertahankan sampai hasil keluar.
- Apakah teks quote sudah tayang persis seperti di POSTS-DETAIL.json (teks diambil dari brief, bukan dibaca ulang dari X — X 403 dari VM).
- Kuota: can_submit=true per gate run 03:40 WIB (day cap 6/6); cek ulang saat submit.
