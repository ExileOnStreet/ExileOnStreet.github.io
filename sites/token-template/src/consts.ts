import profile from "@profile";

export const SITE_TITLE = profile.name;
export const SITE_DESCRIPTION = `ASCII and AA text art by ${profile.name}, with a generator that draws your text in FIGlet fonts.`;
// Placeholder subtitle under the hero title.
export const QUOTE = "ascii · aa · text art";
export const NAV_LINKS: Array<{ title: string; href?: string }> = [
  { title: "Generator", href: "/#generator" },
  { title: "Corner", href: "/#corner" },
  ...profile.socials.map((social) => ({ title: social.label, href: social.url })),
];
