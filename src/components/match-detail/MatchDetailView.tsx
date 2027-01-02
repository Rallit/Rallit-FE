import { useEffect, useState, type ReactNode } from "react";
import clockIcon from "../../../assets/icons/clock.svg";
import participantIcon from "../../../assets/icons/match-participant.svg";
import alertIcon from "../../../assets/icons/toast-alert-round.svg";
import { getMatchDetail } from "@/apis/matches";
import type { MatchDetail } from "@/apis/matches.types";
import { ActionButton } from "@/components/ActionButton";
import { Badge } from "@/components/Badge";
import { CourtImage } from "@/components/CourtImage";
import { Divider } from "@/components/Divider";
import { Header } from "@/components/Header";
import { MatchLoadError } from "@/components/home/MatchLoadError";
import { useAuthContext } from "@/hooks/useAuthContext";
import { useSignedImage } from "@/hooks/useSignedImage";
import { ProfileCard } from "@/components/ProfileCard";
import { PageLayout } from "@/components/layout/PageLayout";
import {
  formatDeadline,
  formatExperience,
  formatMatchStart,
  formatGenderedMatchTypes,
  formatNtrpRange,
  formatPrice,
} from "@/features/match-detail/format";
import { Toast } from "@/components/Toast";
import {
  APPLIED_TOAST,
  REFUND_POLICY,
  applicationBlockLabels,
  applicationStatusLabels,
  getIneligibleMessage,
} from "@/features/match-detail/copy";
import { ApplySheet } from "./ApplySheet";
import { CourtMap } from "./CourtMap";

const HEADER_SCROLL_THRESHOLD = 240;

type DetailResult = { key: string; match?: MatchDetail; failed?: boolean };

type MatchDetailViewProps = {
  matchId: number;
  onBack: () => void;
  // 있으면 신청 버튼 자리에 대신 보여 줍니다.
  sheet?: ReactNode;
};

export function MatchDetailView({
  matchId,
  onBack,
  sheet,
}: MatchDetailViewProps) {
  const { authState } = useAuthContext();
  const [retryCount, setRetryCount] = useState(0);
  const [result, setResult] = useState<DetailResult>();
  const requestKey = `${matchId}:${retryCount}`;

  useEffect(() => {
    const controller = new AbortController();
    getMatchDetail(matchId, controller.signal).then(
      (match) => setResult({ key: requestKey, match }),
      () => {
        if (!controller.signal.aborted)
          setResult({ key: requestKey, failed: true });
      },
    );
    return () => controller.abort();
  }, [matchId, requestKey]);

  const [image, setImage] = useState<HTMLDivElement | null>(null);
  const [headerFilled, setHeaderFilled] = useState(false);
  const [applyOpen, setApplyOpen] = useState(false);
  const [appliedMatchId, setAppliedMatchId] = useState<number>();
  const applied = appliedMatchId === matchId;
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!image) return;
    const page = image.closest("main");
    function updateHeader() {
      const scrollTop = window.scrollY + (page?.scrollTop ?? 0);
      setHeaderFilled(scrollTop >= HEADER_SCROLL_THRESHOLD);
    }

    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
    page?.addEventListener("scroll", updateHeader, { passive: true });

    return () => {
      window.removeEventListener("scroll", updateHeader);
      page?.removeEventListener("scroll", updateHeader);
    };
  }, [image]);

  const current = result?.key === requestKey ? result : undefined;
  const match = current?.match;
  const failed = Boolean(current?.failed);
  const headerStrong = headerFilled || failed;
  // 방금 신청한 직후에는 다시 조회하기 전이라 수락 대기로 봅니다.
  const applicationStatus =
    match?.myApplicationStatus ?? (applied ? "PENDING" : null);
  const ineligibleMessage =
    match && !sheet ? getIneligibleMessage(match.applicationBlockReason) : null;
  const isHost =
    authState.status === "authenticated" &&
    authState.user.id === match?.host.userId;
  const hostImage = useSignedImage(match?.host.profileImageUrl);

  return (
    <PageLayout
      footer={
        sheet ??
        (match && (
          <div className="flex items-center gap-(--spacing-gap-large) border-0 border-t border-solid border-(--border-neutral-default) p-(--spacing-padding-large)">
            <div className="flex min-w-[113px] shrink-0 flex-col gap-(--spacing-gap-micro) whitespace-nowrap">
              <p className="typography-heading-bold m-0 text-(color:--fg-neutral-default)">
                {formatPrice(
                  isHost ? match.participationFee : match.paymentAmount,
                )}
              </p>
              <p className="typography-caption-r-medium m-0 text-(color:--fg-neutral-tertiary)">
                {isHost
                  ? "참가비"
                  : `매칭 수수료 ${formatPrice(match.paymentAmount - match.participationFee)} 포함`}
              </p>
            </div>
            <ActionButton
              size="M"
              className="flex-1"
              disabled={applicationStatus !== null || !match.canApply}
              onClick={() => setApplyOpen(true)}
            >
              {applicationStatus
                ? applicationStatusLabels[applicationStatus]
                : match.applicationBlockReason
                  ? applicationBlockLabels[match.applicationBlockReason]
                  : "신청하기"}
            </ActionButton>
          </div>
        ))
      }
    >
      <div
        className={`sticky top-0 z-10 -mx-(--unit-16) transition-colors ${headerStrong ? "bg-(--bg-neutral-default)" : ""}`}
      >
        <Header
          variant="subpage"
          title="매치 상세"
          tone={headerStrong ? "strong" : "inverse"}
          onBack={onBack}
        />
      </div>

      {!failed && (
        <div
          ref={setImage}
          className="relative -mx-(--unit-16) -mt-14 h-[230px] overflow-hidden bg-(--bg-neutral-weak)"
        >
          {match && (
            <CourtImage
              path={match.court.thumbnailUrl}
              alt={`${match.court.name} 사진`}
            />
          )}
          {!headerFilled && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[140px] bg-linear-to-b from-[rgb(27_28_38_/_32%)] to-transparent"
            />
          )}
        </div>
      )}

      {!current && (
        <p className="sr-only" aria-live="polite">
          매치 정보를 불러오는 중이에요
        </p>
      )}

      {failed && (
        <MatchLoadError onRetry={() => setRetryCount((count) => count + 1)} />
      )}

      {match && (
        // 신청 불가 토스트(48px)가 고정 노출되는 동안 마지막 규정 줄이 가려지지 않도록 여백을 늘립니다.
        <div className={ineligibleMessage ? "pt-5 pb-20" : "pt-5 pb-8"}>
          <div className="flex items-center gap-(--spacing-gap-micro)">
            <Badge>
              {`${match.recruitmentOpen ? "모집중" : "모집 마감"} ${match.currentParticipantCount}/${match.capacity}`}
            </Badge>
            {match.ranked && <Badge variant="blue">랭킹</Badge>}
          </div>

          <section className="mt-3 flex flex-col gap-(--spacing-gap-small)">
            <h1 className="typography-heading-bold m-0 text-(color:--fg-neutral-default)">
              {formatMatchStart(match.startsAt)}
              <br />
              {match.court.name}
            </h1>
            <p className="typography-label-r-medium m-0 text-(color:--fg-neutral-secondary)">
              {match.court.address}
            </p>
            <div className="typography-label-r-medium flex items-center gap-(--spacing-gap-medium) text-(color:--fg-neutral-secondary)">
              <span>{formatGenderedMatchTypes(match)}</span>
              <Divider orientation="vertical" length={16} />
              <span>{formatNtrpRange(match.minNtrp, match.maxNtrp)}</span>
            </div>
            <p className="typography-label-r-medium m-0 flex items-center gap-(--spacing-gap-small) rounded-(--radius-small) bg-(--bg-neutral-weak) p-(--spacing-padding-small) text-(color:--fg-neutral-secondary)">
              <img src={clockIcon} alt="" width={16} height={16} />
              {formatDeadline(match.recruitmentDeadline)}
            </p>
          </section>

          <section className="mt-8">
            <div className="flex items-center justify-between">
              <h2 className="typography-headline-bold m-0 text-(color:--fg-neutral-default)">
                참가자 정보
              </h2>
              <p className="typography-label-r-medium m-0 flex items-center gap-(--spacing-gap-micro) text-(color:--fg-neutral-subtle)">
                <img src={participantIcon} alt="" width={16} height={16} />
                <span
                  aria-label={`참가 인원 ${match.currentParticipantCount}명, 정원 ${match.capacity}명`}
                >
                  {match.currentParticipantCount}/{match.capacity}
                </span>
              </p>
            </div>
            {/* 임시: API에 참가자 목록이 없어 호스트만 표시합니다. */}
            <div className="-mx-(--unit-16) mt-3 flex gap-(--spacing-gap-small) overflow-x-auto px-(--unit-16)">
              <ProfileCard
                name={match.host.nickname}
                imageSrc={hostImage.url}
                badge="호스트"
                details={[
                  {
                    label: "구력",
                    value: formatExperience(match.host.experienceYears),
                  },
                ]}
              />
            </div>
          </section>

          <section className="mt-8">
            <h2 className="typography-headline-bold m-0 text-(color:--fg-neutral-default)">
              코트 이용 안내
            </h2>
            <CourtMap court={match.court} className="mt-2" />
          </section>
          <section className="mt-8">
            <h2 className="typography-headline-bold m-0 text-(color:--fg-neutral-default)">
              취소, 환불 규정
            </h2>
            <p className="typography-body-regular m-0 mt-3 break-keep text-(color:--fg-neutral-secondary)">
              {REFUND_POLICY.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </p>
          </section>
        </div>
      )}
      {match && applyOpen && (
        <ApplySheet
          match={match}
          onClose={() => setApplyOpen(false)}
          onApplied={() => {
            setAppliedMatchId(match.matchId);
            setToast(APPLIED_TOAST);
          }}
        />
      )}
      <Toast
        message={ineligibleMessage ?? toast}
        icon={ineligibleMessage ? alertIcon : undefined}
        onDismiss={ineligibleMessage ? undefined : () => setToast(null)}
        className="pointer-events-none fixed inset-x-0 bottom-[calc(93px+env(safe-area-inset-bottom,0px))] z-20 mx-auto flex max-w-[480px] justify-center px-(--unit-16)"
      />
    </PageLayout>
  );
}
