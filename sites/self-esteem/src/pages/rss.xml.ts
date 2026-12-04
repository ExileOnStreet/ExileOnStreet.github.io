import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import type { APIContext } from 'astro';
import { SITE_NAME, profile } from '../site';
import { withBase } from '../utils/withBase';

export async function GET(context: APIContext) {
  const posts = (await getCollection('posts', ({ data }) => !data.draft)).sort(
    (a, b) => +b.data.date - +a.data.date,
  );

  return rss({
    title: SITE_NAME,
    description: 'A magazine on attention, motivation, and the inner life.',
    site: new URL(withBase('/'), context.site ?? profile.siteUrl),
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.date,
      description: post.data.excerpt,
      author: post.data.author,
      link: withBase(`/blog/${post.id}`),
      categories: post.data.tags,
    })),
  });
}
