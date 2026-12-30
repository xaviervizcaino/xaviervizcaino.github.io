import { getCollection } from 'astro:content';

export const AUTHOR = 'Xavi Vizcaíno';
export const langs = ['ca', 'es', 'en'] as const;
export type Lang = (typeof langs)[number];
export const topics = ['ia', 'xarxes-neuronals', 'rl'] as const;
export type Topic = (typeof topics)[number];

export const ui = {
  ca: { theme: 'Canviar entre tema clar i fosc', siteTitle: 'El cau d’en Xavi', search: 'Cerca…', nav: 'Articles', projects: 'Projectes', latest: 'Últims articles', projectsTitle: 'Projectes', all: 'Tot', articleOne: 'Article', explicacioOne: 'Explicació', notaOne: 'Nota', article: 'Articles', explicacio: 'Explicacions', nota: 'Notes', minutes: 'min de lectura', toc: 'En aquesta pàgina', seeAll: 'Veure-ho tot', topicsTitle: 'Temes', cta: 'Llegir els articles', code: 'Codi', tagline: "Quadern de laboratori sobre IA, xarxes neuronals i aprenentatge per reforç.", home: 'Articles', about: 'Sobre mi', empty: 'Encara no hi ha articles.', missing: 'Sense traducció', aboutText: "Soc en Xavi Vizcaíno, enginyer industrial i màster en ciència de dades. Ara lidero projectes d'IA a Applus+ IDIADA, i aquí explico projectes personals i el que aprenc sobre IA, xarxes neuronals i aprenentatge per reforç.", disclaimer: 'Les opinions són personals.', topics: { ia: 'IA', 'xarxes-neuronals': 'Xarxes neuronals', rl: 'Reinforcement Learning' } },
  es: { theme: 'Cambiar entre tema claro y oscuro', siteTitle: 'La guarida de Xavi', search: 'Buscar…', nav: 'Artículos', projects: 'Proyectos', latest: 'Últimos artículos', projectsTitle: 'Proyectos', all: 'Todo', articleOne: 'Artículo', explicacioOne: 'Explicación', notaOne: 'Nota', article: 'Artículos', explicacio: 'Explicaciones', nota: 'Notas', minutes: 'min de lectura', toc: 'En esta página', seeAll: 'Ver todo', topicsTitle: 'Temas', cta: 'Leer los artículos', code: 'Código', tagline: 'Cuaderno de laboratorio sobre IA, redes neuronales y aprendizaje por refuerzo.', home: 'Artículos', about: 'Sobre mí', empty: 'Todavía no hay artículos.', missing: 'Sin traducción', aboutText: 'Soy Xavi Vizcaíno, ingeniero industrial con un máster en ciencia de datos. Ahora lidero proyectos de IA en Applus+ IDIADA, y aquí explico proyectos personales y lo que aprendo sobre IA, redes neuronales y aprendizaje por refuerzo.', disclaimer: 'Las opiniones son personales.', topics: { ia: 'IA', 'xarxes-neuronals': 'Redes neuronales', rl: 'Reinforcement Learning' } },
  en: { theme: 'Switch between light and dark theme', siteTitle: 'Xavi’s Den', search: 'Search…', nav: 'Posts', projects: 'Projects', latest: 'Latest posts', projectsTitle: 'Projects', all: 'All', articleOne: 'Article', explicacioOne: 'Explainer', notaOne: 'Note', article: 'Articles', explicacio: 'Explainers', nota: 'Notes', minutes: 'min read', toc: 'On this page', seeAll: 'See all', topicsTitle: 'Topics', cta: 'Read the posts', code: 'Code', tagline: 'A lab notebook on AI, neural networks and reinforcement learning.', home: 'Posts', about: 'About', empty: 'No posts yet.', missing: 'No translation', aboutText: "I'm Xavi Vizcaíno, an industrial engineer with a master's degree in data science. I now lead AI projects at Applus+ IDIADA, and here I share personal projects and what I learn about AI, neural networks and reinforcement learning.", disclaimer: 'Opinions are my own.', topics: { ia: 'AI', 'xarxes-neuronals': 'Neural networks', rl: 'Reinforcement Learning' } },
} as const;

/** Ruta interna amb idioma i base (el català no porta prefix). */
export function url(lang: Lang, path = '') {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return `${base}${lang === 'ca' ? '' : `/${lang}`}/${path}`;
}

export const langPaths = () =>
  langs.map((lang) => ({ params: { lang: lang === 'ca' ? undefined : lang }, props: { lang } }));

export const slugOf = (id: string) => id.split('/').slice(1).join('/');

export async function postsFor(lang: Lang) {
  const all = await getCollection('blog', (p) => p.id.startsWith(`${lang}/`) && (import.meta.env.DEV || !p.data.draft));
  return all.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf() || (b.data.part ?? 0) - (a.data.part ?? 0));
}

export const types = ['article', 'explicacio', 'nota'] as const;
export const minutes = (body = '') => Math.max(1, Math.round(body.split(/\s+/).length / 200));

export async function projectsFor(lang: Lang) {
  const all = await getCollection('projects', (p) => p.id.startsWith(`${lang}/`) && (import.meta.env.DEV || !p.data.draft));
  return all.sort((a, b) => a.data.order - b.data.order);
}
