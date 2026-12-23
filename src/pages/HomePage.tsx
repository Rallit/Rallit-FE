import { useEffect, useState } from "react";
import filterIcon from "../../assets/icons/filter.svg";
import { getRecommendedMatches } from "@/apis/matches";
import { ActionButton } from "@/components/ActionButton";
import { FilterChip } from "@/components/FilterChip";
import { IconButton } from "@/components/IconButton";
import { MatchCard } from "@/components/MatchCard";
import { RECOMMENDED_MATCHES_MOCK } from "@/components/home/recommendedMatches.mock";
import {
  toRecommendedMatch,
  type RecommendedMatch,
} from "@/features/home/recommendations";
import { authMode } from "@/platform/authConfig.web";

type HomePageProps = {
  matches?: readonly RecommendedMatch[];
};

export default function HomePage({ matches: suppliedMatches }: HomePageProps) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{
    attempt: number;
    matches: RecommendedMatch[] | null;
  }>();
  const localMatches =
    suppliedMatches ??
    (authMode === "mock" ? RECOMMENDED_MATCHES_MOCK : undefined);

  useEffect(() => {
    if (localMatches) return;

    const controller = new AbortController();
    getRecommendedMatches({ page: 0, size: 5 }, controller.signal)
      .then(({ items }) => items.map(toRecommendedMatch))
      .then(
        (matches) => {
          if (!controller.signal.aborted) setResult({ attempt, matches });
        },
        () => {
          if (!controller.signal.aborted) setResult({ attempt, matches: null });
        },
      );

    return () => controller.abort();
  }, [attempt, localMatches]);

  const matches =
    localMatches ?? (result?.attempt === attempt ? result.matches : undefined);

  return (
    <section
      aria-labelledby="match-list-title"
      className="flex flex-col gap-(--spacing-gap-medium) pt-4 pb-20"
    >
      <div className="flex flex-col gap-(--spacing-gap-small)">
        <h2
          id="match-list-title"
          className="typography-heading-bold m-0 text-(color:--fg-neutral-default)"
        >
          매치 찾기
        </h2>
        <div
          role="group"
          aria-label="매치 정렬 및 필터"
          className="flex flex-wrap items-center gap-(--spacing-gap-micro)"
        >
          <IconButton
            aria-label="매치 정렬"
            icon={filterIcon}
            size="small"
            disabled
            className="size-9! rounded-(--radius-full) inset-ring inset-ring-(--border-neutral-default) enabled:bg-(--bg-neutral-default) disabled:bg-(--bg-state-disabled)"
          />
          {["일시", "지역", "조건", "랭킹매치"].map((label) => (
            <FilterChip
              key={label}
              label={label}
              disabled
              className="disabled:bg-(--bg-state-disabled)"
            />
          ))}
        </div>
      </div>
      {matches === undefined ? (
        <p
          role="status"
          className="typography-body-regular m-0 py-6 text-center text-(color:--fg-neutral-tertiary)"
        >
          매치를 불러오는 중이에요.
        </p>
      ) : matches === null ? (
        <div className="flex flex-col items-center gap-(--spacing-gap-small) py-6">
          <p
            role="alert"
            className="typography-body-regular m-0 text-center text-(color:--fg-neutral-tertiary)"
          >
            매치를 불러오지 못했어요.
          </p>
          <ActionButton
            variant="tertiary"
            size="S"
            onClick={() => setAttempt((count) => count + 1)}
          >
            다시 시도
          </ActionButton>
        </div>
      ) : matches.length === 0 ? (
        <p className="typography-body-regular m-0 py-6 text-center text-(color:--fg-neutral-tertiary)">
          조건에 맞는 매치가 없어요
        </p>
      ) : (
        <ul className="m-0 flex list-none flex-col gap-(--spacing-gap-small) p-0">
          {matches.map(({ id, ...card }) => (
            <li key={id}>
              <MatchCard
                variant="home-list"
                href={`/matches/${id}`}
                {...card}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
