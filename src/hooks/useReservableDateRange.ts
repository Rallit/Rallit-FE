import { useEffect, useState } from "react";
import {
  HOUR_MS,
  getReservableDateRange,
} from "@/features/court-reservation/form";

// 화면을 열어 둔 채 자정이 지날 수 있어서, 정시마다 그리고 화면에 돌아올 때 범위를 갱신한다.
export function useReservableDateRange() {
  const [range, setRange] = useState(() => getReservableDateRange());

  useEffect(() => {
    let timer: number;
    function sync() {
      window.clearTimeout(timer);
      const next = getReservableDateRange();
      // 날짜가 그대로면 이전 객체를 돌려줘 다시 그리지 않는다.
      setRange((previous) => (previous.min === next.min ? previous : next));
      timer = window.setTimeout(sync, HOUR_MS - (Date.now() % HOUR_MS));
    }
    sync();
    window.addEventListener("focus", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("focus", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  return range;
}
