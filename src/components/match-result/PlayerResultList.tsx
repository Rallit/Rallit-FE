import type { MatchParticipant, PlayerResult } from "@/apis/matchResults.types";
import { Badge } from "@/components/Badge";
import { Profile } from "@/components/Profile";

type PlayerResultListProps = {
  participants: readonly MatchParticipant[];
  results: readonly PlayerResult[];
};

export function PlayerResultList({
  participants,
  results,
}: PlayerResultListProps) {
  return (
    <ul className="m-0 grid list-none grid-cols-[minmax(0,1fr)] gap-(--spacing-gap-medium) px-(--spacing-padding-micro) py-0">
      {participants.map(({ userId, nickname, profileImageUrl }) => {
        const result = results.find((item) => item.userId === userId);
        const played = result && result.wins + result.losses > 0;
        const points = result?.points ?? null;
        const score = points !== null && `${points > 0 ? "+" : ""}${points}P`;

        return (
          <li
            key={userId}
            className="flex items-center gap-(--spacing-gap-medium)"
          >
            <Profile src={profileImageUrl} size="S" />
            <span className="typography-label-r-medium min-w-0 flex-1 truncate text-(color:--fg-neutral-default)">
              {nickname}
            </span>
            <span className="typography-label-r-regular shrink-0 text-(color:--fg-neutral-secondary)">
              {played ? `${result.wins}승 ${result.losses}패` : "기록 없음"}
            </span>
            {points !== null && (
              <Badge variant={points > 0 ? "neutral" : "alert"} fitContent>
                {result?.noShow ? `노쇼 ${score}` : score}
              </Badge>
            )}
          </li>
        );
      })}
    </ul>
  );
}
