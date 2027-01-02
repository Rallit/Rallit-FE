import { useLayoutEffect, useRef, type ReactNode } from "react";
import { ActionButton } from "@/components/ActionButton";
import { Header } from "@/components/Header";
import { MatchLoadError } from "@/components/home/MatchLoadError";
import { IconButton } from "@/components/IconButton";
import { useAuthContext } from "@/hooks/useAuthContext";
import { useHostedMatchCount } from "@/hooks/useHostedMatchCount";
import { usePlayerProfile } from "@/hooks/usePlayerProfile";
import { FavoriteButton } from "./FavoriteButton";
import { PlayerProfileCard } from "./PlayerProfileCard";
import { PlayerProfileSkeleton } from "./PlayerProfileSkeleton";
import { PlayerRankingCard } from "./PlayerRankingCard";
import forwardIcon from "../../../assets/icons/forward.svg";
import reportIcon from "../../../assets/icons/report.svg";

type PlayerProfileSheetProps = {
  userId: number;
  onClose: () => void;
  onPropose: () => void;
  onOpenHostedMatches: () => void;
  onFavoriteFailed: () => void;
  children?: ReactNode;
};

export function PlayerProfileSheet({
  userId,
  onClose,
  onPropose,
  onOpenHostedMatches,
  onFavoriteFailed,
  children,
}: PlayerProfileSheetProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closed = useRef(false);
  const { authState } = useAuthContext();
  const isMe =
    authState.status === "authenticated" && authState.user.id === userId;
  const { state, retry } = usePlayerProfile(userId);
  // 프로필 응답에 호스팅 매치 건수가 없어 따로 조회합니다.
  const hostedCount = useHostedMatchCount(userId);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    const opener = document.activeElement;
    closed.current = false;
    dialog?.showModal();
    return () => {
      closed.current = true;
      // 내려가는 중에 뒤로 가면 한 번 더 돌아가지 않게 멈춥니다.
      dialog?.getAnimations().forEach((animation) => animation.cancel());
      dialog?.close();
      // 제안 화면과 함께 닫히면 초점이 돌아가지 않아, 둘 다 닫힌 뒤 누른 카드로 옮깁니다.
      queueMicrotask(() => {
        if (opener instanceof HTMLElement)
          opener.focus({ preventScroll: true });
      });
    };
  }, []);

  // 닫기를 빠르게 두 번 눌러도 이전 화면으로 한 번만 돌아갑니다.
  const close = () => {
    const dialog = dialogRef.current;
    if (closed.current || !dialog) return;
    closed.current = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onClose();
      return;
    }

    dialog.inert = true;
    const slideDown = dialog.animate([{ transform: "translateY(100%)" }], {
      duration: 180,
      easing: "ease-in",
      fill: "forwards",
    });
    void slideDown.finished.then(onClose, () => {});
  };

  return (
    <dialog
      ref={dialogRef}
      data-bottom-sheet
      aria-label="프로필"
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      className="fixed inset-0 m-0 mx-auto box-border h-dvh max-h-none w-full max-w-[480px] flex-col border-0 bg-(--bg-neutral-weak) p-0 pr-[env(safe-area-inset-right,0px)] pl-[env(safe-area-inset-left,0px)] text-(color:--fg-neutral-default) open:flex backdrop:bg-transparent motion-safe:animate-[sheet-up_240ms_ease-out]"
    >
      <div className="shrink-0 pt-[env(safe-area-inset-top,0px)]">
        <Header
          variant="subpage"
          title="프로필"
          closeButton
          onBack={close}
          action={{ icon: reportIcon, label: "신고", disabled: true }}
        />
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-(--spacing-gap-medium) overflow-y-auto overscroll-y-contain px-(--unit-16) pt-3 pb-[max(var(--spacing-padding-extra-large),env(safe-area-inset-bottom,0px))]">
        {state.status === "loading" && <PlayerProfileSkeleton />}
        {state.status === "error" && (
          <MatchLoadError
            message="프로필을 불러오지 못했어요."
            onRetry={retry}
          />
        )}
        {state.status === "success" && (
          <>
            <PlayerProfileCard
              profile={state.profile}
              label="플레이어 정보"
              headerAction={
                !isMe && (
                  <FavoriteButton
                    player={state.profile}
                    onFailed={onFavoriteFailed}
                  />
                )
              }
            >
              {state.profile.proposalAvailable && (
                <ActionButton size="M" fullWidth onClick={onPropose}>
                  매치 제안하기
                </ActionButton>
              )}
            </PlayerProfileCard>
            <PlayerRankingCard
              userId={userId}
              headToHead={state.profile.headToHead}
            />
            <section className="flex flex-col gap-(--spacing-gap-micro) rounded-(--radius-large) bg-(--bg-neutral-default) p-(--spacing-padding-large)">
              <div className="flex items-center justify-between">
                <h2 className="typography-body-bold m-0 flex gap-(--spacing-gap-micro) text-(color:--fg-neutral-default)">
                  호스팅 매치
                  {typeof hostedCount === "number" && (
                    <span
                      className={
                        hostedCount > 0
                          ? "text-(color:--fg-accent-default)"
                          : "text-(color:--fg-neutral-subtle)"
                      }
                    >
                      {hostedCount}
                    </span>
                  )}
                </h2>
                {/* 건수를 불러오지 못했으면 시트에서 다시 시도할 수 있게 둡니다. */}
                {(hostedCount === null || Boolean(hostedCount)) && (
                  <IconButton
                    aria-label="호스팅 매치 보기"
                    icon={forwardIcon}
                    iconColor="var(--fg-neutral-tertiary)"
                    size="small"
                    onClick={onOpenHostedMatches}
                    className="-m-3"
                  />
                )}
              </div>
              {hostedCount === 0 && (
                <p className="typography-caption-r-regular m-0 text-(color:--fg-neutral-secondary)">
                  현재 모집 중인 매치가 없어요.
                </p>
              )}
            </section>
          </>
        )}
      </div>
      {children}
    </dialog>
  );
}
