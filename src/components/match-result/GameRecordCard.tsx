import type { MatchGame, MatchParticipant } from "@/apis/matchResults.types";
import { Profile } from "@/components/Profile";

type GameRecordCardProps = {
  number: number;
  game: MatchGame;
  participants: readonly MatchParticipant[];
  // 확정 전에만 마지막 수정자를 보여준다.
  editable: boolean;
  // 무효 처리된 기록은 흐리게 보여준다.
  voided?: boolean;
  onClick?: () => void;
};

export function GameRecordCard({
  number,
  game,
  participants,
  editable,
  voided = false,
  onClick,
}: GameRecordCardProps) {
  const rows = [
    { label: "승", side: game.winner, winner: true },
    { label: "패", side: game.loser, winner: false },
  ].filter(({ side }) => side.userIds.length > 0);

  const content = (
    <>
      <span className="typography-caption-r-medium flex justify-between gap-(--spacing-gap-small) text-(color:--fg-neutral-tertiary)">
        <span className="shrink-0">{number}게임</span>
        {editable && (
          <span className="typography-caption-r-regular truncate text-(color:--fg-neutral-subtle)">
            마지막 수정: {game.lastModifiedBy}
          </span>
        )}
      </span>
      <span className="grid grid-cols-[minmax(0,1fr)] gap-(--spacing-gap-micro)">
        {rows.map(({ label, side, winner }) => {
          const players = side.userIds.flatMap(
            (id) => participants.find(({ userId }) => userId === id) ?? [],
          );
          return (
            <span
              key={label}
              className="flex items-center gap-(--spacing-gap-small)"
            >
              <span
                aria-hidden="true"
                className={`flex shrink-0 -space-x-2 ${voided ? "opacity-40" : ""}`}
              >
                {players.map(({ userId, profileImageUrl }) => (
                  <Profile
                    key={userId}
                    src={profileImageUrl}
                    size="XS"
                    className={
                      winner ? "border-(--border-brand-focus)!" : undefined
                    }
                  />
                ))}
              </span>
              <span
                className={`typography-label-r-regular min-w-0 flex-1 truncate ${voided ? "text-(color:--fg-neutral-subtle)" : "text-(color:--fg-neutral-secondary)"}`}
              >
                {players.map(({ nickname }) => nickname).join(", ")}
              </span>
              <span
                className={`typography-label-r-medium shrink-0 ${voided ? "text-(color:--fg-neutral-subtle)" : "text-(color:--fg-neutral-default)"}`}
              >
                {side.score === null ? label : `${label} ${side.score}`}
              </span>
            </span>
          );
        })}
      </span>
    </>
  );

  const className =
    "box-border grid w-full min-w-0 grid-cols-[minmax(0,1fr)] gap-(--spacing-gap-small) rounded-(--radius-medium) border-0 bg-(--bg-neutral-weak) p-(--spacing-padding-medium) text-start";

  return onClick ? (
    <button
      type="button"
      onClick={onClick}
      className={`${className} cursor-pointer appearance-none`}
    >
      {content}
    </button>
  ) : (
    <div className={className}>{content}</div>
  );
}
