import rss from "@astrojs/rss";
import { getCollection } from "astro:content";
import { SITE_TITLE, SITE_DESCRIPTION } from "@/consts";
import { withBase } from "@/utils/withBase";

export async function GET(context) {
  const posts = await getCollection("blog");
  return rss({
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    site: new URL(withBase("/"), context.site),
    items: posts.map((post) => ({
      ...post.data,
      link: withBase(`/blog/${post.id}/`),
    })),
  });
}
