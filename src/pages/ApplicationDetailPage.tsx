import { useEffect, useRef, useState } from "react";
import { Navigate, useLocation, useNavigate, useParams } from "react-router";
import { ApiError } from "@/apis/client";
import type { ApplicationDetail } from "@/apis/applications.types";
import { ApplicationMatchInfo } from "@/components/application-detail/ApplicationMatchInfo";
import { ApplicationSteps } from "@/components/application-detail/ApplicationSteps";
import { HostCancellationCard } from "@/components/application-detail/HostCancellationCard";
import { PaymentStatusCard } from "@/components/application-detail/PaymentStatusCard";
import { ActionButton } from "@/components/ActionButton";
import { Badge } from "@/components/Badge";
import { BottomCTA } from "@/components/BottomCTA";
import { Dialog } from "@/components/Dialog";
import { Header } from "@/components/Header";
import { MatchLoadError } from "@/components/home/MatchLoadError";
import { PageLayout } from "@/components/layout/PageLayout";
import { CourtMap } from "@/components/match-detail/CourtMap";
import { TextButton } from "@/components/TextButton";
import { Toast } from "@/components/Toast";
import { REFUND_POLICY } from "@/features/match-detail/copy";
import {
  canCancelApplication,
  formatRemaining,
  getApplicationSteps,
  getApplicationSummary,
  getCancelCopy,
  getCancelErrorMessage,
  getExpireReasonLabel,
  getExpiryNotice,
  getPaymentPath,
  isAwaitingDeposit,
  isCanceledByHost,
  isExpiredBeforeReport,
} from "@/features/match-schedule/applicationDetail";
import {
  clearPaymentNotice,
  formatDueDateTime,
  formatFee,
  peekPaymentNotice,
} from "@/features/match-schedule/payment";
import { SCHEDULE_PENDING_PATH } from "@/features/match-schedule/schedule";
import { useApplicationDetail } from "@/hooks/useApplicationDetail";
import chevronIcon from "../../assets/icons/chevron-down.svg";
import alertIcon from "../../assets/icons/toast-alert-round.svg";

export default function ApplicationDetailPage() {
  const id = Number(useParams().applicationId);

  if (!Number.isSafeInteger(id) || id <= 0) {
    return <Navigate to="/schedule" replace />;
  }
  return <ApplicationDetailLoader key={id} applicationId={id} />;
}

function ApplicationDetailLoader({ applicationId }: { applicationId: number }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { state, canceling, retry, cancel } =
    useApplicationDetail(applicationId);
  const [dialogOpen, setDialogOpen] = useState(false);
  // 결제 화면에서 돌아온 이유가 있으면 토스트나 알림창으로 보여준다.
  const [paymentNotice] = useState(peekPaymentNotice);
  const [errorMessage, setErrorMessage] = useState(
    paymentNotice?.type === "toast" ? paymentNotice.message : null,
  );
  const [alert, setAlert] = useState(
    paymentNotice?.type === "dialog" ? paymentNotice : null,
  );
  useEffect(clearPaymentNotice, []);

  const mountedRef = useRef(false);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  function goBack() {
    const historyIndex = (window.history.state as { idx?: number } | null)?.idx;
    if (historyIndex) void navigate(-1);
    else void navigate("/schedule", { replace: true });
  }

  async function confirmCancel() {
    const result = await cancel();
    // 응답 전에 화면을 벗어났으면 이동시키지 않는다.
    if (!result || !mountedRef.current) return;
    setDialogOpen(false);
    if (!result.ok) {
      setErrorMessage(getCancelErrorMessage(result.error));
      return;
    }
    // 목록에서 들어왔으면 뒤로 가서 같은 목록이 두 번 쌓이지 않게 한다.
    const fromPending =
      (location.state as { from?: string } | null)?.from ===
      SCHEDULE_PENDING_PATH;
    if (fromPending) void navigate(-1);
    else void navigate(SCHEDULE_PENDING_PATH, { replace: true });
  }

  const notFound =
    state.status === "error" &&
    state.error instanceof ApiError &&
    state.error.status === 404;

  const pendingPayment =
    state.status === "success" && state.data.status === "PAYMENT_PENDING"
      ? state.data.payment
      : undefined;
  const seatFull = pendingPayment?.seatAvailable === false;
  // 자리가 차면 결제 정보를 입력한 사람만 입금 안내를 다시 볼 수 있다.
  const canPay =
    state.status === "success" &&
    pendingPayment !== undefined &&
    Date.parse(pendingPayment.paymentDueAt) > state.now &&
    (!seatFull || Boolean(pendingPayment.payerName));

  function openPayment() {
    void navigate(getPaymentPath(applicationId), {
      state: { fromDetail: true },
    });
  }

  const matchingFee =
    state.status === "success"
      ? state.data.match.paymentAmount - state.data.match.participationFee
      : 0;

  let footer = null;
  if (canPay && seatFull) {
    footer = (
      <div className="py-(--spacing-padding-large)">
        <BottomCTA
          primaryAction={{
            children: "입금 안내 보기",
            onClick: openPayment,
          }}
        />
      </div>
    );
  } else if (canPay && !isAwaitingDeposit(state.data)) {
    // 결제 정보를 입력한 뒤에는 본문의 입금 안내 상자에서 입금하러 간다.
    footer = (
      <div className="flex items-center gap-(--spacing-gap-large) border-0 border-t border-solid border-(--border-neutral-default) p-(--spacing-padding-large)">
        <div className="grid min-w-[113px] shrink-0 gap-(--spacing-gap-micro) whitespace-nowrap">
          <p className="typography-heading-bold m-0">
            {formatFee(state.data.match.paymentAmount)}
          </p>
          <p className="typography-caption-r-medium m-0 text-(color:--fg-neutral-tertiary)">
            매칭 수수료 {formatFee(matchingFee)} 포함
          </p>
        </div>
        <ActionButton size="M" className="flex-1" onClick={openPayment}>
          참가하기
        </ActionButton>
      </div>
    );
  }

  const cancelCopy =
    state.status === "success" ? getCancelCopy(state.data) : null;

  return (
    <PageLayout
      header={<Header variant="subpage" title="현황" onBack={goBack} />}
      footer={footer}
    >
      {state.status === "success" ? (
        <ApplicationDetailView
          detail={state.data}
          now={state.now}
          onPay={canPay ? openPayment : undefined}
          onCancel={() => {
            setErrorMessage(null);
            setDialogOpen(true);
          }}
        />
      ) : state.status === "loading" ? (
        <p role="status" className="sr-only">
          신청 정보를 불러오는 중이에요
        </p>
      ) : notFound ? (
        <MatchLoadError
          message="신청 내역을 찾을 수 없어요."
          actionLabel="매치 현황으로"
          onRetry={() => void navigate("/schedule", { replace: true })}
        />
      ) : (
        <MatchLoadError onRetry={retry} />
      )}
      <div className="pointer-events-none fixed inset-x-0 bottom-[calc(var(--unit-16)+env(safe-area-inset-bottom,0px))] z-20 mx-auto box-border flex max-w-[480px] justify-center px-(--unit-16)">
        <Toast
          message={errorMessage}
          icon={alertIcon}
          onDismiss={() => setErrorMessage(null)}
        />
      </div>
      <Dialog
        open={
          dialogOpen &&
          state.status === "success" &&
          canCancelApplication(state.data, state.now)
        }
        title={cancelCopy?.title ?? ""}
        description={cancelCopy?.description}
        truncateDescription={false}
        cancelLabel="돌아가기"
        confirmLabel="취소하기"
        confirmDisabled={canceling}
        onCancel={() => {
          if (!canceling) setDialogOpen(false);
        }}
        onConfirm={() => void confirmCancel()}
      />
      <Dialog
        variant="alert"
        open={alert !== null}
        title={alert?.title ?? ""}
        description={alert?.description}
        truncateDescription={false}
        confirmLabel="확인"
        onConfirm={() => setAlert(null)}
      />
    </PageLayout>
  );
}

type ApplicationDetailViewProps = {
  detail: ApplicationDetail;
  now: number;
  // 입금 기한이 지나면 넘기지 않는다.
  onPay?: () => void;
  onCancel: () => void;
};

function ApplicationDetailView({
  detail,
  now,
  onPay,
  onCancel,
}: ApplicationDetailViewProps) {
  const navigate = useNavigate();
  const { match, host, payment, status, expiration } = detail;
  const summary = getApplicationSummary(detail);
  const steps = getApplicationSteps(detail);
  const awaitingDeposit = isAwaitingDeposit(detail);
  const expiryNotice = getExpiryNotice(detail);
  const expireReason = expiration && getExpireReasonLabel(expiration.reason);
  const expiredBeforeReport = isExpiredBeforeReport(detail);
  const remaining =
    status === "PAYMENT_PENDING" &&
    payment &&
    (!awaitingDeposit || detail.proposedAt)
      ? formatRemaining(payment.paymentDueAt, now)
      : null;
  // 자리를 잡았거나 만료, 호스트 취소로 끝난 신청은 언제든 조회되고
  // 그 밖에는 시작 전의 모집 중인 매치만 조회된다.
  const detailAvailable =
    status === "CONFIRMED" ||
    status === "PAYMENT_REPORTED" ||
    status === "EXPIRED" ||
    isCanceledByHost(detail) ||
    (match.status === "RECRUITING" && Date.parse(match.startsAt) > now);

  return (
    <div className="grid min-w-0 gap-(--spacing-gap-extra-large) pt-3 pb-(--spacing-gap-extra-large)">
      <section className="grid justify-items-start gap-(--spacing-gap-small)">
        <Badge variant={summary.variant} fitContent>
          {summary.badge}
        </Badge>
        <div className="flex w-full items-start justify-between gap-(--spacing-gap-small)">
          <div className="grid min-w-0 gap-(--spacing-gap-micro)">
            <h2 className="typography-heading-bold m-0">{summary.title}</h2>
            {summary.description && (
              <p className="typography-body-medium m-0 break-keep text-(color:--fg-neutral-tertiary)">
                {summary.description}
              </p>
            )}
          </div>
          {remaining && (
            <p className="typography-label-r-medium m-0 shrink-0 text-(color:--fg-accent-default)">
              {remaining}
            </p>
          )}
        </div>
      </section>

      {steps && <ApplicationSteps steps={steps} />}

      {awaitingDeposit && payment && (
        <PaymentStatusCard
          title="입금 안내"
          rows={[
            {
              label: "입금할 금액",
              value: formatFee(payment.amount),
              strong: true,
            },
            {
              label: "입금 기한",
              value: formatDueDateTime(payment.paymentDueAt),
            },
          ]}
          notice="입금 확인 전에는 참가 자리가 확보되지 않아요"
        >
          {onPay && (
            <ActionButton fullWidth onClick={onPay}>
              입금하기
            </ActionButton>
          )}
        </PaymentStatusCard>
      )}

      {status === "PAYMENT_REPORTED" && payment && (
        <PaymentStatusCard
          title="입금 안내"
          rows={[
            {
              label: "입금 요청 금액",
              value: formatFee(payment.amount),
              strong: true,
            },
            {
              label: "입금 상태",
              value: (
                <Badge variant="blue" fitContent>
                  입금 확인 중
                </Badge>
              ),
            },
          ]}
          notice="입금 확인이 완료될 때까지 중복 입금하지 않도록 주의해 주세요"
        />
      )}

      {expiryNotice === "refund" && (
        <PaymentStatusCard
          title="환불 안내"
          rows={[
            {
              label: "환불 예정 금액",
              value: formatFee(match.paymentAmount),
            },
            { label: "환불 사유", value: expireReason },
          ]}
          notice="실제 입금 내역이 확인되면 등록된 환불 계좌로 환불해 드려요"
        />
      )}

      {expiryNotice === "expired" && (
        <div className="grid gap-(--spacing-gap-medium)">
          <PaymentStatusCard
            title="신청 만료 안내"
            rows={[
              { label: "만료 사유", value: expireReason },
              ...(expiredBeforeReport
                ? [{ label: "입금 상태", value: "입금 확인 요청 없음" }]
                : []),
            ]}
            notice={
              expiredBeforeReport
                ? "참가비를 더 이상 입금하지 않아도 돼요"
                : undefined
            }
          />
          {/* 임시: 카카오 채널 주소가 생기면 [이미 입금하셨나요?]로 바꾼다. */}
          {detail.acceptedAt && (
            <p className="typography-caption-r-regular m-0 break-keep text-(color:--fg-neutral-tertiary)">
              송금하셨는데 환불 안내를 받지 못했다면 랠릿 카카오 채널로 문의해
              주세요.
            </p>
          )}
        </div>
      )}

      {isCanceledByHost(detail) && match.cancellation && (
        <HostCancellationCard host={host} cancellation={match.cancellation} />
      )}

      {status === "CONFIRMED" && (
        <section className="grid gap-(--spacing-gap-medium)">
          <h3 className="typography-headline-bold m-0">가는 길</h3>
          <CourtMap court={{ ...match.court, kakaoPlaceId: null }} />
        </section>
      )}

      <div className="grid gap-(--spacing-gap-medium)">
        <ApplicationMatchInfo
          match={match}
          onOpen={
            detailAvailable
              ? () => void navigate(`/matches/${match.matchId}`)
              : undefined
          }
        />
        {canCancelApplication(detail, now) && (
          <TextButton
            label={getCancelCopy(detail).button}
            onClick={onCancel}
            className="justify-self-end text-(color:--fg-accent-assistive)!"
          />
        )}
      </div>

      {status === "CONFIRMED" && (
        <details open className="group">
          <summary className="typography-body-medium flex cursor-pointer list-none items-center justify-between text-(color:--fg-neutral-secondary) [&::-webkit-details-marker]:hidden">
            취소 환불 규정
            {/* 아이콘 파일은 Select와 함께 써서 색은 여기서만 입힌다. */}
            <span
              aria-hidden="true"
              className="block size-6 bg-(--fg-neutral-secondary) group-open:rotate-180"
              style={{ mask: `url("${chevronIcon}") center no-repeat` }}
            />
          </summary>
          <p className="typography-caption-r-regular m-0 mt-3 rounded-(--radius-small) bg-(--bg-neutral-weak) px-(--spacing-padding-medium) py-(--spacing-padding-large) text-(color:--fg-neutral-secondary)">
            {REFUND_POLICY.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </p>
        </details>
      )}
    </div>
  );
}
