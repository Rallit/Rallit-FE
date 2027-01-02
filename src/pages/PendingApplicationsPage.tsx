import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { Header } from "@/components/Header";
import { PageLayout } from "@/components/layout/PageLayout";
import { MatchListSkeleton } from "@/components/home/MatchListSkeleton";
import { MatchLoadError } from "@/components/home/MatchLoadError";
import { ScheduleMatchCard } from "@/components/match-schedule/ScheduleMatchCard";
import { formatMatchStart } from "@/features/match-detail/format";
import { getApplicationDetailPath } from "@/features/match-schedule/applicationDetail";
import {
  ENDED_NOTICE,
  ENDED_STATUS_LABELS,
  PENDING_STATUS_LABELS,
  SCHEDULE_PENDING_PATH,
  type EndedApplication,
  type PendingApplication,
  type PendingApplicationStatus,
} from "@/features/match-schedule/schedule";
import { usePendingApplications } from "@/hooks/usePendingApplications";
import { useReservableDateRange } from "@/hooks/useReservableDateRange";

// 상세에서 취소한 뒤 이 목록으로 돌아올 수 있게 어디서 왔는지 남긴다.
const FROM_PENDING = { from: SCHEDULE_PENDING_PATH };

// 결제 대기는 접었을 때 이만큼만 보여 준다.
const COLLAPSED_PAYMENT_COUNT = 2;

function SectionTitle({ title, count }: { title: string; count: number }) {
  return (
    <h2 className="typography-heading-bold m-0 text-(color:--fg-neutral-strong)">
      {title} {count}
    </h2>
  );
}

function PendingSection({
  status,
  applications,
}: {
  status: PendingApplicationStatus;
  applications: readonly PendingApplication[];
}) {
  const [expanded, setExpanded] = useState(false);
  const items = applications.filter(
    ({ applicationStatus }) => applicationStatus === status,
  );
  if (items.length === 0) return null;

  const collapsible =
    status === "PAYMENT_PENDING" && items.length > COLLAPSED_PAYMENT_COUNT;
  const visibleItems =
    collapsible && !expanded ? items.slice(0, COLLAPSED_PAYMENT_COUNT) : items;

  return (
    <section className="grid gap-(--spacing-gap-medium)">
      <SectionTitle
        title={PENDING_STATUS_LABELS[status]}
        count={items.length}
      />
      <div className="grid gap-(--spacing-gap-small)">
        {visibleItems.map((application) => (
          <Link
            key={application.applicationId}
            to={getApplicationDetailPath(application.applicationId)}
            state={FROM_PENDING}
            className="block rounded-(--radius-large) text-inherit no-underline"
          >
            <ScheduleMatchCard match={application} />
          </Link>
        ))}
        {collapsible && (
          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => setExpanded((previous) => !previous)}
            className="typography-label-r-medium -mt-(--spacing-gap-small) box-border inline-flex h-11 min-w-11 cursor-pointer appearance-none items-center justify-end justify-self-end border-0 bg-transparent px-(--spacing-padding-micro) text-(color:--fg-neutral-secondary)"
          >
            {expanded ? "접기" : "전체보기"}
          </button>
        )}
      </div>
    </section>
  );
}

// 호스트가 취소한 신청만 상세에서 사유를 볼 수 있다.
function EndedRow({ application }: { application: EndedApplication }) {
  const className =
    "flex items-center gap-(--spacing-gap-small) py-(--spacing-padding-small)";
  const content = (
    <>
      <span className="typography-body-medium shrink-0">
        {formatMatchStart(application.startsAt)}
      </span>
      <span className="typography-label-r-medium min-w-0 flex-1 truncate text-(color:--fg-neutral-tertiary)">
        {application.courtName}
      </span>
      <span className="typography-label-r-medium shrink-0 text-(color:--fg-brand-strong)">
        {ENDED_STATUS_LABELS[application.applicationStatus]}
      </span>
    </>
  );

  // 상세 시안이 있는 신청만 연결한다.
  const linked =
    application.applicationStatus === "EXPIRED" ||
    application.cancelReason === "MATCH_CANCELED";

  if (!linked) {
    return <div className={className}>{content}</div>;
  }

  return (
    <Link
      to={getApplicationDetailPath(application.applicationId)}
      state={FROM_PENDING}
      className={`${className} text-inherit no-underline`}
    >
      {content}
    </Link>
  );
}

function EndedSection({
  applications,
}: {
  applications: readonly EndedApplication[];
}) {
  if (applications.length === 0) return null;

  return (
    <section className="grid gap-(--spacing-gap-medium)">
      <SectionTitle title="만료된 신청" count={applications.length} />
      <div className="grid gap-(--spacing-gap-micro)">
        <ul className="m-0 grid list-none gap-(--spacing-gap-micro) rounded-(--radius-large) bg-(--bg-neutral-default) px-(--spacing-padding-large) py-(--spacing-padding-medium)">
          {applications.map((application) => (
            <li key={application.applicationId}>
              <EndedRow application={application} />
            </li>
          ))}
        </ul>
        <p className="typography-caption-r-regular m-0 text-(color:--fg-neutral-tertiary)">
          {ENDED_NOTICE}
        </p>
      </div>
    </section>
  );
}

export default function PendingApplicationsPage() {
  const navigate = useNavigate();
  const { min: today } = useReservableDateRange();
  const { state, retry } = usePendingApplications(today);

  const goBack = () => {
    const historyIndex = (window.history.state as { idx?: number } | null)?.idx;
    if (historyIndex) void navigate(-1);
    else void navigate("/schedule");
  };

  return (
    <PageLayout
      background="weak"
      header={
        <div className="bg-(--bg-neutral-default)">
          <Header variant="subpage" title="참여 대기" onBack={goBack} />
        </div>
      }
    >
      <div className="grid gap-8 pt-5 pb-12">
        {state.status === "loading" && (
          <MatchListSkeleton label="신청 내역을 불러오는 중이에요." />
        )}
        {state.status === "error" && (
          <MatchLoadError
            message="신청 내역을 불러오지 못했어요."
            onRetry={retry}
          />
        )}
        {state.status === "success" && (
          <>
            {state.data.pending.length === 0 &&
              state.data.ended.length === 0 && (
                <p
                  role="status"
                  className="typography-body-regular m-0 flex h-[400px] items-center justify-center text-center whitespace-pre-line text-(color:--fg-neutral-tertiary)"
                >
                  {
                    "참여 대기 중인 신청이 없어요.\n맞는 매치를 찾아 신청해 보세요."
                  }
                </p>
              )}
            <PendingSection
              status="PAYMENT_PENDING"
              applications={state.data.pending}
            />
            <PendingSection
              status="PAYMENT_REPORTED"
              applications={state.data.pending}
            />
            <PendingSection
              status="PENDING"
              applications={state.data.pending}
            />
            <EndedSection applications={state.data.ended} />
          </>
        )}
      </div>
    </PageLayout>
  );
}
