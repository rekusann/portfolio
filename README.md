# nihilnovem.work

rekuのポートフォリオサイト。https://nihilnovem.work/

- デザイン案画像をもとにChatGPTで構築、Claudeで再構築
- [Astro](https://astro.build/) 5 で作った静的サイト（サーバー不要）
- `main` ブランチに push すると GitHub Actions がビルドし、GitHub Pages に公開される

---

## よくある作業

### 作品を追加する

1. 画像を `public/images/` に置く（例：`public/images/gra-022.webp`）
2. `src/content/works.yaml` に作品を追記する（ファイル冒頭のテンプレートをコピー）

```yaml
- id: gra-022                       # 英数字とハイフン。URL が /works/gra-022/ になる
  title: 作品タイトル
  category: graphic                 # video / graphic / others のどれか
  tags: [Poster, 自主制作]           # タグ（自由入力）。クリックでそのタグの作品だけを表示
  date: "2026.10.12"                # 必ず "" で囲む（"2026" / "2026.10" も可）
  client: クライアント名              # 省略可
  role: Direction, Design           # 担当。省略可
  duration: 3日                      # 制作期間。省略可
  thumbnail: images/gra-022.webp    # 一覧のサムネイル兼 SNS 共有画像（others は省略可）
  description: |                    # 省略可。| を使うと複数行
    1行目
    2行目
  media:                            # 詳細ページに上から順に並ぶ
    - type: image
      src: images/gra-022.webp
      alt: 画像の説明
    - type: youtube                 # サムネイルを押すとその場で再生される
      src: https://youtu.be/xxxxxxxxxxx
    - type: x                       # X の投稿へのリンクになる
      src: https://x.com/nihilnovem/status/0000000000
```

3. push する（数分で公開される）

> 並び順は `date` で自動的に決まる（新しい順）。日付が同じ作品同士は `works.yaml` に書いた順。

### カテゴリについて

| category | 一覧での表示 |
|---|---|
| `video` | All と Video に、画像のカードで表示 |
| `graphic` | All と GraphicDesign に、画像のカードで表示 |
| `others` | **All には出さず**、Others に画像なしの箇条書きで表示（YouTube 動画など、メインに載せたくないもの向け） |

タグで絞り込んだときは、Others の作品も一覧の下に箇条書きで表示される。
カテゴリの表示名は `src/data/site.ts` の `categories` で変えられる。

### トップの映像スライダーを変える

1. 映像を `public/videos/` に置く（1080×320 で作るとそのまま収まる。長さは自由）
2. `src/data/site.ts` の `slides` に、映像のパスと、クリックしたときに開く作品の `id` を書く

```ts
export const slides = [
  { src: "videos/slide-01.mp4", work: "vid-007" },
  ...
];
```

それぞれの映像を最後まで再生したら、次の映像に切り替わる。`works.yaml` にない `id` を書くとビルドが止まる。

### プロフィール・連絡先を変える

| 変えたいもの | 場所 |
|---|---|
| プロフィールの文章・名前 | `src/pages/profile.astro` |
| メールアドレス・Discord・X のアカウント | `src/data/site.ts` |
| Contact ページの文言 | `src/pages/contact.astro` |
| フッター（© 表記） | `src/components/SiteFooter.astro` |
| 色・余白・フォント | `src/styles/global.css` 冒頭の `:root` |

> メールアドレスはスパム対策のため、`site.ts` に `@` の前後で分けて書く。ページのソースには `〜@〜` の形で出さず、表示するときにスクリプトで組み立てている。

---

## フォルダ構成

```
public/                       そのまま公開されるファイル
├─ favicon.png / apple-touch-icon.png
├─ images/                    作品画像・背景・X ロゴ・OGP画像
└─ videos/                    トップのスライダーの映像

src/
├─ content/works.yaml         ★ 作品データ（ふだん触るのはほぼここだけ）
├─ content.config.ts          作品データの項目と書き方のルール（チェック用）
├─ data/site.ts               サイト全体の設定・スライダー・カテゴリ・連絡先
├─ lib/works.ts               作品データの読み込み・並び替え・URL 変換など
├─ layouts/BaseLayout.astro   全ページ共通の枠（<head>・フォント・OGP・ヘッダー・フッター）
├─ components/
│  ├─ SiteHeader.astro        Works / Profile / Contact のナビ
│  ├─ SiteFooter.astro        フッター
│  ├─ Slider.astro            トップの映像スライダー（最後まで再生したら次へ・クリックで作品ページ）
│  └─ Tags.astro              作品のタグ（クリックで一覧を絞り込み）
├─ pages/
│  ├─ index.astro             トップ（スライダー・作品一覧）
│  ├─ works/[id].astro        作品ごとのページ（作品の数だけ自動生成）
│  ├─ profile.astro           Profile
│  ├─ contact.astro           Contact
│  └─ 404.astro               存在しない URL を開いたときのページ
├─ scripts/
│  ├─ works-list.ts           一覧の検索・絞り込み・並び替え・フェードイン
│  └─ smooth-scroll.ts        なめらかなスクロール
└─ styles/global.css          全スタイル
```

---

## 仕組み

### トップページの動き

| 機能 | 仕組み |
|---|---|
| 検索・カテゴリ・タグ・並び替え | 全作品をページに出力しておき、ブラウザ側で表示/非表示・並び順を切り替える。状態は URL に残る（例：`/?cat=video&sort=old`、`/?tag=3DCG`）ので、リロード・共有しても同じ表示になる |
| 作品カード | ふだんは画像のみ。マウスを乗せるとタイトルとタグが出る（スマホでは画像のみ） |
| フェードイン | 画面に入った作品を左上から順に表示。一度表示した作品は、ブラウザのタブを閉じるまで再びフェードインしない |
| 作品ページの「← Works」 | 一覧から来たときはブラウザの「戻る」と同じ動きになり、絞り込みとスクロール位置がそのまま残る |

### SNS 共有（OGP）

`BaseLayout.astro` で全ページに出力している。

| ページ | タイトル | 画像 |
|---|---|---|
| トップ・Profile・Contact | ページ名 \| nihilnovem.work | `site.ts` の `ogImage` |
| 作品ページ | `作品名 \| nihilnovem.work` | その作品の `thumbnail`（無ければ `ogImage`） |

---

## 開発

Node.js（24 以上）が必要。

`package-lock.json` で依存パッケージの版を固定している。Actions は `npm ci` でこの版どおりに入れる。
パッケージを足したり更新したりしたら、`package-lock.json` も一緒にコミットする。

`sitemap-index.xml` はビルド時に自動で作られる（`@astrojs/sitemap`）。`public/robots.txt` にその場所を書いてある。

```bash
npm install
```

```bash
npm run dev
```

http://localhost:4321/ で確認できる。ファイルを保存すると自動で反映される。

```bash
npm run build
```

公開前に、エラーが出ないかこれで確認できる（出力先は `dist/`）。

### 公開（デプロイ）

`main` に push するだけ。`.github/workflows/deploy.yml` がビルドして GitHub Pages に公開する。
進み具合・エラーは GitHub リポジトリの **Actions** タブで確認できる。

---

## ハマりどころ

- **`date` は必ず `"` で囲む。** YAML は `2026.10` を数値 2026.1 と解釈してしまう。
- **YAML の値に `: ` や `#` を含むときも `"` で囲む。** インデント（字下げ）はスペースで揃える（タブ不可）。
- **画像パスは `public/` を含めずに書く。** `public/images/a.webp` → `images/a.webp`
- **M PLUS 2 の太さは 400〜600 の範囲で読み込んでいる。** 700 などを使いたいときは `BaseLayout.astro` のフォントの URL（`wght@400..600`）も広げる。
- **SNS のプレビューが更新されない。** Discord や X はカードをしばらくキャッシュする。URL の末尾に `?v=2` などを付けて貼ると取り直される。
- **OGP 画像は 1200×630 の PNG / JPG が無難。** webp は LINE など一部のサービスで表示されないことがある。サイト共通の画像（`site.ts` の `ogImage`）は JPG にしてある。作品ページは今のところ `thumbnail`（webp）を使っている。
- **ファビコンが変わらない。** ブラウザが強くキャッシュするので、シークレットウィンドウで確認する。
