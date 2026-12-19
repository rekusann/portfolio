/* ==========================================================================
   サイト全体の設定
   ========================================================================== */

export const site = {
  name: "nihilnovem.work",
  author: "reku",
  description: "Portfolio // Graphic Design, Video Production, ...",
  ogImage: "images/og.jpg", // SNS 共有用。LINE などで表示されるよう JPG / PNG にする
  xHandle: "@nihilnovem",
  links: {
    x: "https://x.com/nihilnovem",
    studio: "https://studio.revati.jp/"
  },
  contact: {
    // スパム対策：ページのソースに「〜@〜」の形で書かないよう、@ の前後に分けて持つ（表示は contact.astro のスクリプトで組み立てる）
    mail: { user: "mutsuki.hirata", domain: "gmail.com" },
    discord: "rekukamo"
  }
};

/* ==========================================================================
   ホームのスライダー（それぞれ最後まで再生したら次へ。長さは自由）
   src: 映像（public 以下のパス。1080×320 で作るとそのまま収まる）
   work: クリックしたときに開く作品の id（works.yaml の id）
   ========================================================================== */

export const slides = [
  { src: "videos/slide-01.mp4", work: "vid-006" },
  { src: "videos/slide-02.mp4", work: "vid-004" },
  { src: "videos/slide-03.mp4", work: "vid-001" }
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
