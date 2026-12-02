import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { satteri } from '@astrojs/markdown-satteri';
import { inlinePhotos } from './src/lib/inline-photos.mjs';

const variant = process.env.SITE_VARIANT === 'r18' ? 'r18' : 'tech';
const defaultSite =
  variant === 'r18' ? 'https://r18.yohakuhub.com' : 'https://tech.yohakuhub.com';
const defaultOutDir = variant === 'r18' ? './dist-r18' : './dist-tech';

const site = process.env.SITE_URL ?? defaultSite;
const base = process.env.BASE_PATH ?? '/';
const outDir = process.env.OUT_DIR ?? defaultOutDir;

export default defineConfig({
  site,
  base,
  outDir,
  trailingSlash: 'ignore',
  // v7 の既定は 'jsx' だが、日本語の文中の改行が空白に化けるので HTML 準拠に戻す
  compressHTML: true,
  build: {
    format: 'directory',
    // ページ内の画像はほぼ全部 <img> 直書きなので、ビルド時に最適化せず素直に配る
    inlineStylesheets: 'auto',
  },
  integrations: [sitemap()],
  markdown: {
    shikiConfig: { theme: 'github-dark-dimmed', wrap: true },
    // 本文中に `![alt](photo:<photoId>)` と書くと生成済み画像を差し込む
    processor: satteri({ hastPlugins: [inlinePhotos({ base })] }),
  },
});
