import { useNavigate } from "react-router";
import { ActionButton } from "@/components/ActionButton";
import { Badge } from "@/components/Badge";
import { Header } from "@/components/Header";
import { PageLayout } from "@/components/layout/PageLayout";
import { ScheduleMatchCard } from "@/components/match-schedule/ScheduleMatchCard";
import { formatMatchStart } from "@/features/match-detail/format";
import {
  ENDED_NOTICE,
  ENDED_STATUS_LABELS,
  PENDING_REMAINING_LABEL,
  selectPendingApplications,
  type PendingApplication,
} from "@/features/match-schedule/schedule";
import {
  mockEndedApplications,
  mockPendingApplications,
} from "@/mocks/matchSchedule";

const pendingApplications = selectPendingApplications(mockPendingApplications);
const paymentApplications = pendingApplications.filter(
  ({ applicationStatus }) => applicationStatus === "PAYMENT_PENDING",
);
const acceptanceApplications = pendingApplications.filter(
  ({ applicationStatus }) => applicationStatus === "PENDING",
);

function SectionTitle({ title, count }: { title: string; count: number }) {
  return (
    <h2 className="typography-heading-bold m-0 text-(color:--fg-neutral-strong)">
      {title} {count}
    </h2>
  );
}

function PendingApplicationCard({
  application,
}: {
  application: PendingApplication;
}) {
  return (
    <ScheduleMatchCard
      startsAt={application.startsAt}
      courtName={application.courtName}
      matchTypes={application.matchTypes}
      price={application.participationFee}
      badges={<Badge fitContent>{PENDING_REMAINING_LABEL}</Badge>}
    />
  );
}

export default function PendingApplicationsPage() {
  const navigate = useNavigate();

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
        {paymentApplications.length > 0 && (
          <section className="grid gap-(--spacing-gap-medium)">
            <SectionTitle
              title="결제 대기"
              count={paymentApplications.length}
            />
            <div className="grid gap-(--spacing-gap-small)">
              {paymentApplications.map((application) => (
                <PendingApplicationCard
                  key={application.applicationId}
                  application={application}
                />
              ))}
              {/* 임시: 이동할 화면이 없어 비활성으로 둡니다. */}
              <ActionButton variant="tertiary" size="M" fullWidth disabled>
                전체보기
              </ActionButton>
            </div>
          </section>
        )}
        {acceptanceApplications.length > 0 && (
          <section className="grid gap-(--spacing-gap-medium)">
            <SectionTitle
              title="수락 대기"
              count={acceptanceApplications.length}
            />
            <div className="grid gap-(--spacing-gap-small)">
              {acceptanceApplications.map((application) => (
                <PendingApplicationCard
                  key={application.applicationId}
                  application={application}
                />
              ))}
            </div>
          </section>
        )}
        {mockEndedApplications.length > 0 && (
          <section className="grid gap-(--spacing-gap-medium)">
            <SectionTitle
              title="만료된 신청"
              count={mockEndedApplications.length}
            />
            <div className="grid gap-(--spacing-gap-micro)">
              <ul className="m-0 grid list-none rounded-(--radius-large) bg-(--bg-neutral-default) px-(--spacing-padding-large) py-(--spacing-padding-medium)">
                {mockEndedApplications.map((application) => (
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
        )}
      </div>
    </PageLayout>
  );
}
