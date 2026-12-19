import { getCollection, type CollectionEntry } from "astro:content";
import { categories } from "../data/site";

export type WorkData = CollectionEntry<"works">["data"];
export type WorkMedia = WorkData["media"][number];

export interface Work {
  id: string;
  data: WorkData;
  /** /works/{id}/ */
  path: string;
  /** "2026.10.01" → 20261001（並び替え用） */
  dateKey: number;
  /** 表示用の日付 "2026/10/01" */
  dateLabel: string;
  /** works.yaml に書かれた順番（日付が同じときの並び順） */
  order: number;
  /** 一覧の検索対象となる文字列（小文字） */
  search: string;
}

export const base = import.meta.env.BASE_URL.replace(/\/?$/, "/");

/** public 以下のパス、または外部URLを表示用URLに変換 */
export function assetUrl(path = ""): string {
  return /^https?:\/\//.test(path) ? path : `${base}${path.replace(/^\//, "")}`;
}

/** サイトのドメインを含む絶対URLに変換（OGP・canonical 用） */
export function absoluteUrl(path: string, site: URL): string {
  return new URL(assetUrl(path), site).href;
}

export function workPath(id: string): string {
  return `${base}works/${id}/`;
}

/** ホームの一覧を絞り込んだ状態のURL（例：/?tag=3DCG） */
export function listUrl(params: { cat?: string; tag?: string }): string {
  const query = new URLSearchParams(Object.entries(params).filter(([, value]) => value) as [string, string][]);
  const text = query.toString();
  return text ? `${base}?${text}` : base;
}

export function toDateKey(date = ""): number {
  const [y = 0, m = 0, d = 0] = date.split(/[./-]/).map((part) => Number(part) || 0);
  return y * 10000 + m * 100 + d;
}

export function youtubeId(url: string): string {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("youtu.be")) return parsed.pathname.slice(1);
    if (parsed.hostname.includes("youtube.com")) {
      return parsed.searchParams.get("v") || parsed.pathname.split("/").filter(Boolean).pop() || "";
    }
  } catch {
    // URL として読めないときは空文字
  }
  return "";
}

/** 全作品を新しい順（同日は works.yaml の記述順）で取得 */
export async function getWorks(): Promise<Work[]> {
  const entries = await getCollection("works");

  return entries
    .map(({ id, data }, order) => ({
      id,
      data,
      path: workPath(id),
      dateKey: toDateKey(data.date),
      dateLabel: data.date.replace(/[.-]/g, "/"),
      order,
      search: [data.title, data.client, data.description, categories[data.category].label, ...data.tags]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
    }))
    .sort((a, b) => b.dateKey - a.dateKey || a.order - b.order);
}
