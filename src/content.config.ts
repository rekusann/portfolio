import { defineCollection } from "astro:content";
import { file } from "astro/loaders";
import { z } from "astro/zod";
import { categoryKeys } from "./data/site";

const media = z.object({
  type: z.enum(["image", "youtube", "x"]).default("image"),
  src: z.string().min(1),
  alt: z.string().optional()
});

const works = defineCollection({
  loader: file("src/content/works.yaml"),
  schema: z.object({
    title: z.string(),
    category: z.enum(categoryKeys),
    tags: z.array(z.string().min(1)).default([]),
    date: z
      .string()
      .regex(/^\d{4}(?:[./-]\d{1,2}){0,2}$/, '日付は "2026.10.01" / "2026.10" / "2026" の形式で、引用符で囲んで書いてください'),
    client: z.string().optional(),
    role: z.string().optional(),
    duration: z.string().optional(),
    description: z.string().default(""),
    thumbnail: z.string().min(1),
    media: z.array(media).default([])
  })
});

export const collections = { works };
