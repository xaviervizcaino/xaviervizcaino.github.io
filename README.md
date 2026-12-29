# Blog

`npm install` · `npm run dev` · `npm run build`

## Escriure un article
Crea el fitxer en català a `src/content/blog/ca/nom.md` i les traduccions amb **el mateix nom** a `es/` i `en/`.
Tipus (`type`): `article`, `explicacio`, `nota`. En fitxers `.mdx` pots fer servir `<Callout title="…">`.
Normes de redacció: `CLAUDE.md`. `npm run check` les comprova.
Projectes: `src/content/projects/{ca,es,en}/`.
Temes: `ia`, `xarxes-neuronals`, `rl`. Amb `draft: true` només es veu en local.

## Publicar a GitHub Pages
1. Puja el projecte a la branca `main`.
2. A GitHub: Settings → Pages → Source: **GitHub Actions**.

Nom del blog i textos: `src/i18n.ts`.
