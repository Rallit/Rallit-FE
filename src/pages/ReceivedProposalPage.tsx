import { useEffect, useEffectEvent, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import { Header } from "@/components/Header";
import { MatchLoadError } from "@/components/home/MatchLoadError";
import { PageLayout } from "@/components/layout/PageLayout";
import { MatchDetailView } from "@/components/match-detail/MatchDetailView";
import { ReceivedProposalSheet } from "@/components/players/ReceivedProposalSheet";
import { RECEIVED_PROPOSALS_PATH } from "@/features/players/proposal";
import { useReceivedProposalsContext } from "@/hooks/useReceivedProposals";

export default function ReceivedProposalPage() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const proposalId = Number(useParams().proposalId);
  const {
    status,
    findProposal,
    retry,
    rejected,
    processing,
    reject,
    toast,
    clearToast,
    showEnded,
  } = useReceivedProposalsContext();
  const [leaving, setLeaving] = useState(false);
  const mounted = useRef(false);
  const left = useRef(false);

  // 거절하면 목록에서 바로 빠지므로, 화면이 바뀔 때까지는 거절한 제안을 보여 줍니다.
  const proposal =
    findProposal(proposalId) ??
    (leaving && rejected?.proposalId === proposalId ? rejected : undefined);
  const missing = status === "success" && !proposal && !leaving;

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  // 끝난 제안에 다시 들어오거나 목록 기록이 겹치지 않게 목록으로 한 번만 돌아갑니다.
  const leaveToList = () => {
    if (left.current) return;
    left.current = true;
    const fromList = (state as { fromList?: boolean } | null)?.fromList;
    if (fromList) void navigate(-1);
    else void navigate(RECEIVED_PROPOSALS_PATH, { replace: true });
  };

  // 이미 끝난 제안으로 들어오면 목록으로 보내고 알림창으로 이유를 알립니다.
  const leaveMissing = useEffectEvent(() => {
    void showEnded(proposalId);
    leaveToList();
  });
  useEffect(() => {
    if (missing) leaveMissing();
  }, [missing]);

  const goBack = () => {
    const historyIndex = (window.history.state as { idx?: number } | null)?.idx;
    if (historyIndex) void navigate(-1);
    else void navigate(RECEIVED_PROPOSALS_PATH, { replace: true });
  };

  const submitReject = async () => {
    if (!proposal) return;
    setLeaving(true);
    const result = await reject(proposal);
    // 거절하는 동안 뒤로 갔으면 지금 보는 화면을 옮기지 않습니다.
    if (!mounted.current || result === "ignored") return;
    if (result === "failed") {
      setLeaving(false);
      return;
    }
    leaveToList();
  };

  if (!proposal) {
    return (
      <PageLayout
        header={<Header variant="subpage" title="매치 상세" onBack={goBack} />}
      >
        {status === "error" ? (
          <MatchLoadError
            message="받은 제안을 불러오지 못했어요."
            onRetry={retry}
          />
        ) : (
          <p role="status" className="sr-only">
            받은 제안을 불러오는 중이에요.
          </p>
        )}
      </PageLayout>
    );
  }

  return (
    <MatchDetailView
      matchId={proposal.match.matchId}
      onBack={goBack}
      sheet={
        <ReceivedProposalSheet
          proposal={proposal}
          rejectDisabled={processing || leaving || status === "loading"}
          onReject={() => void submitReject()}
          toast={toast?.proposalId === proposalId ? toast.message : null}
          onToastDismiss={clearToast}
        />
      }
    />
  );
}
