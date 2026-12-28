import { getClosedApplications, getMyApplications } from "@/apis/applications";
import {
  toEndedApplications,
  toPendingApplications,
} from "@/features/match-schedule/schedule";
import { useScheduleQuery } from "@/hooks/useScheduleQuery";

async function loadPendingApplications(signal: AbortSignal) {
  const [active, closed] = await Promise.all([
    getMyApplications(signal),
    getClosedApplications(signal),
  ]);

  return {
    pending: toPendingApplications(active),
    ended: toEndedApplications(closed),
  };
}

export function usePendingApplications(today: string) {
  return useScheduleQuery(today, loadPendingApplications);
}
