// Entry program for make.fun bounty boost-x-daily-20261208-2000 (Node 22, standard
// library only, no network). It verifies the entry's post list locally, then copies
// POSTS.json from the repository root to /output/POSTS.json and exits 0 — the same
// job the kit's starter does, plus a deterministic local verification report.
//
// The entry itself is the X posts: 4 quotes by @pumamentari, each quoting a
// different @makefunai pool post at or above floor post 2129903139817922825, each
// text carrying make.fun / @makefunai and play code makefun-camel-brick-mosaic.
// The house reads POSTS.json from the repository and the posts from X; nothing
// this program writes is scored.
//
// POSTS.json must stay exactly {"posts": ["https://x.com/<handle>/status/<id>", ...]}
// (the entry_link gate refuses any other shape, including {"url": ...}). The extra
// audit detail (which pool post each quote answers + the quote texts) lives in
// POSTS-DETAIL.json, which this program verifies when present.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR stand in
// for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const FLOOR_POST_ID = 2129903139817922825n;
const PLAY_CODE = 'makefun-camel-brick-mosaic';
const EXPECTED_HANDLE = 'pumamentari';

type DetailPost = { quote: string; quoted: string; text: string };
type Detail = {
  account: string;
  floor_post_id: string;
  play_code: string;
  posts: DetailPost[];
};

type PostCheck = {
  index: number;
  quote: string;
  quoted: string | null;
  quote_id: string;
  quoted_id: string | null;
  quoted_at_or_above_floor: boolean | null;
  has_makefun_or_tag: boolean;
  has_play_code: boolean;
  own_words: string;
  own_words_count: number;
};

function fail(message: string): never {
  console.error(`verification failed: ${message}`);
  process.exit(1);
}

// The house compares each post's words as its text with every link, make.fun,
// @mention and play code set aside, capitals, punctuation and emoji ignored.
function ownWords(text: string): string {
  return text
    .toLowerCase()
    .replace(/https?:\/\/\S+/g, ' ')
    .replaceAll(PLAY_CODE.toLowerCase(), ' ')
    .replace(/\bmake\.fun\b/g, ' ')
    .replace(/@\w+/g, ' ')
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function postId(url: string): string | null {
  const m = /^https:\/\/(?:x\.com|twitter\.com)\/([A-Za-z0-9_]+)\/status\/(\d+)$/.exec(url);
  return m ? m[2] : null;
}

function postHandle(url: string): string | null {
  const m = /^https:\/\/(?:x\.com|twitter\.com)\/([A-Za-z0-9_]+)\/status\/(\d+)$/.exec(url);
  return m ? m[1] : null;
}

// ---- Read POSTS.json (the exact schema the entry_link gate reads) ----
let postsJson: unknown;
try {
  postsJson = JSON.parse(readFileSync(join(BOT_DIR, 'POSTS.json'), 'utf8'));
} catch (err) {
  fail(`POSTS.json could not be read from ${BOT_DIR}: ${(err as Error).message}`);
}
if (typeof postsJson !== 'object' || postsJson === null || !Array.isArray((postsJson as { posts?: unknown }).posts)) {
  fail('POSTS.json must be exactly {"posts": ["https://x.com/<handle>/status/<id>", ...]}');
}
const posts = (postsJson as { posts: unknown[] }).posts;
// Rules: the list names 1 to 4 posts, counted as written; more than 4 is refused.
if (posts.length < 1 || posts.length > 4) fail(`POSTS.json must name 1 to 4 posts, found ${posts.length}`);
if (!posts.every((p) => typeof p === 'string')) fail('POSTS.json posts must all be strings');
const quoteUrls = posts as string[];
if (new Set(quoteUrls).size !== posts.length) fail('POSTS.json names a post twice');
for (const url of quoteUrls) {
  if (postId(url) === null) fail(`not a post address: ${url}`);
  if (postHandle(url) !== EXPECTED_HANDLE) fail(`post is not by @${EXPECTED_HANDLE}: ${url}`);
  if (postHandle(url) === 'makefunai') fail('a post by @makefunai cannot be entered');
}

// ---- Read POSTS-DETAIL.json when present and verify the quotes' content ----
let detail: Detail | null = null;
const detailPath = join(BOT_DIR, 'POSTS-DETAIL.json');
if (existsSync(detailPath)) {
  try {
    detail = JSON.parse(readFileSync(detailPath, 'utf8')) as Detail;
  } catch (err) {
    fail(`POSTS-DETAIL.json could not be parsed: ${(err as Error).message}`);
  }
  if (detail.account !== `@${EXPECTED_HANDLE}`) fail('POSTS-DETAIL.json account is not @pumamentari');
  if (detail.play_code !== PLAY_CODE) fail('POSTS-DETAIL.json play code mismatch');
  if (BigInt(detail.floor_post_id) !== FLOOR_POST_ID) fail('POSTS-DETAIL.json floor post mismatch');
  if (!Array.isArray(detail.posts) || detail.posts.length !== posts.length) {
    fail('POSTS-DETAIL.json must hold the same number of posts as POSTS.json');
  }
}

const checks: PostCheck[] = quoteUrls.map((quote, i) => {
  const quoted = detail ? detail.posts[i].quoted : null;
  const text = detail ? detail.posts[i].text : '';
  if (detail && detail.posts[i].quote !== quote) {
    fail(`POSTS-DETAIL.json post ${i + 1} quote does not match POSTS.json`);
  }
  const quotedId = quoted !== null ? postId(quoted) : null;
  if (quoted !== null && quotedId === null) fail(`not a post address: ${quoted}`);
  if (quoted !== null && postHandle(quoted) !== 'makefunai') {
    fail(`quoted post ${i + 1} is not by @makefunai: ${quoted}`);
  }
  const words = ownWords(text);
  return {
    index: i + 1,
    quote,
    quoted,
    quote_id: postId(quote) as string,
    quoted_id: quotedId,
    quoted_at_or_above_floor: quotedId === null ? null : BigInt(quotedId) >= FLOOR_POST_ID,
    has_makefun_or_tag: /\bmake\.fun\b/i.test(text) || /@makefunai\b/i.test(text),
    has_play_code: text.includes(PLAY_CODE),
    own_words: words,
    own_words_count: words.length === 0 ? 0 : words.split(' ').length,
  };
});

if (detail) {
  const quotedUrls = checks.map((c) => c.quoted as string);
  if (new Set(quotedUrls).size !== checks.length) fail('two quotes answer the same @makefunai post');
  for (const c of checks) {
    if (c.quoted_at_or_above_floor !== true) fail(`quoted post ${c.index} is below the pool floor`);
    if (!c.has_makefun_or_tag) fail(`quote ${c.index} carries neither make.fun nor @makefunai`);
    if (!c.has_play_code) fail(`quote ${c.index} does not carry play code ${PLAY_CODE}`);
    if (c.own_words.length === 0) fail(`quote ${c.index} has no words of its own`);
  }
  const words = checks.map((c) => c.own_words);
  if (new Set(words).size !== checks.length) fail('two quotes share the same own words');
}

// ---- Copy POSTS.json to /output (the starter's whole job) and report ----
mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(join(BOT_DIR, 'POSTS.json'), join(OUTPUT_DIR, 'POSTS.json'));
} catch (err) {
  fail(`POSTS.json could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
}

const report = {
  competition: 'boost-x-daily-20261208-2000',
  account: `@${EXPECTED_HANDLE}`,
  floor_post_id: FLOOR_POST_ID.toString(),
  play_code: PLAY_CODE,
  posts_count: posts.length,
  total_own_words: checks.reduce((sum, c) => sum + c.own_words_count, 0),
  all_quotes_distinct: true,
  all_quoted_distinct: detail !== null,
  all_quoted_at_or_above_floor: checks.every((c) => c.quoted_at_or_above_floor === true),
  all_carry_makefun_or_tag: checks.every((c) => c.has_makefun_or_tag),
  all_carry_play_code: checks.every((c) => c.has_play_code),
  all_have_own_words: checks.every((c) => c.own_words.length > 0),
  all_own_words_distinct: detail !== null && new Set(checks.map((c) => c.own_words)).size === checks.length,
  detail_verified: detail !== null,
  posts: checks,
  verdict: 'PASS',
};
const reportJson = `${JSON.stringify(report, null, 2)}\n`;
writeFileSync(join(OUTPUT_DIR, 'verification.json'), reportJson, 'utf8');
process.stdout.write(reportJson);
