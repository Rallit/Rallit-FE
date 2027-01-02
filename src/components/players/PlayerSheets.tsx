import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { Toast } from "@/components/Toast";
import { HostedMatchesSheet } from "./HostedMatchesSheet";
import { PlayerProfileSheet } from "./PlayerProfileSheet";
import { ProposalSheet } from "./ProposalSheet";
import warningIcon from "../../../assets/icons/toast-warning-round.svg";

type PlayerSheetsProps = {
  // 시트를 모두 닫으면 보이는 화면의 주소입니다.
  path: string;
  // 호스팅 매치에서 매치 상세에 다녀와도 유지할 화면 상태입니다.
  pageState?: unknown;
};

// 프로필은 주소의 player, 제안 화면은 proposal, 호스팅 매치는 hosted 값으로 열어
// 기기의 뒤로 가기로도 닫힙니다.
export function PlayerSheets({ path, pageState }: PlayerSheetsProps) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [toast, setToast] = useState<{
    message: string;
    icon?: string;
  } | null>(null);
  const playerId = Number(searchParams.get("player"));
  const recipientId = Number(searchParams.get("proposal"));
  const profileOpen = Number.isSafeInteger(playerId) && playerId > 0;
  const hostedOpen = profileOpen && searchParams.has("hosted");

  const goBack = (fallback: string, steps = 1) => {
    const historyIndex = (window.history.state as { idx?: number } | null)?.idx;
    if (historyIndex && historyIndex >= steps) void navigate(-steps);
    else void navigate(fallback, { replace: true });
  };

  const toastMessage = (
    <Toast
      message={toast?.message ?? null}
      icon={toast?.icon}
      onDismiss={() => setToast(null)}
      className="pointer-events-none fixed inset-x-0 bottom-[calc(var(--unit-16)+env(safe-area-inset-bottom,0px))] z-20 mx-auto box-border flex max-w-[480px] justify-center px-(--unit-16)"
    />
  );

  return (
    <>
      {profileOpen && (
        <PlayerProfileSheet
          key={`profile-${playerId}`}
          userId={playerId}
          onClose={() => goBack(path)}
          onPropose={() =>
            setSearchParams({
              player: String(playerId),
              proposal: String(playerId),
            })
          }
          onOpenHostedMatches={() =>
            setSearchParams(
              { player: String(playerId), hosted: "1" },
              { state: pageState },
            )
          }
          onFavoriteFailed={() =>
            setToast({
              message: "처리하지 못했어요. 다시 시도해주세요",
              icon: warningIcon,
            })
          }
        >
          {toastMessage}
        </PlayerProfileSheet>
      )}
      {/* 프로필 위에 보이도록 프로필 다음에 둡니다. */}
      {hostedOpen && (
        <HostedMatchesSheet
          key={`hosted-${playerId}`}
          userId={playerId}
          onClose={() => goBack(`${path}?player=${playerId}`)}
        />
      )}
      {Number.isSafeInteger(recipientId) && recipientId > 0 && (
        <ProposalSheet
          key={recipientId}
          userId={recipientId}
          onClose={(sent) =>
            // 제안을 보냈으면 프로필도 닫고 목록으로 돌아갑니다.
            goBack(
              sent || !profileOpen ? path : `${path}?player=${playerId}`,
              sent && profileOpen ? 2 : 1,
            )
          }
          onSent={(nickname) =>
            setToast({ message: `${nickname}님에게 경기를 제안했어요` })
          }
          onFailedAfterClose={(message) =>
            setToast({ message, icon: warningIcon })
          }
        />
      )}
      {!profileOpen && toastMessage}
    </>
  );
}
