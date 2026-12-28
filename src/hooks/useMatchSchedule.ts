import { getMyApplications } from "@/apis/applications";
import { getHostMatches } from "@/apis/hostMatches";
import {
  toPendingApplications,
  toScheduleMatches,
} from "@/features/match-schedule/schedule";
import { useScheduleQuery } from "@/hooks/useScheduleQuery";

// 하나만 보이면 일정이 없는 것으로 오해할 수 있어 둘 다 성공해야 보여 준다.
async function loadMatchSchedule(signal: AbortSignal) {
  const [hostMatches, applications] = await Promise.all([
    getHostMatches(signal),
    getMyApplications(signal),
  ]);

  return {
    matches: toScheduleMatches(hostMatches, applications),
    pendingApplications: toPendingApplications(applications),
  };
}

export function useMatchSchedule(today: string) {
  return useScheduleQuery(today, loadMatchSchedule);
}
