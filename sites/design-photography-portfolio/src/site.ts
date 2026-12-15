import profile from "@profile";

export const site = {
  title: profile.name,
  author: profile.name,
  email: profile.email,
  // The main site's home page, outside this site's base path; link to it without `withBase`.
  mainSiteUrl: "/",
};
