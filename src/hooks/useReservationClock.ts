import {
  useCallback,
  useEffect,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
import {
  HOUR_MS,
  updateReservation,
  type ReservationSelection,
  type CourtReservationState,
} from "@/features/court-reservation/form";

export function useReservationClock(
  setReservation: Dispatch<SetStateAction<CourtReservationState>>,
) {
  const [now, setNow] = useState(() => new Date());

  const refresh = useCallback(
    (selection?: ReservationSelection, phase?: "check" | "commit") => {
      const current = new Date();
      setNow(current);
      setReservation((state) =>
        updateReservation(state, current, selection, phase),
      );
      return current;
    },
    [setReservation],
  );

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
