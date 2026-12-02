#!/usr/bin/env node
// ビルド出力先（dist-tech / dist-r18）の media/ から、
// そのサイトの記事で使っていない画像ディレクトリを削除する。
// これにより tech サイトに r18 画像が混入するのを防ぐ。

import { readdir, readFile, rm } from 'node:fs/promises';
import { join } from 'node:path';

const root = new URL('../', import.meta.url).pathname;
const variant = process.env.SITE_VARIANT === 'r18' ? 'r18' : 'tech';
const wantAdult = variant === 'r18';
const outDir = process.env.OUT_DIR ?? (wantAdult ? 'dist-r18' : 'dist-tech');

async function walkMarkdown(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (entry.name.startsWith('_')) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walkMarkdown(full)));
    } else if (entry.name.endsWith('.md')) {
      files.push(full);
    }
  }
  return files;
}

function parseFrontmatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return { adult: false, photoIds: [] };
  const fm = match[1];
  const adultMatch = fm.match(/^adult:\s*(true|false)\s*$/m);
  const adult = adultMatch ? adultMatch[1] === 'true' : false;
  const photoIds = [...fm.matchAll(/^\s*photoId:\s*["']?([^"'\s#]+)["']?\s*$/gm)].map((m) => m[1]);
  return { adult, photoIds };
}

async function main() {
  const postsRoot = join(root, 'src', 'content', 'posts');
  const files = await walkMarkdown(postsRoot);
  const keep = new Set();

  for (const file of files) {
    const raw = await readFile(file, 'utf8');
    const { adult, photoIds } = parseFrontmatter(raw);
    if (adult === wantAdult) {
      for (const id of photoIds) keep.add(id);
    }
  }

  const mediaDir = join(root, outDir, 'media');
  let entries;
  try {
    entries = await readdir(mediaDir, { withFileTypes: true });
  } catch {
    console.log(`prune-dist-media (${variant}): ${outDir}/media が無いためスキップ`);
    return;
  }

  let removed = 0;
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    if (!keep.has(entry.name)) {
      await rm(join(mediaDir, entry.name), { recursive: true, force: true });
      removed += 1;
    }
  }

  console.log(
    `prune-dist-media (${variant}): ${keep.size} 枚を保持、${removed} 件の他サイト用画像を ${outDir}/media から除外`,
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
