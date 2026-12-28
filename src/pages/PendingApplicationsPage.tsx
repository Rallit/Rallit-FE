import { useNavigate } from "react-router";
import { ActionButton } from "@/components/ActionButton";
import { Header } from "@/components/Header";
import { PageLayout } from "@/components/layout/PageLayout";
import { MatchListSkeleton } from "@/components/home/MatchListSkeleton";
import { MatchLoadError } from "@/components/home/MatchLoadError";
import { ScheduleMatchCard } from "@/components/match-schedule/ScheduleMatchCard";
import { formatMatchStart } from "@/features/match-detail/format";
import {
  ENDED_NOTICE,
  ENDED_STATUS_LABELS,
  PENDING_STATUS_LABELS,
  type EndedApplication,
  type PendingApplication,
  type PendingApplicationStatus,
} from "@/features/match-schedule/schedule";
import { usePendingApplications } from "@/hooks/usePendingApplications";
import { useReservableDateRange } from "@/hooks/useReservableDateRange";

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
  const items = applications.filter(
    ({ applicationStatus }) => applicationStatus === status,
  );
  if (items.length === 0) return null;

  return (
    <section className="grid gap-(--spacing-gap-medium)">
      <SectionTitle
        title={PENDING_STATUS_LABELS[status]}
        count={items.length}
      />
      <div className="grid gap-(--spacing-gap-small)">
        {items.map((application) => (
          <ScheduleMatchCard
            key={application.applicationId}
            match={application}
          />
        ))}
        {/* 임시: 동작이 정해지지 않아 비활성으로 둔다. */}
        {status === "PAYMENT_PENDING" && (
          <ActionButton variant="tertiary" size="M" fullWidth disabled>
            전체보기
          </ActionButton>
        )}
      </div>
    </section>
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
            <li
              key={application.applicationId}
              className="flex items-center gap-(--spacing-gap-small) py-(--spacing-padding-small)"
            >
              <span className="typography-body-medium shrink-0">
                {formatMatchStart(application.startsAt)}
              </span>
              <span className="typography-label-r-medium min-w-0 flex-1 truncate text-(color:--fg-neutral-tertiary)">
                {application.courtName}
              </span>
              <span className="typography-label-r-medium shrink-0 text-(color:--fg-brand-strong)">
                {ENDED_STATUS_LABELS[application.applicationStatus]}
              </span>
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
                  className="typography-body-medium m-0 py-6 text-center text-(color:--fg-neutral-tertiary)"
                >
                  참여 대기 중인 신청이 없어요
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
