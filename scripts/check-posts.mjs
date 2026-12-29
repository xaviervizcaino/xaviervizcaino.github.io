// Checks the measurable writing rules of the blog (see CLAUDE.md).
//   node scripts/check-posts.mjs          source files in src/content/blog
//   node scripts/check-posts.mjs --dist   built site in dist/ (internal links, files, formulas)
// Problems in a post marked `draft: true` in every language are warnings, so work in progress can be built.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(process.env.BLOG_ROOT || join(dirname(fileURLToPath(import.meta.url)), '..'));
const LANGS = ['ca', 'es', 'en'];
const errors = [];
const warnings = [];

function finish(summary) {
  for (const w of warnings) console.warn(`warning  ${w}`);
  for (const e of errors) console.error(`ERROR    ${e}`);
  console.log(`${summary}: ${errors.length} errors, ${warnings.length} warnings`);
  process.exit(errors.length ? 1 : 0);
}

/** Items of a that are not in b, counting repetitions. */
function missing(a, b) {
  const left = [...b];
  return a.filter((x) => {
    const i = left.indexOf(x);
    if (i >= 0) left.splice(i, 1);
    return i < 0;
  });
}

function compare(report, what, a, b, la, lb) {
  const only = [[missing(a, b), la], [missing(b, a), lb]].filter(([m]) => m.length);
  if (only.length) report(`${what} differ: ${only.map(([m, l]) => `only in ${l}: ${m.slice(0, 6).join(' ; ')}`).join(' | ')}`);
}

/** Catalan and Spanish write 1.200,5 and English 1,200.5: bring both to 1200.5. */
function number(token, lang) {
  const [thousands, decimal] = lang === 'en' ? [',', '.'] : ['.', ','];
  const t = `\\${thousands}`;
  if (new RegExp(`^[1-9]\\d{0,2}(${t}\\d{3})+(\\${decimal}\\d+)?$`).test(token)) token = token.replaceAll(thousands, '');
  return token.replace(',', '.');
}

function parse(file, lang) {
  const text = readFileSync(file, 'utf8').replace(/\r/g, '');
  const [, front = '', body = ''] = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/) || [];
  const meta = Object.fromEntries([...front.matchAll(/^(\w+):\s*(.*)$/gm)].map((m) => [m[1], m[2].replace(/^["']|["']$/g, '')]));
  const code = [];
  let rest = body.replace(/^(```|~~~)[^\n]*\n([\s\S]*?)^\1[ \t]*$/gm, (_, f, c) => (code.push(c.trim()), ''));
  const imports = [...rest.matchAll(/^import .*? from ['"](\.[^'"]+)['"];?$/gm)].map((m) => m[1]);
  rest = rest.replace(/^import .*$/gm, '').replace(/\{\/\*[\s\S]*?\*\/\}/g, '').replace(/`[^`\n]*`/g, (c) => (code.push(c), ''));
  const media = [...rest.matchAll(/(?:src|name|poster)="([^"]+)"/g)].map((m) => m[1]);
  const images = [...rest.matchAll(/<(?:Image|Chart|img)\b[^>]*>/g)].map((m) => m[0]);
  const mdImages = [...rest.matchAll(/!\[([^\]]*)\]\(([^)\s]+)/g)];
  rest = rest.replace(/=\{`[^`]*`\}|=\{[^{}]*\}/g, '');
  const formulas = [];
  rest = rest.replace(/\$\$([\s\S]*?)\$\$/g, (_, f) => (formulas.push([f, true]), ''))
    .replace(/(?<!\\)\$([^$\n]+)(?<!\\)\$/g, (_, f) => (formulas.push([f, false]), ' '));
  const links = [...rest.matchAll(/\]\((https?:[^)\s]+)/g), ...rest.matchAll(/href="(https?:[^"]+)"/g)].map((m) => m[1]);
  const prose = rest.replace(/\]\([^)]*\)/g, ']').replace(/https?:\S+|\b\d{4}\.\d{5}\b/g, '').replace(/<[^>]*>/g, (t) => (t.match(/(?:alt|title|caption|summary)="([^"]*)"/g) || []).join(' '));
  return {
    text, meta, code, imports, media, images, mdImages, formulas, links, prose,
    headings: [...rest.matchAll(/^(#{1,6}) (.+)$/gm)].map((m) => [m[1].length, m[2]]),
    rows: [...rest.matchAll(/^\|.*$/gm)].map((m) => m[0].split(/(?<!\\)\|/).length),
    numbers: [...prose.matchAll(/\d+(?:[.,]\d+)*/g)].map((m) => number(m[0], lang)),
    references: rest.split(/^## (?:Referències|Referencias|References)\b.*$/m)[1],
  };
}

function checkSource() {
  const require = createRequire(join(root, 'package.json'));
  const katex = require('katex');
  const used = createRequire(require.resolve('rehype-katex'))('katex').version;
  if (katex.version !== used) errors.push(`katex ${katex.version} gives the stylesheet but rehype-katex writes the formulas with ${used}: install katex@${used}`);

  const config = JSON.parse(readFileSync(join(root, 'scripts/check-posts.config.json'), 'utf8'));
  const base = join(root, 'src/content/blog');
  const files = Object.fromEntries(LANGS.map((l) => [l, existsSync(join(base, l)) ? readdirSync(join(base, l)).filter((f) => /\.mdx?$/.test(f)) : []]));
  const slugs = [...new Set(Object.values(files).flat().map((f) => f.replace(/\.mdx?$/, '')))].sort();

  for (const slug of slugs) {
    const conf = config[slug] || {};
    const posts = {};
    for (const l of LANGS) {
      const f = files[l].find((x) => x.replace(/\.mdx?$/, '') === slug);
      if (f) posts[l] = { ...parse(join(base, l, f), l), file: join(base, l, f) };
    }
    const draft = Object.values(posts).every((p) => p.meta.draft === 'true');
    const add = (list) => (l) => (m) => list.push(`${slug} [${l}] ${m}`);
    const fail = add(draft ? warnings : errors);
    const warn = add(warnings);

    for (const l of LANGS) if (!posts[l]) fail(l)('there is no version in this language');

    for (const [l, p] of Object.entries(posts)) {
      for (const k of ['title', 'description', 'date', 'topics']) if (!p.meta[k]) fail(l)(`frontmatter has no ${k}`);
      if (p.references === undefined) fail(l)('no references section (## Referències / Referencias / References)');
      else if (!/\]\(https?:/.test(p.references)) fail(l)('the references section has no links');
      for (const [f, displayMode] of p.formulas) {
        try { katex.renderToString(f, { displayMode, throwOnError: true, strict: 'ignore' }); } catch (e) { fail(l)(`formula: ${e.message}`); }
      }
      for (const i of p.images) if (!/\balt=("[^"]+"|\{)/.test(i)) fail(l)(`image without alt text: ${i.slice(0, 60)}`);
      for (const [, alt, src] of p.mdImages) if (!alt.trim()) fail(l)(`image without alt text: ${src}`);
      for (const i of p.imports) if (!existsSync(resolve(dirname(p.file), i))) fail(l)(`import not found: ${i}`);
      const leak = p.text.match(/\b[A-Z]:[\\/](?:Users|\d)[^\s)"']*|\/(?:home|Users)\/\w+|[\w.+-]+@(?!example\.)[\w-]+\.[a-z]{2,}/i);
      if (leak) fail(l)(`private path or e-mail address in the text: ${leak[0].slice(0, 12)}…`);
    }

    const ca = posts.ca;
    if (!ca) continue;
    for (const l of ['es', 'en']) {
      const p = posts[l];
      if (!p) continue;
      const f = fail(l);
      for (const k of ['date', 'topics', 'type', 'series', 'part', 'draft']) if (p.meta[k] !== ca.meta[k]) f(`frontmatter ${k} is not the same as in ca`);
      if (p.meta.description && p.meta.description === ca.meta.description) f('the description is not translated');
      const levels = (x) => x.headings.map((h) => h[0]).join('');
      if (levels(p) !== levels(ca)) f(`section structure differs: ${ca.headings.length} headings in ca, ${p.headings.length} here`);
      if (p.rows.join() !== ca.rows.join()) f('tables have different rows or columns');
      const maths = (x) => x.formulas.map(([t]) => t.replace(/\\(?:text|mathrm|operatorname)\{[^{}]*\}/g, 'T').replace(/\{,\}/g, '.').replace(/\s+/g, ''));
      compare(f, 'formulas', maths(ca), maths(p), 'ca', l);
      compare(f, 'external links', ca.links, p.links, 'ca', l);
      const ignore = (n) => !(conf.ignoreNumbers || []).includes(n);
      compare(f, 'numbers', ca.numbers.filter(ignore), p.numbers.filter(ignore), 'ca', l);
      if (ca.code.length !== p.code.length) f('different number of code fragments');
      if (!conf.translatedArtifacts) {
        compare(f, 'artifacts (they must be the same English file in the three languages)', [...ca.imports, ...ca.media, ...ca.mdImages.map((m) => m[2])], [...p.imports, ...p.media, ...p.mdImages.map((m) => m[2])], 'ca', l);
      }
      const words = p.prose.match(/(?<![\p{L}'’])(?:amb|això|però|també|dels|els|aquest|aquesta|són|més|què)(?![\p{L}])/giu);
      if (words) warn(l)(`possible Catalan left untranslated: ${[...new Set(words)].join(', ')}`);
    }
  }
  finish(`${slugs.length} posts checked`);
}

function checkDist() {
  const dist = join(root, 'dist');
  if (!existsSync(dist)) { errors.push('dist/ does not exist: build the site first'); finish('Built site'); }
  const base = (process.env.BASE || '/').replace(/\/*$/, '/');
  const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
  const pages = walk(dist).filter((f) => f.endsWith('index.html'));
  let refs = 0;
  for (const file of pages) {
    const html = readFileSync(file, 'utf8');
    const url = base + relative(dist, dirname(file)).replaceAll('\\', '/') + '/';
    if (html.includes('katex-error')) errors.push(`${url} has a formula that does not render`);
    for (const [, ref] of html.matchAll(/\s(?:href|src|poster)="([^"]+)"/g)) {
      if (/^(?:[a-z][a-z+.-]*:|\/\/|#)/i.test(ref)) continue;
      refs++;
      const path = decodeURI(new URL(ref.replaceAll('&amp;', '&'), `http://x${url}`).pathname);
      const target = path.startsWith(base) ? join(dist, path.slice(base.length), path.endsWith('/') ? 'index.html' : '') : '';
      if (!target || !existsSync(target)) errors.push(`${url} points to ${ref}, which does not exist`);
    }
  }
  finish(`${pages.length} built pages, ${refs} internal references`);
}

if (process.argv.includes('--dist')) checkDist();
else checkSource();
