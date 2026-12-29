// 480px보다 넓으면 창이 아니라 PageLayout이 스크롤됩니다.
export function getPageScroller() {
  return window.matchMedia("(width > 480px)").matches
    ? document.querySelector(".page-layout")
    : document.scrollingElement;
}
