import { useLayoutEffect, useRef, useState } from "react";
import type { PlayerProfile } from "@/apis/players.types";
import { Badge } from "@/components/Badge";
import { BottomCTA } from "@/components/BottomCTA";
import { Divider } from "@/components/Divider";
import { Header } from "@/components/Header";
import { MatchListSkeleton } from "@/components/home/MatchListSkeleton";
import { MatchLoadError } from "@/components/home/MatchLoadError";
import { MatchCard } from "@/components/MatchCard";
import { Profile } from "@/components/Profile";
import { SelectionChip } from "@/components/SelectionChip";
import { Toast } from "@/components/Toast";
import {
  formatPlayerProfile,
  formatPlayerSkill,
} from "@/features/players/proposal";
import { useNewProposal } from "@/hooks/useNewProposal";
import { useProposal } from "@/hooks/useProposal";
import { useSignedImage } from "@/hooks/useSignedImage";
import { NewProposalForm } from "./NewProposalForm";
import noCalendarIcon from "../../../assets/icons/no-calendar.svg";
import warningIcon from "../../../assets/icons/toast-warning-round.svg";
import profilePlaceholder from "../../../assets/images/host-applicant-placeholder.png";

function RecipientSummary({ player }: { player: PlayerProfile }) {
  const image = useSignedImage(player.profileImageUrl);

  return (
    <div className="flex items-center gap-(--spacing-gap-medium) p-(--spacing-padding-large)">
      <Profile src={image.url ?? profilePlaceholder} size="S" />
      <div className="grid min-w-0 gap-(--spacing-gap-micro)">
        <div className="flex items-center gap-(--spacing-gap-small)">
          <h2 className="typography-heading-bold m-0 min-w-0 truncate text-(color:--fg-neutral-default)">
            {player.nickname}
          </h2>
          {player.proposalAvailable && <Badge fitContent>초대 환영</Badge>}
        </div>
        <p className="typography-label-r-medium m-0 flex flex-wrap items-center gap-x-(--spacing-gap-small) text-(color:--fg-neutral-secondary)">
          <span>{formatPlayerSkill(player)}</span>
          <Divider orientation="vertical" length={16} />
          <span>{formatPlayerProfile(player)}</span>
        </p>
      </div>
    </div>
  );
}

type ProposalSheetProps = {
  userId: number;
  onClose: (sent: boolean) => void;
  onSent: (nickname: string) => void;
  onFailedAfterClose: (message: string) => void;
};

export function ProposalSheet({
  userId,
  onClose,
  onSent,
  onFailedAfterClose,
}: ProposalSheetProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closed = useRef(false);
  const [mode, setMode] = useState<"hosted" | "new">("hosted");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const {
    state,
    retry,
    sending,
    sendError,
    setSendError,
    clearSendError,
    send,
  } = useProposal(userId);
  const newProposal = useNewProposal(clearSendError);
  const playerRecruitCount =
    state.status === "success" && state.player.gender === "MALE"
      ? newProposal.draft.maleRecruitCount
      : newProposal.draft.femaleRecruitCount;
  // 상대 성별의 자리가 없으면 서버가 거절해서, 새로 입력할 때 미리 막습니다.
  const ready =
    mode === "new"
      ? newProposal.ready && playerRecruitCount > 0
      : selectedId !== null;

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    closed.current = false;
    dialog?.showModal();
    return () => {
      // 기기의 뒤로 가기로 닫혔을 때 한 번 더 돌아가지 않게 합니다.
      closed.current = true;
      dialog?.close();
    };
  }, []);

  // 닫기를 빠르게 두 번 눌러도 이전 화면으로 한 번만 돌아갑니다.
  const close = (sent = false) => {
    if (closed.current) return;
    closed.current = true;
    onClose(sent);
  };

  // 새로 입력하면 매치가 바로 열려서, 보내는 동안에는 닫지 못하게 합니다.
  const dismiss = () => {
    if (!sending) close();
  };

  const changeMode = (next: "hosted" | "new") => {
    clearSendError();
    setMode(next);
  };

  const submit = async () => {
    if (state.status !== "success") return;
    const target =
      mode === "new"
        ? newProposal.create()
        : selectedId !== null && { matchId: selectedId };
    if (!target) return;
    const result = await send(target);
    if (!result.sent) {
      // 보내는 중에 뒤로 가서 이 화면이 닫혔으면 이전 화면에서 알려 줍니다.
      if (closed.current) {
        if (result.message) onFailedAfterClose(result.message);
        return;
      }
      // 보내는 사이 지난 예약 시간이 있으면 표시합니다.
      newProposal.refresh();
      if (result.matchesChanged) {
        setSelectedId(null);
        retry();
      }
      return;
    }
    onSent(state.player.nickname);
    close(true);
  };

  return (
    <dialog
      ref={dialogRef}
      data-bottom-sheet
      aria-label="매치 제안"
      onCancel={(event) => {
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        dismiss();
      }}
      className="fixed inset-0 m-0 mx-auto box-border h-dvh max-h-none w-full max-w-[480px] flex-col border-0 bg-(--bg-neutral-default) p-0 pr-[env(safe-area-inset-right,0px)] pl-[env(safe-area-inset-left,0px)] text-(color:--fg-neutral-default) open:flex backdrop:bg-transparent "
    >
      <div className="shrink-0 pt-[env(safe-area-inset-top,0px)]">
        <Header
          variant="subpage"
          title="매치 제안"
          closeButton
          onBack={dismiss}
        />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain px-(--unit-16) pt-5 pb-(--spacing-padding-large)">
        {state.status === "loading" && (
          <MatchListSkeleton label="제안할 매치를 불러오는 중이에요." />
        )}
        {state.status === "error" && (
          <MatchLoadError
            message="제안할 매치를 불러오지 못했어요."
            onRetry={retry}
          />
        )}
        {state.status === "success" && (
          <>
            <RecipientSummary player={state.player} />
            <section className="mt-8 grid gap-(--spacing-gap-medium)">
              <h2 className="typography-label-r-medium m-0 text-(color:--fg-neutral-secondary)">
                어떤 경기로 제안할까요?
              </h2>
              <div className="flex flex-wrap gap-(--spacing-gap-small)">
                <SelectionChip
                  label="내가 연 매치에서 고르기"
                  selected={mode === "hosted"}
                  disabled={sending}
                  onClick={() => changeMode("hosted")}
                />
                <SelectionChip
                  label="새로 입력"
                  selected={mode === "new"}
                  disabled={sending}
                  onClick={() => changeMode("new")}
                />
              </div>
            </section>
            {mode === "new" ? (
              <div inert={sending}>
                <NewProposalForm form={newProposal} />
              </div>
            ) : state.matches.length === 0 ? (
              <div className="mt-[136px] grid justify-items-center gap-(--spacing-gap-medium) text-center">
                <img src={noCalendarIcon} alt="" className="block" />
                <div className="grid gap-(--spacing-gap-micro)">
                  <p className="typography-body-medium m-0 text-(color:--fg-neutral-default)">
                    모집 중인 매치가 없어요
                  </p>
                  <p className="typography-caption-r-medium m-0 break-keep text-(color:--fg-neutral-tertiary)">
                    새로운 매치를 입력하고 플레이어에게 제안해 보세요
                  </p>
                </div>
              </div>
            ) : (
              <ul
                role="radiogroup"
                aria-label="제안할 매치"
                className="m-0 mt-6 grid list-none gap-(--spacing-gap-medium) p-0"
              >
                {state.matches.map(({ matchId, card, blockedMessage }) => (
                  <li
                    key={matchId}
                    role="presentation"
                    className={`relative box-border rounded-(--radius-large) border border-solid has-focus-visible:outline-2 has-focus-visible:outline-(--border-brand-focus) ${matchId === selectedId ? "border-(--border-brand-focus)" : "border-(--border-neutral-weak)"}`}
                  >
                    <div className={blockedMessage && "opacity-30"}>
                      <MatchCard variant="home-list" {...card} />
                    </div>
                    <input
                      type="radio"
                      name="proposal-match"
                      aria-label={`${card.dateLabel} ${card.courtName}`}
                      checked={matchId === selectedId}
                      aria-disabled={blockedMessage !== undefined}
                      disabled={sending}
                      onChange={() => {
                        if (blockedMessage) {
                          setSendError(blockedMessage);
                          return;
                        }
                        setSelectedId(matchId);
                        clearSendError();
                      }}
                      className="absolute inset-0 m-0 size-full cursor-pointer appearance-none rounded-(--radius-large) outline-none disabled:cursor-default"
                    />
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>

      <div className="relative shrink-0 pt-(--spacing-padding-medium) pb-[max(var(--spacing-padding-large),env(safe-area-inset-bottom,0px))]">
        <Toast
          message={sendError}
          icon={warningIcon}
          onDismiss={clearSendError}
          className="pointer-events-none absolute inset-x-0 bottom-full flex justify-center px-(--unit-16)"
        />
        <BottomCTA
          primaryAction={{
            children: "제안 보내기",
            disabled: state.status !== "success" || !ready || sending,
            "aria-busy": sending,
            onClick: () => void submit(),
          }}
        />
      </div>
    </dialog>
  );
}
