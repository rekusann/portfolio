/* ==========================================================================
   ホームの作品一覧：検索・カテゴリ・タグでの絞り込み、並び替え、フェードイン
   状態は URL に残す（例：/?cat=video&sort=old&q=poster、/?tag=3DCG）
   ========================================================================== */

import { reducedMotion, smoothScrollTo, stopScroll } from "./smooth-scroll";

interface ListState {
  cat: string;
  tag: string;
  q: string;
  sort: string;
}

const $ = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;

const grid = $<HTMLUListElement>("#grid");
const list = $<HTMLUListElement>("#list");
const search = $<HTMLInputElement>("#search");
const sortButton = $<HTMLButtonElement>("#sort");
const toolbar = $("#toolbar");
const items = [...document.querySelectorAll<HTMLElement>("[data-reveal]")];

const info = new Map(
  items.map((item) => [
    item,
    {
      id: item.dataset.id!,
      category: item.dataset.category!,
      tags: JSON.parse(item.dataset.tags || "[]") as string[],
      date: Number(item.dataset.date),
      order: Number(item.dataset.order),
      search: item.dataset.search ?? ""
    }
  ])
);

function readState(): ListState {
  const params = new URLSearchParams(location.search);
  return {
    cat: params.get("cat") ?? "",
    tag: params.get("tag") ?? "",
    q: params.get("q") ?? "",
    sort: params.get("sort") === "old" ? "old" : ""
  };
}

function stateUrl(state: ListState): string {
  const params = new URLSearchParams(Object.entries(state).filter(([, value]) => value)).toString();
  return params ? `${location.pathname}?${params}` : location.pathname;
}

let state = readState();

/* ---------- フェードイン（一度表示した作品は、このタブを開いている間は再びフェードインしない） ---------- */

const REVEAL_INTERVAL = 70; // 次の作品までの間隔（ミリ秒）
const REVEAL_TIMEOUT = 1500; // 画像の読み込みを待つ上限（ミリ秒）
const STORAGE_KEY = "revealed-works";
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const revealed = new Set<string>(JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "[]"));
let observer: IntersectionObserver | null = null;

function markRevealed(item: HTMLElement) {
  item.classList.add("is-revealed");
  revealed.add(info.get(item)!.id);
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify([...revealed]));
}

function revealInOrder(animate: boolean) {
  observer?.disconnect();
  const visible = items.filter((item) => !item.hidden && !item.classList.contains("is-revealed"));
  const waiting = visible.filter((item) => animate && !reducedMotion.matches && !revealed.has(info.get(item)!.id));
  visible.filter((item) => !waiting.includes(item)).forEach(markRevealed);
  if (!waiting.length) return;

  let queue = Promise.resolve();
  const current = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      current.unobserve(target);
      const item = target as HTMLElement;
      const image = item.querySelector("img");
      const loaded = !image || image.complete ? null : new Promise((resolve) => {
        image.addEventListener("load", resolve, { once: true });
        image.addEventListener("error", resolve, { once: true });
      });
      const ready = Promise.race([loaded, wait(REVEAL_TIMEOUT)]);
      queue = queue.then(() => ready).then(() => {
        if (observer !== current) return;
        item.classList.add("fade");
        markRevealed(item);
        return wait(REVEAL_INTERVAL);
      });
    }
  });
  waiting.forEach((item) => current.observe(item));
  observer = current;
}

/* ---------- 表示の更新 ---------- */

function render(animate: boolean) {
  const { cat, tag, q, sort } = state;
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = (item: HTMLElement) => {
    const work = info.get(item)!;
    // All には Others を含めない（タグで絞り込んだときは、Others も下に並べる）
    const inGroup = tag ? work.tags.includes(tag) : cat ? work.category === cat : work.category !== "others";
    return inGroup && words.every((word) => work.search.includes(word));
  };

  // 並び替え（同じ日付は works.yaml に書いた順）
  const sorted = [...items].sort((a, b) => {
    const x = info.get(a)!;
    const y = info.get(b)!;
    return (sort === "old" ? x.date - y.date : y.date - x.date) || x.order - y.order;
  });
  sorted.forEach((item) => item.parentElement!.append(item));

  let count = 0;
  for (const item of items) {
    item.hidden = !matches(item);
    if (!item.hidden) count++;
  }
  grid.hidden = ![...grid.children].some((item) => !(item as HTMLElement).hidden);
  list.hidden = ![...list.children].some((item) => !(item as HTMLElement).hidden);
  $("#empty").hidden = count > 0;
  $("#count").textContent = `${count}件の作品`;

  if (search.value.trim() !== q) search.value = q;
  sortButton.textContent = sort === "old" ? "Oldest" : "Newest";
  sortButton.setAttribute("aria-label", sort === "old" ? "並び順：古い順" : "並び順：新しい順");
  sortButton.classList.toggle("is-old", sort === "old");
  document.querySelectorAll<HTMLButtonElement>("#tabs [data-cat]").forEach((tab) => {
    tab.setAttribute("aria-pressed", String(!tag && tab.dataset.cat === cat));
  });
  document.querySelectorAll<HTMLElement>("#grid [data-tag]").forEach((link) => {
    if (link.dataset.tag === tag) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  });

  const filter = $("#filter");
  filter.hidden = !tag;
  filter.replaceChildren();
  if (tag) {
    const clear = document.createElement("a");
    clear.href = location.pathname;
    clear.dataset.toList = "";
    clear.setAttribute("aria-label", `タグ「${tag}」の絞り込みを解除`);
    clear.innerHTML = `<span></span><b aria-hidden="true">×</b>`;
    clear.firstElementChild!.textContent = tag;
    const total = document.createElement("span");
    total.textContent = `${count}件`;
    filter.append(clear, total);
  }

  revealInOrder(animate);
}

function scrollToList(smooth: boolean) {
  stopScroll();
  const y = window.scrollY + toolbar.getBoundingClientRect().top - 28;
  if (smooth) smoothScrollTo(y);
  else window.scrollTo(0, y);
}

/** 状態を変える。push: 履歴に残す（戻るで戻れる）/ replace: 残さない */
function update(patch: Partial<ListState>, mode: "push" | "replace", animate = true) {
  state = { ...state, ...patch };
  history[mode === "push" ? "pushState" : "replaceState"](null, "", stateUrl(state));
  render(animate);
}

/* ---------- 操作 ---------- */

search.addEventListener("input", (event) => {
  if (!(event as InputEvent).isComposing) update({ q: search.value.trim() }, "replace", false);
});
search.addEventListener("compositionend", () => update({ q: search.value.trim() }, "replace", false));

sortButton.addEventListener("click", () => update({ sort: state.sort === "old" ? "" : "old" }, "replace"));

$("#tabs").addEventListener("click", (event) => {
  const tab = (event.target as HTMLElement).closest<HTMLButtonElement>("[data-cat]");
  if (!tab || (tab.dataset.cat === state.cat && !state.tag)) return;
  update({ cat: tab.dataset.cat, tag: "" }, "push");
});

// 一覧の中のタグ・カテゴリ・絞り込み解除は、ページを読み込み直さずに切り替える
document.addEventListener("click", (event) => {
  const link = (event.target as HTMLElement).closest<HTMLAnchorElement>("a[data-to-list]");
  if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) return;
  event.preventDefault();
  const params = new URL(link.href).searchParams;
  update({ cat: params.get("cat") ?? "", tag: params.get("tag") ?? "", q: "" }, "push");
  scrollToList(true);
});

window.addEventListener("popstate", () => {
  state = readState();
  render(true);
});

/* ---------- 初期表示 ---------- */

render(true);

// 作品ページのタグなどから来たときは、一覧の頭まで移動する（「戻る」で来たときはブラウザの位置のまま）
const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
if ((state.cat || state.tag) && navigation?.type === "navigate") scrollToList(false);
