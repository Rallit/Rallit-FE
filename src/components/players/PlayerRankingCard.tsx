import { FilterChip } from "@/components/FilterChip";
import { IconButton } from "@/components/IconButton";
import infoIcon from "../../../assets/icons/info.svg";
import rankSymbol from "../../../assets/icons/rank-symbol.svg";

// 랭킹 API가 없어 시안의 값을 임시로 보여줍니다. main 배포 전에 교체합니다.
const temporaryRanking = {
  rank: "1위",
  points: "18P",
  change: "▲3",
  stats: [
    { label: "전적", value: "2승 1패" },
    { label: "승률", value: "67%" },
    { label: "참여", value: "3경기" },
  ],
};

export function PlayerRankingCard() {
  const { rank, points, change, stats } = temporaryRanking;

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

      <div className="flex gap-(--spacing-gap-small)">
        <FilterChip label="월간" selected disabled />
        <FilterChip label="주간" disabled />
      </div>

      <div className="relative flex flex-col gap-(--spacing-gap-large) overflow-hidden rounded-(--radius-large) bg-[linear-gradient(var(--bg-secondary-default),var(--blue-100)_63.967%,var(--blue-50))] p-(--spacing-padding-large)">
        <img
          src={rankSymbol}
          alt=""
          className="absolute -top-0.5 right-0 block"
        />
        <div className="relative text-(color:--fg-neutral-inverse)">
          <p className="typography-caption-r-regular m-0">My Rank</p>
          <p className="typography-headline-bold m-0">이번달 순위</p>
        </div>
        <div className="relative flex items-end justify-between text-(color:--fg-neutral-secondary)">
          <p className="m-0 text-[36px] leading-[30px] font-(--font-weight-semi-bold) tracking-(--letter-spacing-tight)">
            {rank}
          </p>
          <p className="m-0 flex items-center gap-(--spacing-gap-micro)">
            <span className="typography-headline-bold">{points}</span>
            <span className="text-[13px] font-(--font-weight-medium) text-(color:--fg-accent-default)">
              {change}
            </span>
          </p>
        </div>
      </div>

      <dl className="m-0 flex pt-1">
        {stats.map(({ label, value }) => (
          <div key={label} className="grid flex-1 justify-items-center gap-0.5">
            <dt className="typography-caption-r-medium text-(color:--fg-neutral-subtle)">
              {label}
            </dt>
            <dd className="typography-label-r-bold m-0 text-(color:--fg-neutral-default)">
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
