import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { clampWidth, coverImage, mediaUrl, postUrl } from '../lib/gallery';
import { getSiteConfig, getSitePosts } from '../lib/site';

export async function GET(context: APIContext) {
  const site = getSiteConfig();
  const posts = await getSitePosts();

  return rss({
    title: site.rssTitle,
    description: site.rssDescription,
    site: context.site ?? context.url.origin,
    items: posts.map((post) => {
      const photo = coverImage(post.data.images, post.data.cover);
      return {
        title: post.data.title,
        description: post.data.description,
        pubDate: post.data.date,
        link: postUrl(post.id),
        enclosure: {
          url: new URL(mediaUrl(photo, clampWidth(photo, 1280), 'webp'), context.site ?? context.url).href,
          type: 'image/webp',
          // 正確なバイト数は生成時に確定しないので 0（不明）として扱う
          length: 0,
        },
        categories: post.data.tags,
      };
    }),
    customData: '<language>ja</language>',
  });
}
