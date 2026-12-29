import { Outlet } from "react-router";
import { useReceivedProposals } from "@/hooks/useReceivedProposals";

// 제안 확인 화면에서 거절하고 돌아와도 목록과 스낵바가 이어지게 상태를 여기서 들고 있습니다.
export function ReceivedProposalsLayout() {
  return <Outlet context={useReceivedProposals()} />;
}
