import { useNavigate } from "react-router";
import type { FavoritePlayer } from "@/apis/players.types";
import { MatchLoadError } from "@/components/home/MatchLoadError";
import { TextButton } from "@/components/TextButton";
import { FAVORITE_PLAYERS_PATH } from "@/features/players/favorites";
import { formatRankChange } from "@/features/ranking/format";
import { useFavoritePlayers } from "@/hooks/useFavoritePlayers";
import { useHorizontalMouseDrag } from "@/hooks/useHorizontalMouseDrag";
import { useSignedImage } from "@/hooks/useSignedImage";
import likeIcon from "../../../assets/icons/like.svg";
import profilePlaceholder from "../../../assets/images/host-applicant-placeholder.png";

// 연승, 순위 변동, 순위 중 먼저 해당하는 하나만 보여 줍니다.
function getStatus({ winStreak, rankChange, rank }: FavoritePlayer) {
  const subtle = "text-(color:--fg-neutral-subtle)";
  if (winStreak >= 2) return { text: `${winStreak}연승`, color: subtle };
  if (rankChange) {
    return {
      ...formatRankChange(rankChange),
      color:
        rankChange > 0
          ? "text-(color:--fg-accent-default)"
          : "text-(color:--fg-neutral-tertiary)",
    };
  }
  return { text: rank ? `${rank}위` : "순위 없음", color: subtle };
}

function FavoritePlayerItem({ player }: { player: FavoritePlayer }) {
  const image = useSignedImage(player.profileImageUrl);
  const status = getStatus(player);

  return (
    <li className="grid w-15 shrink-0 grid-cols-1 gap-(--spacing-gap-micro) text-center">
      <img
        src={image.url ?? profilePlaceholder}
        alt=""
        onError={image.handleError}
        className="pointer-events-none block h-18 w-full rounded-(--radius-medium) bg-(--bg-neutral-weak) object-cover"
      />
      <div>
        <p className="typography-caption-r-medium m-0 truncate text-(color:--fg-neutral-default)">
          {player.nickname}
        </p>
        <p className={`typography-caption-s-medium m-0 ${status.color}`}>
          {"label" in status ? (
            <>
              <span aria-hidden="true">{status.text}</span>
              <span className="sr-only">{status.label}</span>
            </>
          ) : (
            status.text
          )}
        </p>
      </div>
    </li>
  );
}

function FavoritePlayersEmpty() {
  return (
    <section className="mt-3 mb-1 flex items-center gap-(--spacing-gap-medium) rounded-(--radius-large) bg-(--bg-neutral-default) p-(--spacing-padding-large)">
      <span className="grid size-10 shrink-0 place-items-center rounded-(--radius-medium) bg-(--bg-neutral-weak)">
        <img src={likeIcon} alt="" className="block" />
      </span>
      <div className="grid min-w-0 flex-1 gap-(--spacing-gap-micro)">
        <h2 className="typography-body-bold m-0 text-(color:--fg-neutral-strong)">
          관심 플레이어 추가하기
        </h2>
        <p className="typography-label-r-regular m-0 text-(color:--fg-neutral-secondary)">
          프로필을 확인하고 추가해보세요
        </p>
      </div>
    </section>
  );
}

export function FavoritePlayers() {
  const navigate = useNavigate();
  const { state, retry } = useFavoritePlayers();
  const mouseDrag = useHorizontalMouseDrag();

  if (state.status === "success" && state.players.length === 0) {
    return <FavoritePlayersEmpty />;
  }

  return (
    <section
      aria-labelledby="favorite-players-title"
      className="mb-3.5 grid min-w-0"
    >
      <div className="flex items-center justify-between px-(--spacing-padding-small)">
        <h2
          id="favorite-players-title"
          className="typography-label-r-medium m-0 text-(color:--fg-neutral-default)"
        >
          관심 플레이어
        </h2>
        <TextButton
          label="전체보기"
          onClick={() => void navigate(FAVORITE_PLAYERS_PATH)}
        />
      </div>

      {state.status === "loading" && (
        <div role="status">
          <span className="sr-only">관심 플레이어를 불러오는 중이에요.</span>
          <div
            aria-hidden="true"
            className="flex h-28 gap-(--spacing-gap-small) overflow-hidden"
          >
            {[0, 1, 2, 3, 4].map((index) => (
              <div
                key={index}
                className="h-18 w-15 shrink-0 rounded-(--radius-medium) bg-(--bg-neutral-default)"
              />
            ))}
          </div>
        </div>
      )}
      {state.status === "error" && (
        <MatchLoadError
          message="관심 플레이어를 불러오지 못했어요."
          onRetry={retry}
        />
      )}
      {state.status === "success" && (
        <div
          {...mouseDrag}
          className="-mx-(--unit-16) overflow-x-auto scrollbar-none select-none"
        >
          <ul className="m-0 flex w-max list-none gap-(--spacing-gap-small) px-(--unit-16) py-0">
            {state.players.map((player) => (
              <FavoritePlayerItem key={player.userId} player={player} />
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
