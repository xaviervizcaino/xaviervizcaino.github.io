import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    topics: z.array(z.enum(['ia', 'xarxes-neuronals', 'rl'])),
    type: z.enum(['article', 'explicacio', 'nota']).default('article'),
    series: z.string().optional(),
    part: z.number().optional(),
    draft: z.boolean().default(false),
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    stack: z.array(z.string()).default([]),
    repo: z.url().optional(),
    order: z.number().default(10),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog, projects };
