import { getCollection } from 'astro:content';
import { byNewest } from './gallery';

export type SiteVariant = 'blog' | 'gallery';

export interface SiteConfig {
  variant: SiteVariant;
  isAdult: boolean;
  defaultSiteUrl: string;
  siblingUrl: string;
  siblingLabel: string;
  name: string;
  brand: string;
  brandSub: string;
  homeTitle: string;
  homeEyebrow: string;
  homeHeading: string;
  homeLead: string;
  description: string;
  footerNote: string;
  photoUnit: string;
  aboutEyebrow: string;
  aboutLead: string;
  rssTitle: string;
  rssDescription: string;
}

const CONFIGS: Record<SiteVariant, SiteConfig> = {
  blog: {
    variant: 'blog',
    isAdult: true,
    defaultSiteUrl: 'https://blog.yohakuhub.com',
    siblingUrl: 'https://gallery.yohakuhub.com/',
    siblingLabel: 'Gallery',
    name: 'yohaku blog',
    brand: 'yohaku',
    brandSub: 'AI Image Gen Blog (R-18)',
    homeTitle: 'yohaku blog — ローカルAI画像生成の検証ブログ（R-18）',
    homeEyebrow: 'R-18 / Local AI Blog',
    homeHeading: 'ローカルAI画像生成の検証ブログ',
    homeLead:
      'RTX 2080 SUPER（8GB VRAM）と ComfyUI を使った、MOSS-Image・Z-Image Turbo の比較、高速化、LoRA・プロンプト検証の記録（18歳未満閲覧禁止）。',
    description:
      'RTX 2080 SUPER（8GB VRAM）でのMOSS-Image・Z-Image Turbo比較、高速化、プロンプトキャッシュ、LoRA検証のブログ（R-18）。',
    footerNote: '18歳未満閲覧禁止。ローカルAI画像生成の検証ブログ。',
    photoUnit: '画像',
    aboutEyebrow: 'About (R-18)',
    aboutLead:
      'RTX 2080 SUPER（8GB VRAM）と ComfyUI を使い、ローカル画像生成モデルの比較・高速化・LoRA・NSFW プロンプト検証を実測ベースで記録している成人向けブログです。18歳未満の方の閲覧はご遠慮ください。',
    rssTitle: 'yohaku blog',
    rssDescription: 'ローカルAI画像生成の実測ベンチマーク・LoRA・プロンプト検証ブログ（R-18）。',
  },
  gallery: {
    variant: 'gallery',
    isAdult: true,
    defaultSiteUrl: 'https://gallery.yohakuhub.com',
    siblingUrl: 'https://blog.yohakuhub.com/',
    siblingLabel: 'Blog',
    name: 'yohaku gallery',
    brand: 'yohaku gallery',
    brandSub: 'AI R-18 Image Gallery',
    homeTitle: 'yohaku gallery — AIエロ画像ギャラリー（R-18）',
    homeEyebrow: 'R-18 / AI Image Gallery',
    homeHeading: 'AI生成 R-18 画像ギャラリー',
    homeLead:
      'MOSS-Image や LoRA を使ってローカル生成した成人向け（R-18）AI イラストのギャラリー集（18歳未満閲覧禁止）。',
    description:
      'MOSS-Image・LoRAでローカル生成した成人向け（R-18）AIイラストのギャラリー集（18歳未満閲覧禁止）。',
    footerNote: '18歳未満閲覧禁止。AI生成 R-18 画像ギャラリー。',
    photoUnit: '生成画像',
    aboutEyebrow: 'About (R-18)',
    aboutLead:
      'ローカル環境（RTX 2080 SUPER 8GB / ComfyUI）で生成した成人向け（R-18）AI イラストを並べるギャラリーサイトです。検証記事やプロンプトの解説はブログ側（blog.yohakuhub.com）にまとめています。18歳未満の方の閲覧はご遠慮ください。',
    rssTitle: 'yohaku gallery',
    rssDescription: 'ローカルAI生成の成人向け（R-18）画像ギャラリー。',
  },
};

export function getSiteVariant(): SiteVariant {
  const raw = process.env.SITE_VARIANT ?? import.meta.env.SITE_VARIANT;
  return raw === 'gallery' ? 'gallery' : 'blog';
}

export function getSiteConfig(): SiteConfig {
  return CONFIGS[getSiteVariant()];
}

export async function getSitePosts() {
  const { variant } = getSiteConfig();
  const all = await getCollection('posts');
  return all.filter((post) => post.data.site === variant).sort(byNewest);
}
