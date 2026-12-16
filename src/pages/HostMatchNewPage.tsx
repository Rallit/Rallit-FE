import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { BottomCTA } from "@/components/BottomCTA";
import { Dialog } from "@/components/Dialog";
import { Header } from "@/components/Header";
import { ReservationError } from "@/components/court-reservation/CourtReservationForm";
import { CourtStep } from "@/components/host-match/CourtStep";
import { MatchInfoStep } from "@/components/host-match/MatchInfoStep";
import { PageLayout } from "@/components/layout/PageLayout";
import {
  initialCourtReservation,
  isCourtDraftReady,
} from "@/features/court-reservation/form";
import {
  HOST_MATCH_PREVIEW_PATH,
  initialMatchInfoDraft,
  isHostMatchDirty,
  isMatchInfoDraftReady,
} from "@/features/host-match/form";
import { useAuthContext } from "@/hooks/useAuthContext";
import { useReservationClock } from "@/hooks/useReservationClock";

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
  const [reservation, setReservation] = useState(initialCourtReservation);
  const { draft: court, errors } = reservation;
  const { now, refresh } = useReservationClock(setReservation);
  const hasErrors = errors.date || errors.startHour || errors.endHour;
  const courtReady = !hasErrors && isCourtDraftReady(court, now);
  const [evidence, setEvidence] = useState<{ file: File; url: string } | null>(
    null,
  );
  const evidenceUrl = evidence?.url ?? null;
  const step = steps[stepIndex];
  const isCourtStep = stepIndex === 0;

  useEffect(() => {
    if (evidenceUrl) return () => URL.revokeObjectURL(evidenceUrl);
  }, [evidenceUrl]);

  function handleBack() {
    if (!isCourtStep) {
      setStepIndex(0);
      return;
    }
    if (isHostMatchDirty(court, matchInfo, evidence !== null)) {
      setExitDialogOpen(true);
      return;
    }
    void navigate("/");
  }

  return (
    <PageLayout
      header={
        <Header variant="subpage" title="매치 열기" onBack={handleBack} />
      }
      footer={
        <div className="[@media(width>480px)]:pb-[max(0px,var(--spacing-padding-large)-env(safe-area-inset-bottom,0px))]">
          {isCourtStep ? (
            <BottomCTA
              primaryAction={{
                children: "코트 등록하기",
                disabled: !courtReady,
                onClick: () => {
                  if (isCourtDraftReady(court, refresh()) && !hasErrors) {
                    setStepIndex(1);
                  }
                },
              }}
            />
          ) : (
            <div className="pt-(--spacing-padding-medium)">
              {hasErrors && (
                <div className="px-(--spacing-padding-large) pb-(--spacing-gap-small)">
                  <ReservationError message="예약 일시가 지났어요. 이전 단계에서 다시 선택해주세요." />
                </div>
              )}
              <BottomCTA
                layout="horizontal"
                primaryAction={{
                  children: "매칭 시작",
                  disabled:
                    !courtReady ||
                    !isMatchInfoDraftReady(matchInfo, hostGender),
                  onClick: () => {
                    if (
                      !isCourtDraftReady(court, refresh()) ||
                      hasErrors ||
                      !isMatchInfoDraftReady(matchInfo, hostGender)
                    ) {
                      return;
                    }
                    void navigate(HOST_MATCH_PREVIEW_PATH, { replace: true });
                  },
                }}
                secondaryAction={{
                  variant: "tertiary",
                  children: "이전",
                  onClick: () => setStepIndex(0),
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
          evidenceUrl={evidenceUrl}
          onEvidenceChange={(file) =>
            setEvidence(file ? { file, url: URL.createObjectURL(file) } : null)
          }
        />
      ) : (
        <div className="pb-(--spacing-gap-extra-large)">
          <MatchInfoStep
            value={matchInfo}
            onChange={setMatchInfo}
            hostGender={hostGender}
          />
        </div>
      )}
      <Dialog
        open={exitDialogOpen}
        title="작성하지 않고 나가시겠어요?"
        description="매치가 열리지 않고 사라져요"
        cancelLabel="이어쓰기"
        confirmLabel="나가기"
        confirmVariant="secondary"
        onCancel={() => setExitDialogOpen(false)}
        onConfirm={() => void navigate("/")}
      />
    </PageLayout>
  );
}
