import { type Dispatch, type SetStateAction, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Navigate, useNavigate, useParams } from "react-router";
import {
  acceptApplication,
  cancelHostMatch,
  cancelRejection,
  confirmHostMatch,
  extendRecruitment,
  rejectApplication,
} from "@/apis/hostMatches";
import type {
  HostMatchManage,
  HostPendingApplication,
  MatchCancelReason,
} from "@/apis/hostMatches.types";
import { ApiError } from "@/apis/client";
import { Badge } from "@/components/Badge";
import { DropdownMenu } from "@/components/DropdownMenu";
import { GoalProgress } from "@/components/GoalProgress";
import { Header } from "@/components/Header";
import { MatchLoadError } from "@/components/home/MatchLoadError";
import { IconButton } from "@/components/IconButton";
import { PageLayout } from "@/components/layout/PageLayout";
import { CancellationSummary } from "@/components/match-schedule/CancellationSummary";
import { CancelMatchDialog } from "@/components/match-schedule/CancelMatchDialog";
import { ParticipantItem } from "@/components/match-schedule/ParticipantItem";
import { PendingApplicantCard } from "@/components/match-schedule/PendingApplicantCard";
import { SnackBar } from "@/components/match-schedule/SnackBar";
import {
  type FollowUpChoice,
  UnderCapacityCard,
} from "@/components/match-schedule/UnderCapacityCard";
import { Toast } from "@/components/Toast";
import {
  formatMatchDate,
  formatMatchTypes,
  formatTimeRange,
} from "@/features/match-detail/format";
import { getActionErrorMessage } from "@/features/match-schedule/hostMatch";
import { useHorizontalMouseDrag } from "@/hooks/useHorizontalMouseDrag";
import { useHostMatch } from "@/hooks/useHostMatch";
import forwardIcon from "../../assets/icons/forward-large.svg";
import moreIcon from "../../assets/icons/meatball.svg";
import alertIcon from "../../assets/icons/toast-alert-round.svg";

export default function HostMatchManagePage() {
  const id = Number(useParams().matchId);

  if (!Number.isSafeInteger(id) || id <= 0) {
    return <Navigate to="/schedule" replace />;
  }
  return <HostMatchLoader key={id} matchId={id} />;
}

function useGoBack() {
  const navigate = useNavigate();

  return () => {
    const historyIndex = (window.history.state as { idx?: number } | null)?.idx;
    if (historyIndex) void navigate(-1);
    else void navigate("/schedule", { replace: true });
  };
}

function HostMatchLoader({ matchId }: { matchId: number }) {
  const navigate = useNavigate();
  const goBack = useGoBack();
  const { state, processing, retry, run } = useHostMatch(matchId);
  // 거절 뒤 다시 조회가 실패해도 되돌릴 수 있게 화면 바깥에 보관한다.
  const [rejected, setRejected] = useState<RejectedApplication>(null);

  if (state.status === "success") {
    return (
      <HostMatchManageView
        data={state.data}
        recruitmentClosed={state.recruitmentClosed}
        started={state.started}
        processing={processing}
        run={run}
        rejected={rejected}
        setRejected={setRejected}
      />
    );
  }

  const unavailable =
    state.status === "error" &&
    state.error instanceof ApiError &&
    (state.error.status === 403 || state.error.status === 404);

  return (
    <PageLayout
      header={<Header variant="subpage" title="내가 연 매치" onBack={goBack} />}
    >
      {state.status === "loading" ? (
        <p role="status" className="sr-only">
          매치 정보를 불러오는 중이에요
        </p>
      ) : unavailable ? (
        <MatchLoadError
          message="볼 수 없는 매치예요."
          actionLabel="매치 현황으로"
          onRetry={() => void navigate("/schedule", { replace: true })}
        />
      ) : (
        <MatchLoadError onRetry={retry} />
      )}
    </PageLayout>
  );
}

type RejectedApplication = {
  applicationId: number;
  nickname: string;
} | null;

type HostMatchManageViewProps = {
  data: HostMatchManage;
  recruitmentClosed: boolean;
  started: boolean;
  processing: boolean;
  run: ReturnType<typeof useHostMatch>["run"];
  rejected: RejectedApplication;
  setRejected: Dispatch<SetStateAction<RejectedApplication>>;
};

function HostMatchManageView({
  data,
  recruitmentClosed,
  started,
  processing,
  run,
  rejected,
  setRejected,
}: HostMatchManageViewProps) {
  const navigate = useNavigate();
  const goBack = useGoBack();
  const mouseDrag = useHorizontalMouseDrag();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const applicationsRef = useRef<HTMLHeadingElement>(null);
  const [toast, setToast] = useState<{
    message: string;
    failed?: boolean;
  } | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [cancelDialog, setCancelDialog] = useState<{
    initialReason?: MatchCancelReason;
    errorMessage?: string;
  } | null>(null);

  const { match, recruitment, pendingApplications, participants } = data;
  const { cancellation } = match;
  const canceled = match.status === "CANCELED";
  const confirmed =
    match.status === "CONFIRMED" || match.status === "COMPLETED";
  const cancelable =
    match.status === "RECRUITING" || match.status === "CONFIRMED";
  const hasConfirmedGuest = participants.some(
    ({ status }) => status === "CONFIRMED",
  );
  const showFollowUp = recruitment.underCapacityFollowUpRequired;
  // 되돌리기 응답을 못 받았어도 신청이 다시 조회되면 스낵바를 숨긴다.
  const undoable = pendingApplications.some(
    ({ applicationId }) => applicationId === rejected?.applicationId,
  )
    ? null
    : rejected;
  const courtTitle = match.courtNumber
    ? `${match.courtName} ${match.courtNumber}번 코트`
    : match.courtName;

  async function accept({ applicationId, applicant }: HostPendingApplication) {
    const result = await run(() =>
      acceptApplication(match.matchId, applicationId),
    );
    if (!result) return;
    // 숨긴 거절 스낵바가 수락 뒤에 다시 나타나지 않게 지운다.
    setRejected((current) =>
      current?.applicationId === applicationId ? null : current,
    );
    setToast(
      result.ok
        ? { message: `${applicant.nickname}님이 매치를 함께해요` }
        : { message: getActionErrorMessage(result.error), failed: true },
    );
    applicationsRef.current?.focus();
  }

  async function reject({ applicationId, applicant }: HostPendingApplication) {
    const result = await run(() =>
      rejectApplication(match.matchId, applicationId),
    );
    if (!result) return;
    if (result.ok) setRejected({ applicationId, nickname: applicant.nickname });
    else
      setToast({ message: getActionErrorMessage(result.error), failed: true });
    applicationsRef.current?.focus();
  }

  async function undoReject(applicationId: number) {
    const result = await run(() =>
      cancelRejection(match.matchId, applicationId),
    );
    if (!result) return;
    // 404, 409는 다시 눌러도 되돌릴 수 없어 스낵바를 닫는다.
    const closed =
      result.ok ||
      (result.error instanceof ApiError &&
        (result.error.status === 404 || result.error.status === 409));
    if (closed) {
      setRejected((current) =>
        current?.applicationId === applicationId ? null : current,
      );
    }
    setToast(
      result.ok
        ? null
        : { message: getActionErrorMessage(result.error), failed: true },
    );
    applicationsRef.current?.focus();
  }

  async function cancelMatch(reason: MatchCancelReason, detail: string | null) {
    setCancelDialog(
      (dialog) => dialog && { ...dialog, errorMessage: undefined },
    );
    const result = await run(() =>
      cancelHostMatch(match.matchId, { reason, detail }),
    );
    if (!result) return;
    if (!result.ok) {
      const errorMessage = getActionErrorMessage(result.error);
      setCancelDialog((dialog) => dialog && { ...dialog, errorMessage });
      return;
    }
    // 모달이 닫히며 포커스를 되돌린 뒤에 제목으로 옮긴다.
    flushSync(() => {
      setCancelDialog(null);
      setToast(null);
      setRejected(null);
    });
    titleRef.current?.focus();
  }

  async function decideFollowUp(choice: FollowUpChoice) {
    if (choice === "CANCEL") {
      setCancelDialog({ initialReason: "NOT_ENOUGH_PLAYERS" });
      return;
    }
    const request = choice === "CONFIRM" ? confirmHostMatch : extendRecruitment;
    const result = await run(() => request(match.matchId));
    if (!result) return;
    if (!result.ok) {
      setToast({ message: getActionErrorMessage(result.error), failed: true });
    } else if (choice === "CONFIRM") {
      setToast(null);
      setRejected(null);
    }
    titleRef.current?.focus();
  }

  return (
    <PageLayout
      header={
        <div className="relative">
          <Header
            variant="subpage"
            title="내가 연 매치"
            onBack={goBack}
            action={
              cancelable
                ? {
                    icon: moreIcon,
                    label: "매치 관리 메뉴",
                    onClick: () => setMenuOpen(true),
                  }
                : undefined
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
        className={`grid min-w-0 gap-(--spacing-gap-extra-large) pt-3 ${undoable ? "pb-40" : "pb-(--spacing-gap-extra-large)"}`}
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
                <h2
                  ref={titleRef}
                  tabIndex={-1}
                  className="typography-heading-bold m-0 outline-none"
                >
                  {courtTitle}
                </h2>
                <p className="typography-label-l-medium m-0 text-(color:--fg-neutral-secondary)">
                  {formatMatchDate(match.startsAt)}{" "}
                  {formatTimeRange(match.startsAt, match.endsAt)},{" "}
                  {formatMatchTypes(match.matchTypes)}
                </p>
              </div>
              {/* 확정된 매치 상세는 경기 시작 전에만 보여 준다. */}
              {(match.status === "RECRUITING" ||
                canceled ||
                (match.status === "CONFIRMED" && !started)) && (
                <IconButton
                  aria-label="매치 상세 보기"
                  icon={forwardIcon}
                  onClick={() => void navigate(`/matches/${match.matchId}`)}
                  className="-m-2.5"
                />
              )}
            </div>
          </div>
          {!confirmed && !canceled && (
            <GoalProgress
              current={recruitment.currentParticipantCount}
              goal={recruitment.capacity}
              tone={showFollowUp ? "danger" : "default"}
            />
          )}
        </section>

        {showFollowUp && (
          <UnderCapacityCard
            key={String(recruitmentClosed)}
            hasConfirmedGuest={hasConfirmedGuest}
            canExtend={!recruitmentClosed}
            disabled={processing}
            onDecide={(choice) => void decideFollowUp(choice)}
          />
        )}

        {cancellation && <CancellationSummary cancellation={cancellation} />}

        {!confirmed && !canceled && (
          <section className="grid min-w-0 gap-(--spacing-gap-large)">
            <h2
              ref={applicationsRef}
              tabIndex={-1}
              className="typography-headline-bold m-0 outline-none"
            >
              새 신청 {pendingApplications.length}
            </h2>
            {pendingApplications.length > 0 ? (
              <div
                {...mouseDrag}
                className="-mx-(--unit-16) flex snap-x gap-(--spacing-gap-small) overflow-x-auto px-(--unit-16) scrollbar-none select-none"
              >
                {pendingApplications.map((application) => {
                  const { applicationId, applicant } = application;
                  const seat =
                    applicant.gender === "MALE"
                      ? recruitment.male
                      : recruitment.female;
                  return (
                    <div
                      key={applicationId}
                      className="shrink-0 snap-start scroll-ml-(--unit-16)"
                    >
                      <PendingApplicantCard
                        applicant={applicant}
                        disabled={processing}
                        acceptDisabled={
                          recruitmentClosed || seat.remainingCount <= 0
                        }
                        onAccept={() => void accept(application)}
                        onReject={() => void reject(application)}
                      />
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="typography-body-regular m-0 grid h-40 place-items-center text-(color:--fg-neutral-tertiary)">
                새로운 참가 신청이 없어요
              </p>
            )}
          </section>
        )}

        <section className="grid min-w-0 gap-(--spacing-gap-large)">
          <h2 className="typography-headline-bold m-0">
            참가자 {participants.length}
          </h2>
          <ul className="m-0 grid min-w-0 list-none gap-(--spacing-gap-small) p-0">
            {participants.map((participant) => (
              <li key={participant.user.userId} className="min-w-0">
                <ParticipantItem participant={participant} />
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="pointer-events-none fixed inset-x-0 bottom-[calc(var(--unit-16)+env(safe-area-inset-bottom,0px))] z-20 mx-auto box-border flex max-w-[480px] flex-col items-center gap-(--spacing-gap-small) px-(--unit-16)">
        <Toast
          message={toast?.message ?? null}
          icon={toast?.failed ? alertIcon : undefined}
          onDismiss={() => setToast(null)}
        />
        <SnackBar
          message={undoable && `${undoable.nickname}님의 신청을 거절했어요`}
          onUndo={
            undoable && match.status === "RECRUITING" && !recruitmentClosed
              ? () => void undoReject(undoable.applicationId)
              : undefined
          }
          undoDisabled={processing}
          onClose={() => setRejected(null)}
        />
      </div>
      {cancelDialog && cancelable && (
        <CancelMatchDialog
          hasConfirmedGuest={hasConfirmedGuest}
          initialReason={cancelDialog.initialReason}
          submitting={processing}
          errorMessage={cancelDialog.errorMessage ?? null}
          onClose={() => {
            if (!processing) setCancelDialog(null);
          }}
          onSubmit={(reason, detail) => void cancelMatch(reason, detail)}
        />
      )}
    </PageLayout>
  );
}
