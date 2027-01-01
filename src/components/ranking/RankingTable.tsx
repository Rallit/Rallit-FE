import { useState } from "react";
import type {
  RankingPeriod,
  RankingPlayer,
  RankingSort,
  Rankings,
} from "@/apis/rankings.types";
import { DropdownMenu } from "@/components/DropdownMenu";
import { MatchLoadError } from "@/components/home/MatchLoadError";
import { Profile } from "@/components/Profile";
import { useRankings } from "@/hooks/useRankings";
import { useSignedImage } from "@/hooks/useSignedImage";
import dashedLine from "../../../assets/icons/dashed-line.svg";
import downIcon from "../../../assets/icons/down.svg";
import emptyIcon from "../../../assets/icons/rank-empty.svg";

const SORTS: Record<RankingSort, { label: string; description: string }> = {
  POINTS: { label: "포인트순", description: "랭킹 포인트 높은 순" },
  MATCHES: { label: "참여순", description: "선택한 기간의 경기 수" },
};

const strongClass =
  "text-[16px] leading-[normal] font-(--font-weight-semi-bold) text-(color:--fg-neutral-default)";

function formatRankChange(change: number | null) {
  if (!change) return { text: "–", label: "순위 변동 없음" };
  return change > 0
    ? { text: `▲${change}`, label: `${change}계단 상승` }
    : { text: `▼${-change}`, label: `${-change}계단 하락` };
}

function RankingRow({
  player,
  isMe,
}: {
  player: RankingPlayer;
  isMe: boolean;
}) {
  const image = useSignedImage(player.profileImageUrl);
  const change = formatRankChange(player.rankChange);

  return (
    <li
      className={`flex items-center gap-(--spacing-gap-medium) rounded-(--radius-medium) max-[360px]:gap-(--spacing-gap-small) px-(--spacing-padding-small) py-2.5 ${isMe ? "bg-(--blue-50)" : ""}`}
    >
      <span className={`${strongClass} w-6 shrink-0 text-center`}>
        {player.rank}
        <span className="sr-only">위</span>
      </span>
      <Profile src={image.url} size="S" onError={image.handleError} />
      <div className="grid min-w-0 flex-1 gap-0.5">
        <p className={`${strongClass} m-0 truncate`}>
          {isMe ? "나" : player.nickname}
        </p>
        <p className="m-0 flex flex-wrap items-center gap-x-1.5 text-[13px] whitespace-nowrap leading-[normal] font-(--font-weight-medium) text-(color:--fg-neutral-tertiary)">
          <span>NTRP {player.ntrp}</span>
          <span
            aria-hidden="true"
            className="h-[11px] w-px bg-(--border-neutral-default)"
          />
          <span>
            {player.wins}승 {player.losses}패
          </span>
        </p>
      </div>
      <div className="grid shrink-0 justify-items-end gap-0.5">
        <p className={`${strongClass} m-0`}>{player.points}P</p>
        <p
          className={`m-0 text-[12px] leading-[normal] font-(--font-weight-medium) ${
            (player.rankChange ?? 0) > 0
              ? "text-(color:--fg-accent-default)"
              : "text-(color:--fg-neutral-tertiary)"
          }`}
        >
          <span aria-hidden="true">{change.text}</span>
          <span className="sr-only">{change.label}</span>
        </p>
      </div>
    </li>
  );
}

function RankingRows({
  rankings,
  userId,
}: {
  rankings: Rankings;
  userId: number;
}) {
  const { items } = rankings.players;
  const top = items.slice(0, 3);
  // 내가 3위 안팎이면 위쪽과 겹치는 회원이 있어 빼고 이어 붙입니다.
  const near = rankings.nearMe.filter(
    (player) => !top.some(({ userId }) => userId === player.userId),
  );
  // 동점은 순위가 같아 숫자로는 알 수 없어, 내 바로 위 회원이 4위 안에 없을 때 생략 선을 넣습니다.
  const skipped =
    near.length > 0 &&
    !items.some(({ userId }) => userId === rankings.nearMe[0].userId);

  if (top.length === 0) {
    return (
      <div className="flex flex-col items-center gap-(--spacing-gap-medium) py-(--spacing-padding-extra-large) text-center">
        <img src={emptyIcon} alt="" className="block" />
        <div>
          <p className="typography-label-r-bold m-0 text-(color:--fg-neutral-default)">
            아직 등록된 랭킹이 없어요
          </p>
          <p className="typography-caption-r-bold m-0 text-(color:--fg-neutral-tertiary)">
            이번 주 첫 번째 랭커에 도전해 보세요
          </p>
        </div>
      </div>
    );
  }

  const toRow = (player: RankingPlayer) => (
    <RankingRow
      key={player.userId}
      player={player}
      isMe={player.userId === userId}
    />
  );

  return (
    <ol className="m-0 grid list-none gap-(--spacing-gap-micro) p-0">
      {top.map(toRow)}
      {skipped && (
        <li
          aria-hidden="true"
          className="flex justify-center overflow-hidden py-1.5"
        >
          <img
            src={dashedLine}
            alt=""
            width={300}
            height={1}
            className="block shrink-0"
          />
        </li>
      )}
      {near.map(toRow)}
    </ol>
  );
}

export function RankingTable({
  period,
  userId,
}: {
  period: RankingPeriod;
  userId: number;
}) {
  const [sort, setSort] = useState<RankingSort>("POINTS");
  const [menuOpen, setMenuOpen] = useState(false);
  const { state, retry } = useRankings(period, sort);

  return (
    <section
      aria-labelledby="ranking-table-title"
      className="flex flex-col gap-(--spacing-gap-micro) rounded-(--radius-large) bg-(--bg-neutral-default) p-(--spacing-padding-large)"
    >
      <div className="flex items-center justify-between">
        <h2
          id="ranking-table-title"
          className="typography-headline-bold m-0 text-(color:--fg-neutral-default)"
        >
          순위표
        </h2>
        <div className="relative">
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={(event) => {
              // 메뉴를 닫았을 때 포커스가 버튼으로 돌아오도록 먼저 포커스를 준다.
              event.currentTarget.focus();
              setMenuOpen(true);
            }}
            className="typography-label-r-medium flex cursor-pointer appearance-none items-center gap-(--spacing-gap-micro) rounded-[10px] border border-solid border-(--border-neutral-default) bg-transparent py-(--spacing-padding-small) pr-(--spacing-padding-small) pl-(--spacing-padding-medium) text-(color:--fg-neutral-secondary)"
          >
            {SORTS[sort].label}
            <img src={downIcon} alt="" className="block" />
          </button>
          <DropdownMenu
            label="순위 기준"
            open={menuOpen}
            onClose={() => setMenuOpen(false)}
            className="top-full right-0 mt-1.5 w-[220px]! rounded-(--radius-medium)! py-(--spacing-padding-small)! shadow-[0_4px_16px_#00000014]"
            items={(Object.keys(SORTS) as RankingSort[]).map((value) => ({
              ...SORTS[value],
              selected: sort === value,
              onSelect: () => setSort(value),
            }))}
          />
        </div>
      </div>

      {state.status === "loading" && (
        <p
          role="status"
          className="typography-label-r-regular m-0 py-(--spacing-padding-extra-large) text-center text-(color:--fg-neutral-tertiary)"
        >
          순위표를 불러오는 중이에요.
        </p>
      )}
      {state.status === "error" && (
        <MatchLoadError message="순위표를 불러오지 못했어요." onRetry={retry} />
      )}
      {state.status === "success" && (
        <RankingRows rankings={state.rankings} userId={userId} />
      )}
    </section>
  );
}
