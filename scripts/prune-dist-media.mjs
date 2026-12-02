#!/usr/bin/env node
// ビルド出力先（dist-blog / dist-gallery）の media/ から、
// そのサイトの記事で使っていない画像ディレクトリを削除する。

import { readdir, readFile, rm } from 'node:fs/promises';
import { join } from 'node:path';

const root = new URL('../', import.meta.url).pathname;
const variant = process.env.SITE_VARIANT === 'gallery' ? 'gallery' : 'blog';
const outDir = process.env.OUT_DIR ?? (variant === 'gallery' ? 'dist-gallery' : 'dist-blog');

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
  if (!match) return { site: 'blog', photoIds: [] };
  const fm = match[1];
  const siteMatch = fm.match(/^site:\s*(blog|gallery)\s*$/m);
  const site = siteMatch ? siteMatch[1] : 'blog';
  const photoIds = [...fm.matchAll(/^\s*photoId:\s*["']?([^"'\s#]+)["']?\s*$/gm)].map((m) => m[1]);
  return { site, photoIds };
}

async function main() {
  const postsRoot = join(root, 'src', 'content', 'posts');
  const files = await walkMarkdown(postsRoot);
  const keep = new Set();

  for (const file of files) {
    const raw = await readFile(file, 'utf8');
    const { site, photoIds } = parseFrontmatter(raw);
    if (site === variant) {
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
