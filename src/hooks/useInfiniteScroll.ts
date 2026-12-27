import { useEffect, useRef } from "react";

// 목록 끝에 둔 요소가 화면 가까이 오면 onReachEnd를 호출합니다.
export function useInfiniteScroll(enabled: boolean, onReachEnd: () => void) {
  const sentinel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const target = sentinel.current;
    if (!enabled || !target) return;

    // 480px보다 넓으면 창이 아니라 PageLayout이 스크롤됩니다.
    const desktop = window.matchMedia("(width > 480px)");
    let observer: IntersectionObserver | undefined;

    const observe = () => {
      observer?.disconnect();
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) onReachEnd();
        },
        {
          root: desktop.matches ? target.closest(".page-layout") : null,
          rootMargin: "0px 0px 200px 0px",
        },
      );
      observer.observe(target);
    };

    observe();
    desktop.addEventListener("change", observe);
    return () => {
      desktop.removeEventListener("change", observe);
      observer?.disconnect();
    };
  }, [enabled, onReachEnd]);

  return sentinel;
}
