import { useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router";
import type { Player, RecentPlayer } from "@/apis/players.types";
import { FilterChip } from "@/components/FilterChip";
import { Header } from "@/components/Header";
import { MatchLoadError } from "@/components/home/MatchLoadError";
import { PageLayout } from "@/components/layout/PageLayout";
import { HostedMatchesSheet } from "@/components/players/HostedMatchesSheet";
import { PlayerProfileSheet } from "@/components/players/PlayerProfileSheet";
import { ProposalSheet } from "@/components/players/ProposalSheet";
import { ProfileCard } from "@/components/ProfileCard";
import { Toast } from "@/components/Toast";
import { formatExperience } from "@/features/match-detail/format";
import {
  createPlayerFilter,
  getPlayerBadge,
  type RecommendChip,
} from "@/features/players/recommend";
import { useAuthContext } from "@/hooks/useAuthContext";
import { useHorizontalMouseDrag } from "@/hooks/useHorizontalMouseDrag";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { usePlayers } from "@/hooks/usePlayers";
import { useRecentPlayers } from "@/hooks/useRecentPlayers";
import { useSignedImage } from "@/hooks/useSignedImage";
import warningIcon from "../../assets/icons/toast-warning-round.svg";
import profilePlaceholder from "../../assets/images/host-applicant-placeholder.png";

const chips: { value: RecommendChip; label: string }[] = [
  { value: "area", label: "같은 지역" },
  { value: "time", label: "시간 맞음" },
  { value: "ntrp", label: "실력 비슷" },
];

function getDetails({ experienceYears, ntrp }: Player) {
  return [
    { label: "구력", value: formatExperience(experienceYears) },
    { label: "NTRP", value: ntrp },
  ];
}

type PlayerCardProps<T extends Player> = {
  player: T;
  badge?: string;
  onOpen: () => void;
};

function RecentPlayerCard({
  player,
  badge,
  onOpen,
  onPropose,
}: PlayerCardProps<RecentPlayer> & { onPropose: () => void }) {
  const image = useSignedImage(player.profileImageUrl);

  return (
    <ProfileCard
      name={player.nickname}
      imageSrc={image.url ?? profilePlaceholder}
      badge={badge}
      details={getDetails(player)}
      singleAction={{ onClick: onPropose }}
      onOpen={onOpen}
    />
  );
}

function RecommendedPlayerCard({
  player,
  badge,
  onOpen,
}: PlayerCardProps<Player>) {
  const image = useSignedImage(player.profileImageUrl);

  return (
    <ProfileCard
      name={player.nickname}
      imageSrc={image.url ?? profilePlaceholder}
      badge={badge}
      badgeVariant="neutral"
      details={getDetails(player)}
      fullWidth
      onOpen={onOpen}
    />
  );
}

function PlayerListSkeleton({ label }: { label: string }) {
  return (
    <div role="status">
      <span className="sr-only">{label}</span>
      <div
        aria-hidden="true"
        className="grid grid-cols-2 gap-(--spacing-gap-small)"
      >
        {[0, 1, 2, 3].map((index) => (
          <div
            key={index}
            className="h-[174px] rounded-(--radius-medium) bg-(--bg-neutral-default)"
          />
        ))}
      </div>
    </div>
  );
}

export default function PlayerSearchPage() {
  const navigate = useNavigate();
  const { authState } = useAuthContext();
  const profile =
    authState.status === "authenticated" ? authState.user.profile : null;
  const location = useLocation();
  // 호스팅 매치에서 매치 상세에 다녀와도 고른 추천 조건을 유지합니다.
  const [selectedChips, setSelectedChips] = useState<RecommendChip[]>(
    () =>
      (location.state as { selectedChips?: RecommendChip[] } | null)
        ?.selectedChips ?? [],
  );
  const [searchParams, setSearchParams] = useSearchParams();
  const [toast, setToast] = useState<{
    message: string;
    icon?: string;
  } | null>(null);
  // 프로필은 주소의 player, 제안 화면은 proposal, 호스팅 매치는 hosted 값으로 열어
  // 기기의 뒤로 가기로도 닫힙니다.
  const playerId = Number(searchParams.get("player"));
  const recipientId = Number(searchParams.get("proposal"));
  const profileOpen = Number.isSafeInteger(playerId) && playerId > 0;
  const hostedOpen = profileOpen && searchParams.has("hosted");
  const recentPlayers = useRecentPlayers();
  const { players, hasNext, status, loadMore } = usePlayers(
    createPlayerFilter(selectedChips, profile),
  );
  const mouseDrag = useHorizontalMouseDrag();
  const autoLoad = status === "success" && hasNext;
  const sentinel = useInfiniteScroll(autoLoad, loadMore);

  const goBack = (fallback: string, steps = 1) => {
    const historyIndex = (window.history.state as { idx?: number } | null)?.idx;
    if (historyIndex && historyIndex >= steps) void navigate(-steps);
    else void navigate(fallback, { replace: true });
  };

  const openProfile = (player: Player) =>
    setSearchParams({ player: String(player.userId) });

  const toggleChip = (chip: RecommendChip) =>
    setSelectedChips((current) =>
      current.includes(chip)
        ? current.filter((value) => value !== chip)
        : [...current, chip],
    );

  const toastMessage = (
    <Toast
      message={toast?.message ?? null}
      icon={toast?.icon}
      onDismiss={() => setToast(null)}
      className="pointer-events-none fixed inset-x-0 bottom-[calc(var(--unit-16)+env(safe-area-inset-bottom,0px))] z-20 mx-auto box-border flex max-w-[480px] justify-center px-(--unit-16)"
    />
  );

  return (
    <PageLayout
      background="weak"
      header={
        <Header
          variant="subpage"
          title="플레이어 찾기"
          onBack={() => goBack("/players")}
        />
      }
    >
      <div className="grid gap-10 pt-5 pb-12">
        {recentPlayers.length > 0 && (
          <section
            aria-labelledby="recent-players-title"
            className="grid min-w-0 gap-(--spacing-gap-medium)"
          >
            <div className="grid gap-(--spacing-gap-micro)">
              <h2
                id="recent-players-title"
                className="typography-heading-bold m-0 text-(color:--fg-neutral-default)"
              >
                최근 함께한 사람
              </h2>
              <p className="typography-body-regular m-0 text-(color:--fg-neutral-secondary)">
                최근 진행한 3개 매치를 함께한 플레이어예요
              </p>
            </div>
            <div
              {...mouseDrag}
              className="-mx-(--unit-16) flex snap-x gap-(--spacing-gap-micro) overflow-x-auto px-(--unit-16) scrollbar-none select-none"
            >
              {recentPlayers.map((player) => (
                <div
                  key={player.userId}
                  className="shrink-0 snap-start scroll-ml-(--unit-16)"
                >
                  <RecentPlayerCard
                    player={player}
                    badge={getPlayerBadge(player, profile)}
                    onOpen={() => openProfile(player)}
                    onPropose={() =>
                      setSearchParams({ proposal: String(player.userId) })
                    }
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        <section
          aria-labelledby="recommended-players-title"
          className="grid min-w-0 gap-(--spacing-gap-medium)"
        >
          <h2
            id="recommended-players-title"
            className="typography-heading-bold m-0 text-(color:--fg-neutral-default)"
          >
            추천 플레이어
          </h2>
          <div
            role="group"
            aria-label="추천 조건"
            className="flex flex-wrap gap-(--spacing-gap-micro)"
          >
            {chips.map(({ value, label }) => (
              <FilterChip
                key={value}
                label={label}
                selected={selectedChips.includes(value)}
                onClick={() => toggleChip(value)}
              />
            ))}
          </div>

          {players.length > 0 && (
            <ul className="m-0 grid list-none grid-cols-2 gap-(--spacing-gap-small) p-0">
              {players.map((player) => (
                <li key={player.userId} className="min-w-0">
                  <RecommendedPlayerCard
                    player={player}
                    badge={getPlayerBadge(player, profile)}
                    onOpen={() => openProfile(player)}
                  />
                </li>
              ))}
            </ul>
          )}
          {status === "loading" && (
            <PlayerListSkeleton label="플레이어를 불러오는 중이에요." />
          )}
          {status === "error" && (
            <MatchLoadError
              message="플레이어를 불러오지 못했어요."
              onRetry={loadMore}
            />
          )}
          {status === "success" && players.length === 0 && !hasNext && (
            <p
              role="status"
              className="typography-body-regular m-0 py-6 text-center text-(color:--fg-neutral-tertiary)"
            >
              조건에 맞는 플레이어가 없어요
            </p>
          )}
          {autoLoad && (
            <div ref={sentinel} aria-hidden="true" className="h-px" />
          )}
        </section>
      </div>

      {profileOpen && (
        <PlayerProfileSheet
          key={`profile-${playerId}`}
          userId={playerId}
          onClose={() => goBack("/players/search")}
          onPropose={() =>
            setSearchParams({
              player: String(playerId),
              proposal: String(playerId),
            })
          }
          onOpenHostedMatches={() =>
            setSearchParams(
              { player: String(playerId), hosted: "1" },
              { state: { selectedChips } },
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
          onClose={() => goBack(`/players/search?player=${playerId}`)}
        />
      )}
      {Number.isSafeInteger(recipientId) && recipientId > 0 && (
        <ProposalSheet
          key={recipientId}
          userId={recipientId}
          onClose={(sent) =>
            // 제안을 보냈으면 프로필도 닫고 플레이어 찾기로 돌아갑니다.
            goBack(
              sent || !profileOpen
                ? "/players/search"
                : `/players/search?player=${playerId}`,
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
    </PageLayout>
  );
}
