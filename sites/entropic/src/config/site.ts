import profile from "@profile";
import sites from "@sites";

export type HomeItem = {
  label: string;
  href?: string;
  linkLabel?: string;
  external?: boolean;
  prefix?: string;
};

export type HomeSection = {
  title: string;
  items?: HomeItem[];
  volumes?: {
    include?: number[];
    exclude?: number[];
    sort?: "asc" | "desc";
    showEmpty?: boolean;
  };
};

export type HomeBanner = {
  /**
   * Typed and erased in turn, in this order; a single word stays still. Drawn in FIGlet's "Bloody" font at build
   * time: letters, digits, spaces and `! . - ? :`; case doesn't matter. Words it can't draw are skipped.
   */
  words: string[];
  /** A word matching `defaultText` uses `defaultArt`, which is also the banner when no word can be drawn. */
  defaultText: string;
  defaultArt: string;
};

export type SiteConfig = {
  name: string;
  description: string;
  homeBanner: HomeBanner;
  homeSections: HomeSection[];
};

// HomeScreen wraps at spaces and only links linkLabel within one wrapped line, so it must not contain spaces.
const aboutLinkLabel = "about-me";
// Reached through the about-me link instead of the Philes list.
const aboutSiteId = "grunge";

const obfuscateEmail = (email: string) => email.replace("@", " -at- ").replaceAll(".", " -dot- ");

export const siteConfig: SiteConfig = {
  name: profile.name,
  description: "A collection of visual experiments and portfolio templates.",
  homeBanner: {
    words: ["whoami?", "ex1l30nSt.", "Greeting"],
    defaultText: "entropic",
    defaultArt: `▓█████  ███▄    █ ▄▄▄█████▓ ██▀███   ▒█████   ██▓███   ██▓ ▄████▄
▓█   ▀  ██ ▀█   █ ▓  ██▒ ▓▒▓██ ▒ ██▒▒██▒  ██▒▓██░  ██▒▓██▒▒██▀ ▀█
▒███   ▓██  ▀█ ██▒▒ ▓██░ ▒░▓██ ░▄█ ▒▒██░  ██▒▓██░ ██▓▒▒██▒▒▓█    ▄
▒▓█  ▄ ▓██▒  ▐▌██▒░ ▓██▓ ░ ▒██▀▀█▄  ▒██   ██░▒██▄█▓▒ ▒░██░▒▓▓▄ ▄██▒
░▒████▒▒██░   ▓██░  ▒██▒ ░ ░██▓ ▒██▒░ ████▓▒░▒██▒ ░  ░░██░▒ ▓███▀ ░
░░ ▒░ ░░ ▒░   ▒ ▒   ▒ ░░   ░ ▒▓ ░▒▓░░ ▒░▒░▒░ ▒▓▒░ ░  ░░▓  ░ ░▒ ▒  ░
 ░ ░  ░░ ░░   ░ ▒░    ░      ░▒ ░ ▒░  ░ ▒ ▒░ ░▒ ░      ▒ ░  ░  ▒
   ░      ░   ░ ░   ░        ░░   ░ ░ ░ ░ ▒  ░░        ▒ ░░
   ░  ░         ░             ░         ░ ░            ░  ░ ░
                                                        ░`
  },
  homeSections: [
    {
      title: "TL;DR",
      items: [
        {
          label: profile.tagline ? `${profile.tagline} -> ${aboutLinkLabel}` : aboutLinkLabel,
          href: `/${aboutSiteId}/`,
          linkLabel: aboutLinkLabel
        }
      ]
    },
    {
      title: "Philes",
      items: sites
        .filter((entry) => entry.mount && entry.id !== aboutSiteId)
        .map((entry) => ({ label: entry.label, href: `/${entry.mount}/` }))
    },
    {
      title: "Research",
      items: [
        { label: "Binary Exploitation" },
        { label: "Windows Security" },
        { label: "IoT Security" },
        { label: "Automation" }
      ]
    },
    {
      title: "Contact",
      items: [
        ...(profile.email ? [{ label: obfuscateEmail(profile.email) }] : []),
        ...profile.socials.map((social) => ({
          label: `${social.id}@plt`,
          href: social.url,
          external: true,
          prefix: "~ call"
        }))
      ]
    }
  ]
};
