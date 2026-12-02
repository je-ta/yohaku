import { getCollection } from 'astro:content';
import { byNewest } from './gallery';

export type SiteVariant = 'tech' | 'r18';

export interface SiteConfig {
  variant: SiteVariant;
  isAdult: boolean;
  defaultSiteUrl: string;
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
  tech: {
    variant: 'tech',
    isAdult: false,
    defaultSiteUrl: 'https://tech.yohakuhub.com',
    name: 'yohaku tech',
    brand: 'yohaku',
    brandSub: 'Local AI & Benchmarks',
    homeTitle: 'yohaku tech — ローカルAI画像生成の実測記録',
    homeEyebrow: 'Local AI & Benchmarks',
    homeHeading: 'ローカルAI画像生成の実測記録',
    homeLead:
      'RTX 2080 SUPER（8GB VRAM）と ComfyUI を使った、画像生成モデルの速度比較・高速化・レイアウト検証の記録。',
    description:
      'RTX 2080 SUPER（8GB VRAM）でのMOSS-Image・Z-Image Turbo実測比較、高速化、B-BOXレイアウト検証の記録。',
    footerNote: 'ローカル画像生成の実測ログ。',
    photoUnit: '画像',
    aboutEyebrow: 'About',
    aboutLead:
      'RTX 2080 SUPER（8GB VRAM）と ComfyUI を使い、ローカル画像生成モデルの生成速度・画質・設定を実測ベースで記録している技術メモです。',
    rssTitle: 'yohaku tech',
    rssDescription: 'ローカルAI画像生成の実測ベンチマークと検証メモ。',
  },
  r18: {
    variant: 'r18',
    isAdult: true,
    defaultSiteUrl: 'https://r18.yohakuhub.com',
    name: 'yohaku r18',
    brand: 'yohaku r18',
    brandSub: 'AI NSFW Gallery & Logs',
    homeTitle: 'yohaku r18 — AI画像生成 NSFWギャラリー＆検証ログ',
    homeEyebrow: 'R-18 / AI NSFW Gallery',
    homeHeading: 'AI画像生成 NSFWギャラリー＆検証ログ',
    homeLead:
      'RTX 2080 SUPER（8GB VRAM）と ComfyUI での MOSS-Image 生成ギャラリー、LoRA・プロンプト検証の記録（18歳未満閲覧禁止）。',
    description:
      'RTX 2080 SUPER（8GB VRAM）でのMOSS-Image NSFW生成ギャラリー、LoRA・プロンプトキャッシュ検証の記録（18歳未満閲覧禁止）。',
    footerNote: '18歳未満閲覧禁止。AI画像生成の検証とギャラリー。',
    photoUnit: '生成画像',
    aboutEyebrow: 'About (R-18)',
    aboutLead:
      'ローカル環境（RTX 2080 SUPER 8GB / ComfyUI）で生成した成人向け（NSFW）AI 画像ギャラリーと、LoRA・プロンプト検証の記録をまとめています。18歳未満の方の閲覧はご遠慮ください。',
    rssTitle: 'yohaku r18',
    rssDescription: 'ローカルAI画像生成のNSFWギャラリーとLoRA・プロンプト検証ログ（18歳未満閲覧禁止）。',
  },
};

export function getSiteVariant(): SiteVariant {
  const raw = process.env.SITE_VARIANT ?? import.meta.env.SITE_VARIANT;
  return raw === 'r18' ? 'r18' : 'tech';
}

export function getSiteConfig(): SiteConfig {
  return CONFIGS[getSiteVariant()];
}

export async function getSitePosts() {
  const { isAdult } = getSiteConfig();
  const all = await getCollection('posts');
  return all.filter((post) => Boolean(post.data.adult) === isAdult).sort(byNewest);
}
