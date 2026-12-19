/* ==========================================================================
   サイト全体の設定
   ========================================================================== */

export const site = {
  name: "nihilnovem.work",
  author: "reku",
  description: "Portfolio // Graphic Design, Video Production, ...",
  ogImage: "images/og.webp",
  xHandle: "@nihilnovem",
  links: {
    x: "https://x.com/nihilnovem"
  },
  contact: {
    // スパム対策：ページのソースに「〜@〜」の形で書かないよう、@ の前後に分けて持つ（表示は contact.astro のスクリプトで組み立てる）
    mail: { user: "mutsuki.hirata", domain: "gmail.com" },
    discord: "rekukamo"
  }
};

/* ==========================================================================
   ホームのスライダー（12秒ごとに切り替え）
   src は public 以下のパス、start は再生を始める位置（秒）
   ========================================================================== */

export const slideSeconds = 12;

export const slides = [
  { src: "videos/slide-01.mp4", start: 0 },
  { src: "videos/slide-01.mp4", start: 4 }, // TODO: 2本目の映像に差し替え（start は 0 に）
  { src: "videos/slide-01.mp4", start: 8 } // TODO: 3本目の映像に差し替え（start は 0 に）
];

/* ==========================================================================
   カテゴリ
   label: 一覧の切り替えボタン / tag: 作品に付く塗りつぶしのタグ
   others は All に含めず、画像なしの箇条書きで表示する
   ========================================================================== */

export const categoryKeys = ["video", "graphic", "others"] as const;

export type CategoryKey = (typeof categoryKeys)[number];

export const categories: Record<CategoryKey, { label: string; tag: string }> = {
  video: { label: "Video", tag: "VIDEO" },
  graphic: { label: "GraphicDesign", tag: "GRAPHIC" },
  others: { label: "Others", tag: "OTHERS" }
};
