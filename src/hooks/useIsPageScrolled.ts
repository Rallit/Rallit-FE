import { useSyncExternalStore } from "react";

function subscribe(onChange: () => void) {
  // scroll 이벤트는 버블링되지 않으므로 capture로 받아야 .page-layout의 스크롤도 잡힌다.
  const options = { capture: true, passive: true };
  window.addEventListener("scroll", onChange, options);
  return () => window.removeEventListener("scroll", onChange, options);
}

// 좁은 화면에서는 window가, 480px를 넘는 화면에서는 .page-layout이 스크롤된다.
function getSnapshot() {
  const layout = document.querySelector(".page-layout");
  return window.scrollY > 0 || (layout?.scrollTop ?? 0) > 0;
}

export function useIsPageScrolled() {
  return useSyncExternalStore(subscribe, getSnapshot);
}
