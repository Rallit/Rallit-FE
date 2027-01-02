import type { PlayerRanking, RankingPeriod } from "@/apis/rankings.types";
import { MatchLoadError } from "@/components/home/MatchLoadError";
import { Profile } from "@/components/Profile";
import { formatRankChange, formatRecord } from "@/features/ranking/format";
import { useAuthContext } from "@/hooks/useAuthContext";
import { usePlayerRanking } from "@/hooks/usePlayerRanking";
import { useSignedImage } from "@/hooks/useSignedImage";
import rankSymbol from "../../../assets/icons/rank-symbol-white.svg";

function MyRankingContent({ ranking }: { ranking: PlayerRanking }) {
  const { authState } = useAuthContext();
  const image = useSignedImage(
    authState.status === "authenticated"
      ? authState.user.profileImageUrl
      : null,
  );
  const { rank, rankChange, points, pointsToNextRank } = ranking;
  const change = formatRankChange(rankChange);
  const stats = [
    { label: "전적", value: formatRecord(ranking) },
    { label: "승률", value: `${ranking.winRate ?? 0}%` },
    { label: "참여", value: `${ranking.matchCount}경기` },
    {
      label: "다음 순위까지",
      value: pointsToNextRank === null ? "-" : `${pointsToNextRank}P`,
    },
  ];

  return (
    <div className="relative flex flex-col gap-[30px] leading-[normal] whitespace-nowrap">
      <div className="flex gap-5">
        <Profile
          src={image.url}
          onError={image.handleError}
          className="size-14!"
        />
        <div className="grid min-w-0 flex-1 content-between">
          <div className="flex justify-between text-[14px] font-(--font-weight-medium) text-(color:--fg-neutral-secondary)">
            <h2 className="m-0 text-[length:inherit] font-[inherit]">
              내 순위
            </h2>
            {rank === null && <span>미참여</span>}
          </div>
          <div className="flex items-center justify-between font-(--font-weight-semi-bold) text-(color:--fg-neutral-default)">
            <p className="m-0 text-[26px]">{rank ?? "-"}위</p>
            <p className="m-0 flex items-center gap-1.5 text-[18px]">
              {points}P
              {rank !== null && (
                <span
                  className={`text-[13px] font-(--font-weight-medium) ${
                    (rankChange ?? 0) > 0
                      ? "text-(color:--fg-accent-default)"
                      : "text-(color:--fg-neutral-tertiary)"
                  }`}
                >
                  <span aria-hidden="true">{change.text}</span>
                  <span className="sr-only">{change.label}</span>
                </span>
              )}
            </p>
          </div>
        </div>
      </div>
      <dl className="m-0 grid grid-cols-2 gap-x-2 gap-y-5 p-(--spacing-padding-small)">
        {stats.map(({ label, value }) => (
          <div key={label} className="grid gap-0.5">
            <dt className="text-[12px] font-(--font-weight-medium) text-(color:--fg-neutral-secondary)">
              {label}
            </dt>
            <dd className="m-0 text-[15px] font-(--font-weight-semi-bold) text-(color:--fg-neutral-default)">
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function MyRankingCard({ period }: { period: RankingPeriod }) {
  const { state, retry } = usePlayerRanking("me", period);

  return (
    <section
      aria-label="내 순위"
      className="relative box-border size-full overflow-hidden rounded-(--radius-large) bg-[linear-gradient(var(--bg-primary-default),var(--bg-neutral-default))] p-5"
    >
      <img
        src={rankSymbol}
        alt=""
        className="pointer-events-none absolute right-0 bottom-0 block"
      />
      {state.status === "loading" && (
        <p
          role="status"
          className="typography-label-r-regular relative m-0 grid h-full place-items-center text-(color:--fg-neutral-secondary)"
        >
          내 순위를 불러오는 중이에요.
        </p>
      )}
      {state.status === "error" && (
        <div className="relative grid h-full place-items-center">
          <MatchLoadError
            message="내 순위를 불러오지 못했어요."
            onRetry={retry}
          />
        </div>
      )}
      {state.status === "success" && (
        <MyRankingContent ranking={state.ranking} />
      )}
    </section>
  );
}
