import type { APIContext } from 'astro';
import { getSiteConfig } from '../lib/site';

export function GET(context: APIContext) {
  const site = getSiteConfig();
  const origin = context.site ?? new URL(site.defaultSiteUrl);
  const sitemapUrl = new URL('/sitemap-0.xml', origin).href;

  const body = `User-agent: *
Allow: /

# 管理画面と計測用のエンドポイントは辿らせない
Disallow: /admin
Disallow: /admin/
Disallow: /__a.gif

# AI 検索・生成AIのクローラーは明示的に許可する。
User-agent: GPTBot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: Claude-SearchBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: Applebot-Extended
Allow: /

Sitemap: ${sitemapUrl}
`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
