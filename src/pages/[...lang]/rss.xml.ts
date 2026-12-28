import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { ui, url, slugOf, langPaths, postsFor, type Lang } from '../../i18n';
export const getStaticPaths = () => langPaths();
export async function GET({ props, site }: APIContext) {
  const lang = props.lang as Lang;
  return rss({
    title: ui[lang].siteTitle,
    description: ui[lang].tagline,
    site: site!,
    items: (await postsFor(lang)).map((p) => ({
      title: p.data.title, description: p.data.description, pubDate: p.data.date,
      link: url(lang, `posts/${slugOf(p.id)}/`),
    })),
  });
}
