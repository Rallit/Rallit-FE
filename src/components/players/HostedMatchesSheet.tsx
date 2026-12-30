import { BottomSheet } from "@/components/BottomSheet";
import { MatchListSkeleton } from "@/components/home/MatchListSkeleton";
import { MatchLoadError } from "@/components/home/MatchLoadError";
import { MatchCard } from "@/components/MatchCard";
import { useHostedMatches } from "@/hooks/useHostedMatches";

type HostedMatchesSheetProps = {
  userId: number;
  onClose: () => void;
};

export function HostedMatchesSheet({
  userId,
  onClose,
}: HostedMatchesSheetProps) {
  const { state, retry } = useHostedMatches(userId);

  return (
    <BottomSheet
      id="hosted-matches-sheet"
      title="호스팅 매치"
      open
      onDismiss={onClose}
      backdrop="overlay"
      className="h-[460px] overflow-hidden pb-0!"
    >
      {() => (
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain bg-(--bg-neutral-weak) px-(--unit-16) pt-3 pb-[max(var(--unit-12),env(safe-area-inset-bottom,0px))]">
          {state.status === "loading" && (
            <MatchListSkeleton label="호스팅 매치를 불러오는 중이에요." />
          )}
          {state.status === "error" && (
            <MatchLoadError
              message="호스팅 매치를 불러오지 못했어요."
              onRetry={retry}
            />
          )}
          {/* 0건이면 프로필에서 열 수 없지만, 그사이 모집이 끝난 경우를 위해 둡니다. */}
          {state.status === "success" && state.matches.length === 0 && (
            <p
              role="status"
              className="typography-body-regular m-0 py-6 text-center text-(color:--fg-neutral-tertiary)"
            >
              현재 모집 중인 매치가 없어요.
            </p>
          )}
          {state.status === "success" && state.matches.length > 0 && (
            <ul className="m-0 flex list-none flex-col gap-(--spacing-gap-small) p-0">
              {state.matches.map(({ id, ...card }) => (
                <li key={id}>
                  <MatchCard
                    variant="home-list"
                    href={`/matches/${id}`}
                    {...card}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </BottomSheet>
  );
}
