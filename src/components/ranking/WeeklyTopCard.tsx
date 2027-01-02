import type { RankingPlayer, Rankings } from "@/apis/rankings.types";
import { Profile } from "@/components/Profile";
import { useSignedImage } from "@/hooks/useSignedImage";

// 가운데가 가장 높은 시상대 순서입니다.
const PODIUM = [
  { index: 1, height: "h-[140px]" },
  { index: 0, height: "h-[170px]" },
  { index: 2, height: "h-[124px]" },
];
const RANK_LABELS = ["1st", "2nd", "3rd"];

function PodiumPlayer({ player }: { player: RankingPlayer }) {
  const image = useSignedImage(player.profileImageUrl);

  return (
    <>
      <Profile src={image.url} size="M" onError={image.handleError} />
      <p className="typography-label-r-bold absolute inset-x-0 top-[81px] m-0 truncate px-0.5 text-(color:--fg-neutral-default)">
        {player.nickname}
      </p>
      <p className="typography-caption-r-bold absolute inset-x-0 top-[101px] m-0 text-(color:--fg-accent-default)">
        {player.points > 0 && "+"}
        {player.points}P
      </p>
    </>
  );
}

export function WeeklyTopCard({ rankings }: { rankings: Rankings }) {
  const players = rankings.players.items.slice(0, 3);
  const empty = players.length === 0;

  return (
    <section
      aria-labelledby="weekly-top-title"
      className="relative size-full overflow-hidden rounded-(--radius-large) bg-[linear-gradient(var(--bg-secondary-default),var(--bg-secondary-inverse))] text-(color:--fg-neutral-inverse)"
    >
      <div className="p-(--spacing-padding-large)">
        {!empty && (
          <div className="typography-caption-r-regular flex justify-between">
            <span>Weekly Ranking</span>
            <span>
              시즌 종료까지{" "}
              {rankings.remainingDays === 0
                ? "D-Day"
                : `D-${rankings.remainingDays}`}
            </span>
          </div>
        )}
        <h2
          id="weekly-top-title"
          className="typography-headline-bold m-0 whitespace-nowrap max-[350px]:text-[15px]!"
        >
          {empty ? "아직 랭킹에 참여한 플레이어가 없어요" : "이번주 TOP 3"}
        </h2>
      </div>
      <ol className="absolute inset-x-0 bottom-0 m-0 flex list-none items-end justify-center gap-4 p-0">
        {PODIUM.map(({ index, height }) => {
          const player = players[index];
          return (
            <li
              key={index}
              aria-hidden={player ? undefined : true}
              className={`relative box-border w-17 rounded-t-(--radius-full) bg-[linear-gradient(var(--bg-neutral-default),#ffffff26)] p-1 text-center ${height}`}
            >
              {player ? (
                <PodiumPlayer player={player} />
              ) : (
                <span className="box-border block size-15 rounded-(--radius-full) border border-solid border-(--border-neutral-default) bg-(--bg-neutral-default)" />
              )}
              {/* 동점이면 순위가 같아 자리 순서가 아닌 서버 순위로 표시합니다. */}
              <span className="typography-caption-r-bold absolute top-[51px] left-1/2 -translate-x-1/2 rounded-(--radius-full) bg-(--bg-primary-default) px-(--spacing-padding-small) py-1 text-(color:--fg-neutral-default)">
                {RANK_LABELS[(player?.rank ?? index + 1) - 1]}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
