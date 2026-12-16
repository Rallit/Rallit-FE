import {
  useCallback,
  useEffect,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
import {
  HOUR_MS,
  normalizeCourtDraft,
  type CourtDraft,
} from "@/features/court-reservation/form";

export function useReservationClock(
  setCourt: Dispatch<SetStateAction<CourtDraft>>,
) {
  const [now, setNow] = useState(() => new Date());

  const refresh = useCallback(() => {
    const current = new Date();
    setNow(current);
    setCourt((draft) => normalizeCourtDraft(draft, current));
    return current;
  }, [setCourt]);

  useEffect(() => {
    let timer: number;
    function sync() {
      window.clearTimeout(timer);
      const current = refresh();
      timer = window.setTimeout(sync, HOUR_MS - (current.getTime() % HOUR_MS));
    }
    sync();
    window.addEventListener("focus", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("focus", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [refresh]);

  return { now, refresh };
}
