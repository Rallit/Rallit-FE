import type { ComponentProps } from "react";
import { useNavigate } from "react-router";
import type { SentProposal } from "@/apis/proposals.types";
import { ApplicantListItem } from "@/components/ApplicantListItem";
import { Header } from "@/components/Header";
import { MatchLoadError } from "@/components/home/MatchLoadError";
import { PageLayout } from "@/components/layout/PageLayout";
import {
  formatGenderedMatchTypes,
  formatMatchStart,
} from "@/features/match-detail/format";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { useSentProposals } from "@/hooks/useSentProposals";
import { useSignedImage } from "@/hooks/useSignedImage";
import profilePlaceholder from "../../assets/images/host-applicant-placeholder.png";

const STATUS_BADGES: Record<
  SentProposal["proposalStatus"],
  ComponentProps<typeof ApplicantListItem>["badge"]
> = {
  PENDING: { label: "응답 대기", variant: "blue" },
  ACCEPTED: { label: "수락", variant: "brand" },
  REJECTED: { label: "거절", variant: "neutral" },
  EXPIRED: { label: "만료", variant: "neutral" },
};

function SentProposalItem({
  proposal: { recipient, match, proposalStatus },
}: {
  proposal: SentProposal;
}) {
  const image = useSignedImage(recipient.profileImageUrl);

  return (
    <ApplicantListItem
      name={recipient.nickname}
      description={`${formatMatchStart(match.startsAt)}, ${formatGenderedMatchTypes(match)}`}
      imageSrc={image.url ?? profilePlaceholder}
      badge={STATUS_BADGES[proposalStatus]}
    />
  );
}

export default function SentProposalsPage() {
  const navigate = useNavigate();
  const { proposals, totalCount, hasNext, status, loadMore } =
    useSentProposals();
  const autoLoad = status === "success" && hasNext;
  const sentinel = useInfiniteScroll(autoLoad, loadMore);
  const isEmpty = proposals.length === 0;
  const loadedAll = status === "success" && !hasNext;

  const goBack = () => {
    const historyIndex = (window.history.state as { idx?: number } | null)?.idx;
    if (historyIndex) void navigate(-1);
    else void navigate("/players", { replace: true });
  };

  return (
    <PageLayout
      background="weak"
      header={<Header variant="subpage" title="보낸 제안" onBack={goBack} />}
    >
      <div className="grid grid-cols-1 gap-(--spacing-gap-medium) py-(--spacing-padding-large)">
        <p className="typography-label-r-regular m-0 min-h-5 text-(color:--fg-neutral-tertiary)">
          {totalCount !== undefined && `전체 ${totalCount}건`}
        </p>
        <div className="grid grid-cols-1 gap-(--spacing-gap-small)">
          {!isEmpty && (
            <ul className="m-0 grid list-none grid-cols-1 gap-(--spacing-gap-medium) rounded-(--radius-large) bg-(--bg-neutral-default) px-(--spacing-padding-medium) py-(--spacing-padding-large)">
              {proposals.map((proposal) => (
                <li key={proposal.proposalId}>
                  <SentProposalItem proposal={proposal} />
                </li>
              ))}
            </ul>
          )}
          {status === "loading" && (
            <div role="status">
              <span className="sr-only">보낸 제안을 불러오는 중이에요.</span>
              <div
                aria-hidden="true"
                className={`match-card-skeleton rounded-(--radius-large) bg-(--bg-neutral-default) ${isEmpty ? "h-[194px]" : "h-[78px]"}`}
              />
            </div>
          )}
          {status === "error" && (
            <MatchLoadError
              message="보낸 제안을 불러오지 못했어요."
              onRetry={loadMore}
            />
          )}
          {autoLoad && (
            <div ref={sentinel} aria-hidden="true" className="h-px" />
          )}
          {loadedAll &&
            (isEmpty ? (
              <p
                role="status"
                className="typography-body-regular m-0 grid h-[480px] place-items-center text-center text-(color:--fg-neutral-tertiary)"
              >
                <span>
                  보낸 제안이 없어요.
                  <br />
                  플레이어를 찾아 매치 제안을 보내보세요.
                </span>
              </p>
            ) : (
              <p className="typography-caption-r-medium m-0 text-(color:--fg-neutral-subtle)">
                거절되거나 만료된 제안은 7일 뒤 목록에서 사라져요
              </p>
            ))}
        </div>
      </div>
    </PageLayout>
  );
}
