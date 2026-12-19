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
    // 一覧のカードと SNS 共有に使う画像。others は一覧に画像を出さないので省略できる（「thumbnail:」と空欄でも可）
    thumbnail: z
      .string()
      .nullish()
      .transform((value) => value || undefined),
    media: z.array(media).default([])
  }).superRefine((work, context) => {
    if (work.category !== "others" && !work.thumbnail) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["thumbnail"],
        message: "video / graphic の作品には thumbnail（サムネイル画像）が必要です"
      });
    }
  })
});

export const collections = { works };
