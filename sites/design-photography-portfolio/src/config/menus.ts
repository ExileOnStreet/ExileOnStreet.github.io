import { siteConfig } from '@/site.config'
import { stripBase, withBase } from '@/utils/withBase'
export const getMenus = (textMap, locale) => {
  const target = locale === 'zh' ? '' : `/${locale}`;
  const hasAnimate = locale === 'en';
  const getHref = (str) => withBase(`${target}${str}`);
  const checkActive = (restr) => (path) => (new RegExp(`^${target}${restr}`)).test(stripBase(path))
  return [{
    label: textMap['all'],
    href: getHref('/'),
    isActive: (path) => ['/', ''].map((str) => `${target}${str}`).includes(stripBase(path)),
    hasAnimate,
    // icon: 'icon-[fa-solid--home]',
  }, {
    label: textMap['works'],
    href: getHref('/works/'),
    isActive: checkActive("\/works\/?$"),
    hasAnimate,
    // icon: 'icon-[carbon--workspace]',
  }, {
    label: textMap['about'],
    href: getHref('/about/'),
    isActive: checkActive("\/about\/?$"),
    hasAnimate,
    // icon: 'icon-[cib--about-me]',
  }, ...(siteConfig.email ? [{
    label: textMap['contact'],
    href: `mailto:${siteConfig.email}`,
    isActive: (path) => false,
    hasAnimate,
    // icon: 'icon-[mdi--contact-mail]',
  }] : [])];
}
