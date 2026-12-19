/* ==========================================================================
   スムーススクロール（マウスホイールと、ページ内の移動）
   ========================================================================== */

const SCROLL_SPEED = 8; // 大きいほどキビキビ、小さいほど余韻が長い

export const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

let frame = 0;
let position = 0;
let target = 0;

export function stopScroll(): void {
  cancelAnimationFrame(frame);
  frame = 0;
}

export function smoothScrollTo(y: number): void {
  const limit = document.documentElement.scrollHeight - window.innerHeight;
  target = Math.max(0, Math.min(y, limit));
  if (reducedMotion.matches) {
    window.scrollTo(0, target);
    return;
  }
  if (frame) return;

  position = window.scrollY;
  let previous = performance.now();
  const step = (now: number) => {
    const delta = Math.max(0, Math.min(now - previous, 50)) / 1000;
    previous = now;
    position += (target - position) * (1 - Math.exp(-SCROLL_SPEED * delta));
    const done = Math.abs(target - position) < 0.5;
    window.scrollTo(0, done ? target : position);
    frame = done ? 0 : requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
}

window.addEventListener(
  "wheel",
  (event) => {
    if (event.ctrlKey || event.shiftKey || !event.deltaY || reducedMotion.matches) return;
    event.preventDefault();
    const unit = event.deltaMode === 1 ? 33 : event.deltaMode === 2 ? window.innerHeight : 1;
    smoothScrollTo((frame ? target : window.scrollY) + event.deltaY * unit);
  },
  { passive: false }
);

// スクロールバー・キーボード・タッチの操作が始まったら、そちらを優先する
for (const type of ["pointerdown", "keydown", "touchstart"]) {
  window.addEventListener(type, stopScroll, { passive: true });
}
