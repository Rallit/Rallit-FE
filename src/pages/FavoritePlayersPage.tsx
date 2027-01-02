import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { setFavoritePlayer } from "@/apis/players";
import type { FavoritePlayer } from "@/apis/players.types";
import { Dialog } from "@/components/Dialog";
import { Header } from "@/components/Header";
import { MatchLoadError } from "@/components/home/MatchLoadError";
import { IconButton } from "@/components/IconButton";
import { PageLayout } from "@/components/layout/PageLayout";
import { PlayerSheets } from "@/components/players/PlayerSheets";
import { Profile } from "@/components/Profile";
import { Toast } from "@/components/Toast";
import { FAVORITE_PLAYERS_PATH } from "@/features/players/favorites";
import { formatRankChange } from "@/features/ranking/format";
import { useFavoritePlayerList } from "@/hooks/useFavoritePlayerList";
import { useSignedImage } from "@/hooks/useSignedImage";
import likeBlueIcon from "../../assets/icons/like-blue.svg";
import likeFilledIcon from "../../assets/icons/like-filled.svg";
import likeStrongIcon from "../../assets/icons/like-strong.svg";
import warningIcon from "../../assets/icons/toast-warning-round.svg";

const rowStyle =
  "box-border flex w-full items-center gap-(--spacing-gap-medium) rounded-(--radius-medium) px-(--spacing-padding-micro) py-(--spacing-padding-small)";
const strongStyle =
  "text-[16px] leading-[normal] font-(--font-weight-semi-bold) text-(color:--fg-neutral-default)";

function PlayerInfo({ player }: { player: FavoritePlayer }) {
  const image = useSignedImage(player.profileImageUrl);

  return (
    <>
      <Profile src={image.url} size="S" onError={image.handleError} />
      <span className="grid min-w-0 flex-1 gap-1">
        <span className={`${strongStyle} truncate`}>{player.nickname}</span>
        <span className="flex items-center gap-1.5 text-[13px] leading-[normal] font-(--font-weight-medium) whitespace-nowrap text-(color:--fg-neutral-tertiary)">
          포인트 {player.points}P
          <span
            aria-hidden="true"
            className="h-[11px] w-px bg-(--border-neutral-default)"
          />
          승률 {player.winRate ?? 0}%
        </span>
      </span>
    </>
  );
}

function PlayerRow({
  player,
  onOpen,
}: {
  player: FavoritePlayer;
  onOpen: () => void;
}) {
  const change = formatRankChange(player.rankChange);

  return (
    <button
      type="button"
      onClick={onOpen}
      className={`${rowStyle} cursor-pointer appearance-none border-0 bg-transparent text-start`}
    >
      <PlayerInfo player={player} />
      <span className="grid shrink-0 justify-items-end gap-0.5">
        <span className={strongStyle}>{player.rank ?? "-"}위</span>
        {player.rank !== null && (
          <span
            className={`text-[12px] leading-[normal] font-(--font-weight-medium) ${
              (player.rankChange ?? 0) > 0
                ? "text-(color:--fg-accent-default)"
                : "text-(color:--fg-neutral-tertiary)"
            }`}
          >
            <span aria-hidden="true">{change.text}</span>
            <span className="sr-only">{change.label}</span>
          </span>
        )}
      </span>
    </button>
  );
}

function FavoritePlayersEmpty() {
  return (
    <div className="flex flex-col items-center gap-(--spacing-gap-medium) py-(--spacing-padding-extra-large) text-center">
      <img src={likeStrongIcon} alt="" className="block" />
      <div>
        <p className="typography-body-medium m-0 text-(color:--fg-neutral-default)">
          관심 플레이어가 없어요
        </p>
        <p className="typography-caption-r-medium m-0 break-keep text-(color:--fg-neutral-tertiary)">
          관심 플레이어를 추가하고 랭킹 변화를 확인해 보세요
        </p>
      </div>
    </div>
  );
}

export default function FavoritePlayersPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const playerId = Number(searchParams.get("player"));
  // 프로필에서 하트를 바꿨을 수 있어 닫을 때 다시 불러옵니다.
  const { state, retry, remove } = useFavoritePlayerList(
    Number.isSafeInteger(playerId) && playerId > 0,
  );
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  // 편집 중 하트를 끈 회원입니다. 완료를 눌러야 해제합니다.
  const [uncheckedIds, setUncheckedIds] = useState<number[]>([]);
  const [failed, setFailed] = useState(false);
  const [exitDialogOpen, setExitDialogOpen] = useState(false);
  const players = state.status === "success" ? state.players : [];
  // 편집하는 사이 목록이 바뀌어 빠진 회원은 제외합니다.
  const targetIds =
    state.status === "success"
      ? uncheckedIds.filter((id) => players.some(({ userId }) => userId === id))
      : uncheckedIds;

  const goBack = () => {
    const historyIndex = (window.history.state as { idx?: number } | null)?.idx;
    if (historyIndex) void navigate(-1);
    else void navigate("/players?tab=ranking", { replace: true });
  };

  const toggle = (userId: number) =>
    setUncheckedIds((current) =>
      current.includes(userId)
        ? current.filter((id) => id !== userId)
        : [...current, userId],
    );

  const complete = async () => {
    setFailed(false);
    if (targetIds.length > 0) {
      setSaving(true);
      const results = await Promise.allSettled(
        targetIds.map((userId) => setFavoritePlayer(userId, false)),
      );
      setSaving(false);
      const isRemoved = (_: number, index: number) =>
        results[index].status === "fulfilled";
      const removedIds = targetIds.filter(isRemoved);
      const remainingIds = targetIds.filter(
        (userId) => !removedIds.includes(userId),
      );
      setUncheckedIds(remainingIds);
      if (removedIds.length > 0) remove(removedIds);
      // 실패한 회원은 하트를 끈 채로 남겨 완료를 다시 누를 수 있게 합니다.
      if (remainingIds.length > 0) {
        setFailed(true);
        return;
      }
    }
    setUncheckedIds([]);
    setEditing(false);
  };

  return (
    <PageLayout
      background="weak"
      header={
        <Header
          variant="subpage"
          title="관심 플레이어"
          onBack={() =>
            targetIds.length > 0 && !saving ? setExitDialogOpen(true) : goBack()
          }
          textAction={
            players.length > 0
              ? {
                  label: editing ? "완료" : "편집",
                  accent: editing,
                  disabled: saving,
                  onClick: () => (editing ? void complete() : setEditing(true)),
                }
              : undefined
          }
        />
      }
    >
      <div className="grid grid-cols-1 gap-8 pt-5 pb-12">
        <div className="grid gap-(--spacing-gap-micro)">
          <h2 className="typography-heading-bold m-0 text-(color:--fg-neutral-default)">
            나만의 랭킹보드
          </h2>
          <p className="typography-body-medium m-0 text-(color:--fg-neutral-tertiary)">
            관심 있는 플레이어의 성장을 확인해요
          </p>
        </div>

        {state.status === "loading" && (
          <div role="status">
            <span className="sr-only">관심 플레이어를 불러오는 중이에요.</span>
            <div
              aria-hidden="true"
              className="match-card-skeleton h-[200px] rounded-(--radius-large) bg-(--bg-neutral-default)"
            />
          </div>
        )}
        {state.status === "error" && (
          <MatchLoadError
            message="관심 플레이어를 불러오지 못했어요."
            onRetry={retry}
          />
        )}
        {state.status === "success" && (
          <section
            aria-labelledby="favorite-player-list-title"
            className="grid grid-cols-1 gap-(--spacing-gap-large) rounded-(--radius-large) bg-(--bg-neutral-default) p-(--spacing-padding-large)"
          >
            <h3
              id="favorite-player-list-title"
              className="m-0 text-[18px] leading-[normal] font-(--font-weight-semi-bold) text-(color:--fg-neutral-default)"
            >
              관심 플레이어 {players.length}
            </h3>
            {players.length === 0 ? (
              <FavoritePlayersEmpty />
            ) : (
              <ul className="m-0 grid list-none grid-cols-1 gap-(--spacing-gap-micro) p-0">
                {players.map((player) => (
                  <li key={player.userId}>
                    {editing ? (
                      <div className={rowStyle}>
                        <PlayerInfo player={player} />
                        <IconButton
                          aria-label={`${player.nickname} 관심 플레이어`}
                          aria-pressed={!uncheckedIds.includes(player.userId)}
                          icon={
                            uncheckedIds.includes(player.userId)
                              ? likeBlueIcon
                              : likeFilledIcon
                          }
                          disabled={saving}
                          onClick={() => toggle(player.userId)}
                          className="-m-2.5"
                        />
                      </div>
                    ) : (
                      <PlayerRow
                        player={player}
                        onOpen={() =>
                          setSearchParams({ player: String(player.userId) })
                        }
                      />
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
      </div>

      <Toast
        message={failed ? "처리하지 못했어요. 다시 시도해주세요" : null}
        icon={warningIcon}
        onDismiss={() => setFailed(false)}
        className="pointer-events-none fixed inset-x-0 bottom-[calc(var(--unit-16)+env(safe-area-inset-bottom,0px))] z-20 mx-auto box-border flex max-w-[480px] justify-center px-(--unit-16)"
      />
      <PlayerSheets path={FAVORITE_PLAYERS_PATH} />
      <Dialog
        open={exitDialogOpen}
        title="변경을 취소하고 나가시겠어요?"
        description="수정한 사항이 적용되지 않아요."
        cancelLabel="계속 편집하기"
        confirmLabel="나가기"
        onCancel={() => setExitDialogOpen(false)}
        onConfirm={goBack}
      />
    </PageLayout>
  );
}
