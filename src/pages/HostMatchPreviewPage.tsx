import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router";
import { ApplicantListItem } from "@/components/ApplicantListItem";
import { Badge } from "@/components/Badge";
import { DropdownMenu } from "@/components/DropdownMenu";
import { GoalProgress } from "@/components/GoalProgress";
import { Header } from "@/components/Header";
import { IconButton } from "@/components/IconButton";
import { PageLayout } from "@/components/layout/PageLayout";
import { CancellationSummary } from "@/components/match-schedule/CancellationSummary";
import { CancelMatchDialog } from "@/components/match-schedule/CancelMatchDialog";
import { SnackBar } from "@/components/match-schedule/SnackBar";
import {
  type FollowUpChoice,
  UnderCapacityCard,
} from "@/components/match-schedule/UnderCapacityCard";
import { ProfileCard } from "@/components/ProfileCard";
import { Toast } from "@/components/Toast";
import {
  formatExperience,
  formatMatchDate,
  formatMatchTypes,
  formatTimeRange,
} from "@/features/match-detail/format";
import {
  ACCEPTED_PARTICIPANT_LABEL,
  applyDecisions,
  CONFIRMED_PARTICIPANT_LABEL,
  GENDER_LABELS,
  hasOpenSeat,
  type HostMatchCancellation,
  type HostMatchManage,
  type HostMatchManageState,
  type HostMatchUser,
  type HostPendingApplication,
  type MatchCancelReason,
} from "@/features/match-schedule/hostMatch";
import { useHorizontalMouseDrag } from "@/hooks/useHorizontalMouseDrag";
import { mockHostMatches } from "@/mocks/hostMatch";
import forwardIcon from "../../assets/icons/forward.svg";
import moreIcon from "../../assets/icons/meatball.svg";
import profilePlaceholder from "../../assets/images/host-applicant-placeholder.png";

function formatPlayer({ ntrp, experienceYears }: HostMatchUser) {
  return `NTRP ${ntrp.toFixed(1)}, ${formatExperience(experienceYears)}`;
}

export default function HostMatchPreviewPage() {
  const state = useLocation().state as HostMatchManageState | null;
  const data = state ? mockHostMatches[state.matchId] : undefined;

  if (!data) return <Navigate to="/schedule" replace />;

  return <HostMatchManageView data={data} />;
}

function HostMatchManageView({ data }: { data: HostMatchManage }) {
  const navigate = useNavigate();
  const mouseDrag = useHorizontalMouseDrag();
  const [acceptedIds, setAcceptedIds] = useState<number[]>([]);
  const [rejectedIds, setRejectedIds] = useState<number[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [lastRejected, setLastRejected] =
    useState<HostPendingApplication | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [cancelDialog, setCancelDialog] = useState<{
    initialReason?: MatchCancelReason;
  } | null>(null);
  const [cancellation, setCancellation] =
    useState<HostMatchCancellation | null>(null);
  const [followUp, setFollowUp] = useState<Exclude<
    FollowUpChoice,
    "CANCEL"
  > | null>(null);

  const { match, recruitment } = data;
  const confirmed = match.status === "CONFIRMED" || followUp === "CONFIRM";
  const canceled = cancellation !== null;
  const { pendingApplications, participants } = applyDecisions(
    data,
    acceptedIds,
    rejectedIds,
  );
  const hasConfirmedGuest = participants.some(({ host }) => !host);
  const showFollowUp =
    recruitment.underCapacityFollowUpRequired &&
    followUp === null &&
    !canceled &&
    participants.length < recruitment.capacity;
  const courtTitle = match.courtNumber
    ? `${match.courtName} ${match.courtNumber}번 코트`
    : match.courtName;

  function acceptApplication({
    applicationId,
    applicant,
  }: HostPendingApplication) {
    setAcceptedIds((ids) => [...ids, applicationId]);
    setToastMessage(`${applicant.nickname}님이 매치를 함께해요`);
  }

  function rejectApplication(application: HostPendingApplication) {
    setRejectedIds((ids) => [...ids, application.applicationId]);
    setLastRejected(application);
  }

  function undoReject() {
    if (!lastRejected) return;

    setRejectedIds((ids) =>
      ids.filter((id) => id !== lastRejected.applicationId),
    );
    setLastRejected(null);
  }

  function cancelMatch(reason: MatchCancelReason, detail: string | null) {
    setCancellation({ reason, detail, canceledAt: new Date().toISOString() });
    setCancelDialog(null);
    setToastMessage(null);
    setLastRejected(null);
  }

  function decideFollowUp(choice: FollowUpChoice) {
    if (choice === "CANCEL") {
      setCancelDialog({ initialReason: "NOT_ENOUGH_PLAYERS" });
      return;
    }
    if (choice === "CONFIRM") {
      setToastMessage(null);
      setLastRejected(null);
    }
    setFollowUp(choice);
  }
  return (
    <PageLayout
      header={
        <div className="relative">
          <Header
            variant="subpage"
            title="내가 연 매치"
            onBack={() => void navigate(-1)}
            action={
              canceled
                ? undefined
                : {
                    icon: moreIcon,
                    label: "매치 관리 메뉴",
                    onClick: () => setMenuOpen(true),
                  }
            }
          />
          <DropdownMenu
            open={menuOpen}
            onClose={() => setMenuOpen(false)}
            label="매치 관리 메뉴"
            className="top-14 right-6"
            items={[
              {
                label: "매치 취소하기",
                tone: "danger",
                onSelect: () => setCancelDialog({}),
              },
            ]}
          />
        </div>
      }
    >
      <div
        className={`grid min-w-0 gap-(--spacing-gap-extra-large) pt-3 ${lastRejected ? "pb-40" : "pb-(--spacing-gap-extra-large)"}`}
      >
        <section className="grid gap-(--spacing-gap-large)">
          <div className="grid justify-items-start gap-(--spacing-gap-medium)">
            {canceled ? (
              <Badge variant="alert" fitContent>
                취소된 매치
              </Badge>
            ) : showFollowUp ? (
              <Badge variant="neutral" fitContent>
                인원 미달
              </Badge>
            ) : (
              <Badge variant={confirmed ? "blue-inverse" : "brand"} fitContent>
                {confirmed ? "매치 확정" : "모집중"}
              </Badge>
            )}
            <div className="flex w-full items-start justify-between gap-(--spacing-gap-medium)">
              <div className="grid min-w-0 gap-(--spacing-gap-micro)">
                <h2 className="typography-heading-bold m-0">{courtTitle}</h2>
                <p className="typography-label-l-medium m-0 text-(color:--fg-neutral-secondary)">
                  {formatMatchDate(match.startsAt)}{" "}
                  {formatTimeRange(match.startsAt, match.endsAt)},{" "}
                  {formatMatchTypes(match.matchTypes)}
                </p>
              </div>
              <IconButton
                aria-label="매치 상세 보기"
                icon={forwardIcon}
                onClick={() => void navigate(`/matches/${match.matchId}`)}
                className="-m-2.5"
              />
            </div>
          </div>
          {!confirmed && !canceled && (
            <GoalProgress
              current={participants.length}
              goal={recruitment.capacity}
              tone={showFollowUp ? "danger" : "default"}
            />
          )}
        </section>

        {showFollowUp && (
          <UnderCapacityCard
            hasConfirmedGuest={hasConfirmedGuest}
            onDecide={decideFollowUp}
          />
        )}

        {cancellation && <CancellationSummary cancellation={cancellation} />}

        {!confirmed && !canceled && (
          <section className="grid min-w-0 gap-(--spacing-gap-large)">
            <h2 className="typography-headline-bold m-0">
              새 신청 {pendingApplications.length}
            </h2>
            {pendingApplications.length > 0 ? (
              <div
                {...mouseDrag}
                className="-mx-(--unit-16) flex snap-x gap-(--spacing-gap-small) overflow-x-auto px-(--unit-16) scrollbar-none select-none"
              >
                {pendingApplications.map(({ applicationId, applicant }) => (
                  <div
                    key={applicationId}
                    className="shrink-0 snap-start scroll-ml-(--unit-16)"
                  >
                    <ProfileCard
                      name={applicant.nickname}
                      imageSrc={applicant.profileImageUrl ?? profilePlaceholder}
                      badge={GENDER_LABELS[applicant.gender]}
                      details={[
                        {
                          label: "구력",
                          value: formatExperience(applicant.experienceYears),
                        },
                        { label: "NTRP", value: applicant.ntrp.toFixed(1) },
                      ]}
                      actions={{
                        onReject: () =>
                          rejectApplication({ applicationId, applicant }),
                        onAccept: () =>
                          acceptApplication({ applicationId, applicant }),
                        acceptDisabled: !hasOpenSeat(
                          recruitment,
                          participants,
                          applicant.gender,
                        ),
                      }}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <p className="typography-body-regular m-0 grid h-40 place-items-center text-(color:--fg-neutral-tertiary)">
                새로운 참가 신청이 없어요
              </p>
            )}
          </section>
        )}

        <section className="grid gap-(--spacing-gap-large)">
          <h2 className="typography-headline-bold m-0">
            참가자 {participants.length}
          </h2>
          <ul className="m-0 grid list-none gap-(--spacing-gap-small) p-0">
            {participants.map(({ host, user }) => (
              <li key={user.userId}>
                <ApplicantListItem
                  name={user.nickname}
                  description={formatPlayer(user)}
                  imageSrc={user.profileImageUrl ?? profilePlaceholder}
                  badge={
                    host
                      ? { label: "호스트", variant: "brand" }
                      : {
                          label:
                            confirmed || canceled
                              ? CONFIRMED_PARTICIPANT_LABEL
                              : ACCEPTED_PARTICIPANT_LABEL,
                          variant: "neutral",
                        }
                  }
                />
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="pointer-events-none fixed inset-x-0 bottom-[calc(var(--unit-16)+env(safe-area-inset-bottom,0px))] z-20 mx-auto box-border flex max-w-[480px] flex-col items-center gap-(--spacing-gap-small) px-(--unit-16)">
        <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} />
        <SnackBar
          message={
            lastRejected
              ? `${lastRejected.applicant.nickname}님의 신청을 거절했어요`
              : null
          }
          onUndo={undoReject}
          onClose={() => setLastRejected(null)}
        />
      </div>
      {cancelDialog && (
        <CancelMatchDialog
          hasConfirmedGuest={hasConfirmedGuest}
          initialReason={cancelDialog.initialReason}
          onClose={() => setCancelDialog(null)}
          onSubmit={cancelMatch}
        />
      )}
    </PageLayout>
  );
}
