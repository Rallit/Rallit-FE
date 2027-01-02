import { useState } from "react";
import type { PlayerProfile } from "@/apis/players.types";
import type { PlayerRanking, RankingPeriod } from "@/apis/rankings.types";
import { FilterChip } from "@/components/FilterChip";
import { MatchLoadError } from "@/components/home/MatchLoadError";
import { IconButton } from "@/components/IconButton";
import { formatRankChange, formatRecord } from "@/features/ranking/format";
import { usePlayerRanking } from "@/hooks/usePlayerRanking";
import infoIcon from "../../../assets/icons/info.svg";
import rankSymbol from "../../../assets/icons/rank-symbol.svg";

const PERIODS: { value: RankingPeriod; label: string; title: string }[] = [
  { value: "MONTH", label: "월간", title: "이번 달 순위" },
  { value: "WEEK", label: "주간", title: "이번 주 순위" },
];

function ValueSkeleton({ className }: { className: string }) {
  return (
    <span
      aria-hidden="true"
      className={`match-card-skeleton block rounded-(--radius-small) ${className}`}
    />
  );
}

// 불러오는 중에는 카드는 그대로 두고 값 자리만 비워 둡니다.
function RankingContent({
  ranking,
  title,
}: {
  ranking: PlayerRanking | null;
  title: string;
}) {
  const rank = ranking?.rank ?? null;
  const rankChange = ranking?.rankChange ?? null;
  const change = formatRankChange(rankChange);
  const stats = [
    {
      label: "전적",
      value: ranking && formatRecord(ranking),
    },
    { label: "승률", value: ranking && `${ranking.winRate ?? 0}%` },
    { label: "참여", value: ranking && `${ranking.matchCount}경기` },
  ];

  return (
    <>
      {!ranking && (
        <p role="status" className="sr-only">
          순위를 불러오는 중이에요.
        </p>
      )}
      <div className="relative flex flex-col gap-(--spacing-gap-large) overflow-hidden rounded-(--radius-large) bg-[linear-gradient(var(--bg-secondary-default),var(--blue-100)_63.967%,var(--blue-50))] p-(--spacing-padding-large)">
        <img
          src={rankSymbol}
          alt=""
          className="absolute -top-0.5 right-0 block"
        />
        <div className="relative text-(color:--fg-neutral-inverse)">
          <p className="typography-caption-r-regular m-0">My Rank</p>
          <p className="typography-headline-bold m-0">{title}</p>
        </div>
        <div className="relative flex items-end justify-between text-(color:--fg-neutral-secondary)">
          {ranking ? (
            <>
              <p className="m-0 text-[36px] leading-[30px] font-(--font-weight-semi-bold) tracking-(--letter-spacing-tight)">
                {rank ?? "-"}위
              </p>
              <p className="m-0 flex items-center gap-(--spacing-gap-micro)">
                <span className="typography-headline-bold">
                  {ranking.points}P
                </span>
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
            </>
          ) : (
            <>
              <ValueSkeleton className="h-[30px] w-16 bg-(--bg-neutral-default)/60" />
              <ValueSkeleton className="h-[26px] w-14 bg-(--bg-neutral-default)/60" />
            </>
          )}
        </div>
      </div>

      <dl className="m-0 flex pt-1">
        {stats.map(({ label, value }) => (
          <div key={label} className="grid flex-1 justify-items-center gap-0.5">
            <dt className="typography-caption-r-medium text-(color:--fg-neutral-subtle)">
              {label}
            </dt>
            <dd className="typography-label-r-bold m-0 text-(color:--fg-neutral-default)">
              {value ?? (
                <ValueSkeleton className="my-0.5 h-4 w-11 bg-(--bg-neutral-weak)" />
              )}
            </dd>
          </div>
        ))}
      </dl>
    </>
  );
}

export function PlayerRankingCard({
  userId,
  headToHead,
}: Pick<PlayerProfile, "userId" | "headToHead">) {
  const [period, setPeriod] = useState(PERIODS[0]);
  const { state, retry } = usePlayerRanking(userId, period.value);

  return (
    <section
      aria-labelledby="player-ranking-title"
      className="flex flex-col gap-(--spacing-gap-medium) rounded-(--radius-large) bg-(--bg-neutral-default) p-(--spacing-padding-large)"
    >
      <div className="flex items-center gap-(--spacing-gap-micro)">
        <h2
          id="player-ranking-title"
          className="typography-body-bold m-0 text-(color:--fg-neutral-default)"
        >
          랭킹
        </h2>
        <IconButton
          aria-label="랭킹 안내"
          icon={infoIcon}
          iconColor="var(--fg-neutral-subtle)"
          size="small"
          disabled
          className="-m-3"
        />
      </div>

      <div
        role="group"
        aria-label="집계 기간"
        className="flex gap-(--spacing-gap-small)"
      >
        {PERIODS.map((item) => (
          <FilterChip
            key={item.value}
            label={item.label}
            selected={item.value === period.value}
            onClick={() => setPeriod(item)}
          />
        ))}
      </div>

      {state.status === "error" ? (
        // 불러온 뒤와 높이가 같아 아래 내용이 움직이지 않습니다.
        <div className="grid h-[182px] content-center rounded-(--radius-large) bg-(--bg-neutral-weak)">
          <MatchLoadError message="순위를 불러오지 못했어요." onRetry={retry} />
        </div>
      ) : (
        <RankingContent
          ranking={state.status === "success" ? state.ranking : null}
          title={period.title}
        />
      )}

      {headToHead && (
        <dl className="m-0 flex items-center justify-between rounded-(--radius-small) bg-(--bg-neutral-weak) px-(--spacing-padding-medium) py-(--spacing-padding-micro)">
          <dt className="typography-caption-r-regular text-(color:--fg-neutral-secondary)">
            나와의 전적
          </dt>
          <dd className="typography-caption-r-medium m-0 text-(color:--fg-neutral-default)">
            {formatRecord({
              wins: headToHead.myWins,
              draws: headToHead.draws,
              losses: headToHead.myLosses,
            })}
          </dd>
        </dl>
      )}
    </section>
  );
}
