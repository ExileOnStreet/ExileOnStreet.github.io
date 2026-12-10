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

export type SiteConfig = {
  name: string;
  description: string;
  homeAsciiArt: string;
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
  homeAsciiArt: `▓█████  ███▄    █ ▄▄▄█████▓ ██▀███   ▒█████   ██▓███   ██▓ ▄████▄
▓█   ▀  ██ ▀█   █ ▓  ██▒ ▓▒▓██ ▒ ██▒▒██▒  ██▒▓██░  ██▒▓██▒▒██▀ ▀█
▒███   ▓██  ▀█ ██▒▒ ▓██░ ▒░▓██ ░▄█ ▒▒██░  ██▒▓██░ ██▓▒▒██▒▒▓█    ▄
▒▓█  ▄ ▓██▒  ▐▌██▒░ ▓██▓ ░ ▒██▀▀█▄  ▒██   ██░▒██▄█▓▒ ▒░██░▒▓▓▄ ▄██▒
░▒████▒▒██░   ▓██░  ▒██▒ ░ ░██▓ ▒██▒░ ████▓▒░▒██▒ ░  ░░██░▒ ▓███▀ ░
░░ ▒░ ░░ ▒░   ▒ ▒   ▒ ░░   ░ ▒▓ ░▒▓░░ ▒░▒░▒░ ▒▓▒░ ░  ░░▓  ░ ░▒ ▒  ░
 ░ ░  ░░ ░░   ░ ▒░    ░      ░▒ ░ ▒░  ░ ▒ ▒░ ░▒ ░      ▒ ░  ░  ▒
   ░      ░   ░ ░   ░        ░░   ░ ░ ░ ░ ▒  ░░        ▒ ░░
   ░  ░         ░             ░         ░ ░            ░  ░ ░
                                                        ░`,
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
