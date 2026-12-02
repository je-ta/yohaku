import type { APIContext } from 'astro';
import { postUrl } from '../lib/gallery';
import { getSiteConfig, getSitePosts } from '../lib/site';

export async function GET(context: APIContext) {
  const site = getSiteConfig();
  const posts = await getSitePosts();
  const origin = context.site ?? new URL(site.defaultSiteUrl);

  const lines = [
    `# ${site.name}`,
    '',
    `> ${site.description}`,
    '',
    site.aboutLead,
    '',
    '## 記事',
    '',
    ...posts.map((post) => {
      const href = new URL(postUrl(post.id), origin).href;
      const desc = post.data.description ? `: ${post.data.description}` : '';
      return `- [${post.data.title}](${href})${desc}`;
    }),
    '',
    '## このサイトについて',
    '',
    '- 環境: RTX 2080 SUPER（8GB VRAM / sm75）、Ryzen 9 3900XT、32GB RAM、Ubuntu 24.04',
    '- 生成環境: ComfyUI',
    '- 記事は Markdown で書き、Astro で静的生成している',
    '- 計測は 1×1 画像リクエストのみ（クライアント JS なし）',
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
