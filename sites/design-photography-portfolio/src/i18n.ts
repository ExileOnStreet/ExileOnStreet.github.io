import { stripBase, withBase } from "@/utils/withBase";

export const locales = ["zh", "zh-hant", "en", "ja"] as const;
export type Locale = (typeof locales)[number];

// The default locale is served without a prefix: `/works/` rather than `/zh/works/`.
export const defaultLocale: Locale = "zh";

export const localeNames: Record<Locale, string> = {
  zh: "简体中文",
  "zh-hant": "繁體中文",
  en: "English",
  ja: "日本語",
};

export const htmlLang: Record<Locale, string> = {
  zh: "zh-CN",
  "zh-hant": "zh-Hant",
  en: "en",
  ja: "ja",
};

const strings = {
  zh: {
    description: "影像日志：按相册整理的照片。",
    nav: { all: "全部", works: "相册", about: "关于", contact: "联系" },
    menu: "菜单",
    footerMenu: "页脚",
    mainSite: "返回主站",
    language: "语言",
    theme: "切换深色模式",
    shuffle: "打乱照片顺序",
    shuffleShort: "打乱",
    contactSheet: "底片索引",
    frames: (n: number) => `${n} 张`,
    albumsCount: (n: number) => `${n} 册`,
    allAlbums: "全部相册",
    openAlbum: "查看",
    lightbox: { close: "关闭", prev: "上一张", next: "下一张" },
    album: { prev: "上一个", next: "下一个" },
    photo: (album: string, n: number) => `${album}，第 ${n} 张`,
    top: "返回顶部",
    rights: "保留所有权利。",
    notFound: { title: "糟糕！", text: "要访问的页面不存在。", home: "返回首页" },
  },
  "zh-hant": {
    description: "影像日誌：按相簿整理的照片。",
    nav: { all: "全部", works: "相簿", about: "關於", contact: "聯絡" },
    menu: "選單",
    footerMenu: "頁尾",
    mainSite: "返回主站",
    language: "語言",
    theme: "切換深色模式",
    shuffle: "打亂照片順序",
    shuffleShort: "打亂",
    contactSheet: "底片索引",
    frames: (n: number) => `${n} 張`,
    albumsCount: (n: number) => `${n} 冊`,
    allAlbums: "全部相簿",
    openAlbum: "檢視",
    lightbox: { close: "關閉", prev: "上一張", next: "下一張" },
    album: { prev: "上一個", next: "下一個" },
    photo: (album: string, n: number) => `${album}，第 ${n} 張`,
    top: "回到頂部",
    rights: "保留所有權利。",
    notFound: { title: "糟糕！", text: "要造訪的頁面不存在。", home: "返回首頁" },
  },
  en: {
    description: "A visual log: photos, collected in albums.",
    nav: { all: "All", works: "Albums", about: "About", contact: "Contact" },
    menu: "Menu",
    footerMenu: "Footer",
    mainSite: "Back to main site",
    language: "Language",
    theme: "Toggle dark mode",
    shuffle: "Shuffle photos",
    shuffleShort: "Shuffle",
    contactSheet: "Contact Sheet",
    frames: (n: number) => `${n} frames`,
    albumsCount: (n: number) => `${n} albums`,
    allAlbums: "All albums",
    openAlbum: "Open",
    lightbox: { close: "Close", prev: "Previous photo", next: "Next photo" },
    album: { prev: "Previous", next: "Next" },
    photo: (album: string, n: number) => `${album}, photo ${n}`,
    top: "Back to top",
    rights: "All rights reserved.",
    notFound: { title: "Oops!", text: "The page you are looking for does not exist.", home: "Go home" },
  },
  ja: {
    description: "フォトログ：アルバムごとにまとめた写真。",
    nav: { all: "すべて", works: "アルバム", about: "概要", contact: "連絡" },
    menu: "メニュー",
    footerMenu: "フッター",
    mainSite: "メインサイトへ戻る",
    language: "言語",
    theme: "ダークモードを切り替え",
    shuffle: "写真をシャッフル",
    shuffleShort: "シャッフル",
    contactSheet: "コンタクトシート",
    frames: (n: number) => `${n} 枚`,
    albumsCount: (n: number) => `${n} アルバム`,
    allAlbums: "すべてのアルバム",
    openAlbum: "開く",
    lightbox: { close: "閉じる", prev: "前の写真", next: "次の写真" },
    album: { prev: "前へ", next: "次へ" },
    photo: (album: string, n: number) => `${album}、${n} 枚目`,
    top: "トップに戻る",
    rights: "無断転載を禁じます。",
    notFound: { title: "おっと！", text: "お探しのページは見つかりません。", home: "ホームへ" },
  },
} satisfies Record<Locale, unknown>;

export type Strings = (typeof strings)[Locale];

export function t(locale: Locale): Strings {
  return strings[locale];
}

function prefix(locale: Locale): string {
  return locale === defaultLocale ? "" : `/${locale}`;
}

/** A root-relative path inside this site (such as `/works/`) for the given locale, with the base path. */
export function localeHref(locale: Locale, path = "/"): string {
  return withBase(`${prefix(locale)}${path}`);
}

/** Splits a request path into its locale and the path within that locale. */
export function parsePath(pathname: string): { locale: Locale; path: string } {
  const path = stripBase(pathname);
  for (const locale of locales) {
    const p = prefix(locale);
    if (p && (path === p || path.startsWith(`${p}/`))) {
      return { locale, path: path.slice(p.length) || "/" };
    }
  }
  return { locale: defaultLocale, path: path || "/" };
}

/** `getStaticPaths` entries for a `[...lang]` route, one per locale. */
export function localeStaticPaths() {
  return locales.map((locale) => ({
    params: { lang: locale === defaultLocale ? undefined : locale },
    props: { locale },
  }));
}
