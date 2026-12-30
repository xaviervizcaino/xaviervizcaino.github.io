# Blog rules

Personal blog (Astro 7 + MDX + KaTeX). Each post explains one experiment or project, short or long. A long one becomes a series.
This repository is public: no e-mail addresses, private paths, credentials or unpublished third-party data in files or commits.

## Every post

1. **Technical rigour.** Every number, equation and claim comes from the code or data of the project, never from memory. Next to each result, say how it was obtained: what was tested, on what, how many runs or seeds, and what it cannot be compared with. State known biases and what is still open.
2. **Step by step.** Explain what was done in order, why each step followed from the previous one, the configurations tried and what did not work. In a series, each part opens by linking to where the last one ended.
3. **Citations.** Link the libraries, frameworks, datasets (with licence) and papers that were used or were an inspiration, where they are first mentioned and in a last section: `## Referències i eines`, `## Referencias y herramientas`, `## References and tools`.
4. **Catalan first.** Write `src/content/blog/ca/<slug>.mdx`, then translate it to `es/` and `en/` with the same file name. Same sections, tables, numbers, formulas and links in all three. Translate title, description, alt text and captions too. Number format: `1.200,5` in Catalan and Spanish, `1,200.5` in English.
5. **Artifacts only in English.** Figures, diagrams, HTML pages, videos and their labels exist once, in English, and the three versions use the same file. The RacerRL series is older than this rule and keeps its translated diagrams.

## Files

- Frontmatter: `title`, `description`, `date`, `topics` (`ia`, `xarxes-neuronals`, `rl`; add new ones in `src/content.config.ts` and `src/i18n.ts`), `type` (`article`, `explicacio`, `nota`), and optionally `series`, `part`, `draft`.
- Images in `src/assets/<project>/`, components in `src/components/<project>/`, videos and standalone HTML in `public/<project>/`.
- Plot figures on a white background and show them with `Chart`: the dark theme recolours them with CSS (lightness inverted, hue kept). Do not use `Chart` for photos, and do not refer to a colour as light or dark in the text.
- `draft: true` in the three languages keeps a post out of the site and turns its check errors into warnings.
- Keep `katex` at the version `rehype-katex` uses. A newer stylesheet breaks subscripts and fractions.

## Before publishing

- `npm run check` checks the measurable rules; `npm run build` runs it, builds the site and checks the links of the result. GitHub Actions runs the same build, so an error stops the deployment.
- Exceptions go in `scripts/check-posts.config.json` with a reason. Do not add one just to make the check pass.
- The check cannot judge rigour, completeness or wording. Reread the post against the project, and look at the built pages at desktop and mobile width.
- A push to `main` publishes the site. Push only with the author's explicit approval of that post.
