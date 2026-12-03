// Relative path: astro.config.mjs imports this file before Vite aliases exist.
import profile from '../../../profile/profile.json';

export const siteConfig = {
  title: profile.name,
	author: profile.name,
	description: "设计师、摄影师和创意艺术家——在这里展示您最好的作品!",
	email: profile.email,
	lang: "zh-CN",
	site: profile.siteUrl,
	themes: { dark: 'business', light: 'silk' },
	langs: ['zh', 'zh-hant', 'en', 'ja'],
};

export default siteConfig;
