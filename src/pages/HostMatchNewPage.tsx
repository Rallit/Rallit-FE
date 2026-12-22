import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import spinnerIcon from "../../assets/icons/spinner.svg";
import { ApiError } from "@/apis/client";
import { BottomCTA } from "@/components/BottomCTA";
import { Dialog } from "@/components/Dialog";
import { Header } from "@/components/Header";
import { CourtStep } from "@/components/host-match/CourtStep";
import { MatchInfoStep } from "@/components/host-match/MatchInfoStep";
import { PageLayout } from "@/components/layout/PageLayout";
import {
  initialCourtReservation,
  isCourtDraftReady,
  type ReservationInputMode,
} from "@/features/court-reservation/form";
import {
  HOST_MATCH_COMPLETE_PATH,
  type HostMatchCompleteSummary,
  initialMatchInfoDraft,
  isHostMatchDirty,
  isMatchInfoDraftReady,
} from "@/features/host-match/form";
import { mapReservationScan } from "@/features/host-match/reservationScan";
import {
  formatMatchDate,
  formatMatchTypes,
  formatTimeRange,
} from "@/features/match-detail/format";
import { useAuthContext } from "@/hooks/useAuthContext";
import {
  useHostMatchCreation,
  type CreationState,
} from "@/hooks/useHostMatchCreation";
import { useReservationClock } from "@/hooks/useReservationClock";
import { useReservationScan, type ScanState } from "@/hooks/useReservationScan";

const steps = [
  {
    title: "예약한 코트를 알려주세요",
    description: "경기를 진행할 코트에 대한 정보가 필요해요",
  },
  {
    title: "매치 정보를 알려주세요",
    description: "이 조건을 기반으로 매칭이 공개돼요",
  },
];

const expiredMessage = "예약 일시가 지났어요. 이전 단계에서 다시 선택해주세요.";
const uncertainMessage = "매치 등록 여부를 확인하지 못했어요.";

function getScanMessage(scan: ScanState) {
  if (scan.status !== "failed") return null;
  if ("failureReason" in scan) {
    switch (scan.failureReason) {
      case "NOT_RESERVATION":
        return "예약 내역을 찾지 못했어요. 예약 완료 화면을 캡처해 올려 주세요.";
      case "CANCELED":
        return "취소된 예약이에요. 예약 상태를 확인해 주세요.";
      case "MULTIPLE_RESERVATIONS":
        return "예약이 여러 건 보여요. 매치를 열 예약 한 건만 나오게 캡처해 주세요.";
      default:
        return "사진을 인식하지 못했어요. 아래에서 입력해 주세요.";
    }
  }

  const { error } = scan;
  if (error instanceof ApiError) {
    switch (error.status) {
      case 403:
        return "예약 내역을 분석할 권한이 없어요. 아래에서 직접 입력해 주세요.";
      case 409:
        if (error.code === "IMAGE_UPLOAD_NOT_READY")
          return "사진 업로드가 완료되지 않았어요. 사진을 다시 첨부해 주세요.";
        if (error.code === "IMAGE_UPLOAD_ALREADY_USED")
          return "이미 분석이 끝났어요. 다시 분석하려면 사진을 새로 첨부해 주세요.";
        break;
      case 410:
        return "사진 업로드가 만료됐어요. 사진을 다시 첨부해 주세요.";
      case 429:
        return "예약 내역 분석 요청이 제한됐어요. 아래에서 직접 입력해 주세요";
      case 503:
        if (error.code === "COMMON503")
          return "지금은 서버가 혼잡해요. 아래에서 직접 입력해 주세요.";
    }
  }
  return "예약 내역을 분석할 수 없어요. 아래에서 직접 입력해 주세요";
}

function getSubmissionMessage(state: CreationState, hasErrors: boolean) {
  if (state.status === "uncertain") return uncertainMessage;
  if (hasErrors) return expiredMessage;
  if (state.status !== "failed") return null;
  if (state.reason === "expired") return expiredMessage;
  if (state.reason === "rejected" && state.error instanceof ApiError) {
    switch (state.error.code) {
      case "MATCH_START_TOO_SOON":
        return expiredMessage;
      case "MATCH_RESERVATION_DATE_OUT_OF_RANGE":
      case "MATCH_INVALID_SCHEDULE":
        return "예약 일시를 확인해주세요. 이전 단계에서 다시 선택해주세요.";
      case "COURT_SLOT_OVERLAPPED":
        return "같은 코트 번호에 겹치는 시간대의 예약이 이미 등록되어 있습니다.";
    }
  }
  return "매치 등록에 실패했어요. 다시 시도해주세요.";
}

function formatCompletionSchedule(
  startsAt: string,
  endsAt: string,
  date: string,
  startHour: number,
  endHour: number,
) {
  const offset = /(Z|[+-]\d{2}:\d{2})$/;
  const start = Date.parse(startsAt);
  const end = Date.parse(endsAt);
  if (!offset.test(startsAt) || !offset.test(endsAt) || !(end > start)) {
    const hour = (value: number) => `${String(value).padStart(2, "0")}:00`;
    return {
      date: formatMatchDate(`${date}T00:00:00+09:00`),
      time: `${hour(startHour)} - ${hour(endHour)}`,
    };
  }

  const range = formatTimeRange(startsAt, endsAt);
  // 같은 예약의 다음 날 자정은 종료 24시로 표시한다.
  const midnight =
    end - start <= 24 * 60 * 60 * 1000 &&
    end % 60_000 === 0 &&
    range.endsWith(" - 00:00");
  return {
    date: formatMatchDate(startsAt),
    time: midnight ? range.replace(/00:00$/, "24:00") : range,
  };
}

export default function HostMatchNewPage() {
  const navigate = useNavigate();
  const { authState } = useAuthContext();
  const hostGender =
    authState.status === "authenticated"
      ? authState.user.profile?.gender
      : undefined;
  const [stepIndex, setStepIndex] = useState(0);
  const [matchInfo, setMatchInfo] = useState(initialMatchInfoDraft);
  const [exitDialogOpen, setExitDialogOpen] = useState(false);
  const [inputMode, setInputMode] = useState<ReservationInputMode | null>(null);
  const [reservation, setReservation] = useState(initialCourtReservation);
  const { draft: court, errors } = reservation;
  const { now, refresh } = useReservationClock(setReservation);
  const { state: scan, changeEvidence } = useReservationScan((result) => {
    setReservation(mapReservationScan(result, refresh()));
  });
  const hasErrors = errors.date || errors.startHour || errors.endHour;
  function isCourtReady(at: Date) {
    const canProceed =
      inputMode === "manual" ||
      (inputMode === "scan" &&
        (scan.status === "completed" || scan.status === "failed"));
    return canProceed && !hasErrors && isCourtDraftReady(court, at);
  }
  const courtReady = isCourtReady(now);
  const { state, submit, clearFailure } = useHostMatchCreation();
  const submitting = state.status === "submitting";
  const headerLocked = submitting || state.status === "success";
  const locked = headerLocked || state.status === "uncertain";
  const message = getSubmissionMessage(state, hasErrors);
  const step = steps[stepIndex];
  const isCourtStep = stepIndex === 0;
  const isUncertain = state.status === "uncertain";

  useEffect(() => {
    if (state.status === "failed") refresh();
  }, [state, refresh]);

  async function handleSubmit() {
    const { date, startHour, endHour } = court;
    const { matchFormat } = matchInfo;
    if (
      locked ||
      !isCourtReady(refresh()) ||
      !isMatchInfoDraftReady(matchInfo, hostGender) ||
      !date ||
      startHour === null ||
      endHour === null ||
      !matchFormat
    )
      return;

    const result = await submit({
      court,
      match: matchInfo,
      hostGender,
      errors,
    });
    if (!result) return;

    const { match, court: registered } = result;
    const region = [registered.areaName, registered.address].find(
      (value) => typeof value === "string" && value.trim(),
    );
    const summary: HostMatchCompleteSummary = {
      matchId: match.matchId,
      ...formatCompletionSchedule(
        match.startsAt,
        match.endsAt,
        date,
        startHour,
        endHour,
      ),
      region: region?.trim() || "지역 정보 없음",
      matchType: formatMatchTypes([matchFormat]),
    };
    void navigate(HOST_MATCH_COMPLETE_PATH, { replace: true, state: summary });
  }

  function handleBack() {
    if (headerLocked) return;
    if (state.status === "uncertain") {
      setExitDialogOpen(true);
      return;
    }
    if (!isCourtStep) {
      clearFailure();
      setStepIndex(0);
      return;
    }
    if (scan.file || isHostMatchDirty(court, matchInfo)) {
      setExitDialogOpen(true);
      return;
    }
    void navigate("/");
  }

  return (
    <PageLayout
      header={
        <div inert={headerLocked}>
          <Header variant="subpage" title="매치 열기" onBack={handleBack} />
        </div>
      }
      footer={
        <div className="[@media(width>480px)]:pb-[max(0px,var(--spacing-padding-large)-env(safe-area-inset-bottom,0px))]">
          {isCourtStep ? (
            <BottomCTA
              primaryAction={{
                children: "다음",
                disabled: !courtReady,
                onClick: () => {
                  if (isCourtReady(refresh())) {
                    setStepIndex(1);
                  }
                },
              }}
            />
          ) : (
            <div className="pt-(--spacing-padding-medium)">
              {message && (
                <p
                  role="alert"
                  className="typography-caption-r-regular m-0 px-(--spacing-padding-large) pb-(--spacing-gap-small) text-center break-keep text-(color:--fg-system-error)"
                >
                  {message}
                </p>
              )}
              <BottomCTA
                layout="horizontal"
                primaryAction={{
                  children: submitting ? (
                    <img
                      src={spinnerIcon}
                      alt=""
                      width={32}
                      height={32}
                      className="motion-safe:animate-spin"
                    />
                  ) : (
                    "매칭 시작"
                  ),
                  className: "disabled:aria-busy:bg-(--bg-primary-default)",
                  "aria-label": submitting ? "매칭 시작" : undefined,
                  "aria-busy": submitting,
                  disabled:
                    locked ||
                    !courtReady ||
                    !isMatchInfoDraftReady(matchInfo, hostGender),
                  onClick: handleSubmit,
                }}
                secondaryAction={{
                  variant: "tertiary",
                  children: "이전",
                  disabled: locked,
                  onClick: handleBack,
                }}
              />
            </div>
          )}
        </div>
      }
    >
      <section className="pt-5">
        <h1 className="typography-heading-bold m-0">{step.title}</h1>
        <p className="typography-body-medium m-0 mt-(--spacing-gap-micro) text-(color:--fg-neutral-tertiary)">
          {step.description}
        </p>
      </section>
      {isCourtStep ? (
        <CourtStep
          initialCourtKeyword={
            inputMode === "scan" &&
            scan.status === "completed" &&
            !court.court &&
            typeof scan.result.courtName === "string"
              ? scan.result.courtName.trim()
              : undefined
          }
          evidence={scan.file}
          scanStatus={scan.status}
          scanMessage={getScanMessage(scan)}
          onEvidenceChange={(file) => {
            if (file) setReservation(initialCourtReservation);
            void changeEvidence(file);
          }}
          mode={inputMode}
          onModeChange={setInputMode}
          now={now}
          value={court}
          errors={errors}
          onConfirm={refresh}
          onChange={(change) =>
            setReservation((previous) => ({
              ...previous,
              draft: { ...previous.draft, ...change },
            }))
          }
        />
      ) : (
        <div
          inert={locked}
          aria-busy={submitting}
          className="pb-(--spacing-gap-extra-large)"
        >
          <MatchInfoStep
            value={matchInfo}
            onChange={(next) => {
              if (!locked) setMatchInfo(next);
            }}
            hostGender={hostGender}
          />
        </div>
      )}
      <Dialog
        open={exitDialogOpen}
        title={isUncertain ? uncertainMessage : "매치 개설을 취소하시겠어요?"}
        truncateDescription={!isUncertain}
        description={
          isUncertain
            ? "매치가 이미 등록됐을 수 있어요. 나간 뒤 매치 현황에서 확인해 주세요."
            : "매치가 열리지 않고 사라져요"
        }
        cancelLabel={isUncertain ? "돌아가기" : "이어쓰기"}
        confirmLabel="나가기"
        confirmVariant="secondary"
        onCancel={() => setExitDialogOpen(false)}
        onConfirm={() => void navigate("/")}
      />
    </PageLayout>
  );
}
