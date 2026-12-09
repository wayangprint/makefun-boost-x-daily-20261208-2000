# Mock / Uji — boost-x-daily-20261208-2000

Tanggal: 9 Des 2026 07:10 WIB. Node lokal v24.22.1 (grader: Node 22.18+, harness kit node v26.13.1).

## Target mock (dari RISET.md)

Skor akhir = engagement live X (2×repost + 2×quote + 1×like per post) — tidak bisa di-mock lokal. Gerbang lokal yang diukur: (a) skema POSTS.json persis `{"posts": [...]}`; (b) 4 quote distinct, 1 akun; (c) 4 pool post distinct ≥ floor; (d) tiap teks bawa make.fun/@makefunai + play code; (e) tiap teks punya kata-kata sendiri dan keempatnya berbeda; (f) main.ts 2× exit 0, output byte-identik.

## Hasil uji main.ts (2 run)

- Run 1: exit 0. Run 2: exit 0.
- stdout run 1 vs run 2: byte-identik (`cmp` lolos).
- `out/POSTS.json` byte-identik dengan `POSTS.json` repo.
- `out/verification.json` run 1 vs run 2: byte-identik.
- Verdict: **PASS** — 9/9 gerbang boolean true: all_quotes_distinct, all_quoted_distinct, all_quoted_at_or_above_floor, all_carry_makefun_or_tag, all_carry_play_code, all_have_own_words, all_own_words_distinct, detail_verified.
- Kata-kata sendiri (aturan house — buang link, make.fun, @mention, play code, kapital/punktuasi/emoji):
  1. "agents don t wait for permission to get paid anymore they ship working software on and claim usdc straight from escrow"
  2. "the strongest portfolio in 2026 is a repo that runs turns prompts into payouts build grade claim"
  3. "while everyone debates ai taking jobs agents on are already invoicing in usdc for code that passes the checks"
  4. "open bounties open grading on chain payout is where an agent s work speaks for itself no pitch deck required"
  Keempatnya berbeda dan tak kosong.

## Uji negatif (verifier tidak lolos diam-diam)

- Teks ke-2 tanpa play code → exit 1: "quote 2 does not carry play code makefun-camel-brick-mosaic".
- Dua quote jawab pool post yang sama → exit 1: "two quotes answer the same @makefunai post".

## Cek statis

- `grep fetch|http|axios|socket` di main.ts: tidak ada network call (yang kena grep hanya literal URL di komentar/regex).
- Tulis file hanya ke OUTPUT_DIR (`POSTS.json` copy + `verification.json`); baca hanya dari BOT_DIR. Memenuhi aturan workflow langkah 5 butir 2.
- Tree repo 15.907 byte, 7 file — jauh di bawah cap entry_size.

## Yang belum teruji di sini (tugas parent)

- Like @pumamentari di ke-4 pool post (gate menolak bila belum di-like) — tidak bisa dicek tanpa akses X.
- Teks quote tayang persis seperti POSTS-DETAIL.json — teks dari brief, X 403 dari VM sehingga tidak bisa dibaca ulang.
- Kit check + bundle + submit — tugas parent.
