import { useEffect, useId, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Navigate, useLocation, useNavigate, useParams } from "react-router";
import { submitPaymentInfo } from "@/apis/applications";
import type { ApplicationDetail } from "@/apis/applications.types";
import { ApiError } from "@/apis/client";
import { BottomCTA } from "@/components/BottomCTA";
import { Checkbox } from "@/components/Checkbox";
import { FAB } from "@/components/FAB";
import { Header } from "@/components/Header";
import { MatchLoadError } from "@/components/home/MatchLoadError";
import { PageLayout } from "@/components/layout/PageLayout";
import { PaymentGuide } from "@/components/payment/PaymentGuide";
import { PaymentInfoBox } from "@/components/payment/PaymentInfoBox";
import { SummaryBox } from "@/components/SummaryBox";
import { TextInputField } from "@/components/TextInputField";
import { Toast } from "@/components/Toast";
import { REFUND_POLICY } from "@/features/match-detail/copy";
import {
  formatMatchDate,
  formatMatchTypes,
  formatTimeRange,
} from "@/features/match-detail/format";
import { getApplicationDetailPath } from "@/features/match-schedule/applicationDetail";
import {
  formatFee,
  formatPhone,
  getPaymentClosedNotice,
  isValidPhone,
  setPaymentNotice,
  toPhoneDigits,
  type PaymentNotice,
} from "@/features/match-schedule/payment";
import { useApplicationDetail } from "@/hooks/useApplicationDetail";
import { useIsPageScrolled } from "@/hooks/useIsPageScrolled";
import { getPageScroller } from "@/platform/pageScroll.web";
import checkIcon from "../../assets/icons/check-16.svg";
import radioIcon from "../../assets/icons/radio-selected.svg";
import alertIcon from "../../assets/icons/toast-alert-round.svg";
import upIcon from "../../assets/icons/up.svg";

const AGREEMENTS = ["(필수) 개인정보 수집·이용 동의"];

const FORM_ID = "payment-form";

export default function PaymentPage() {
  const id = Number(useParams().applicationId);

  if (!Number.isSafeInteger(id) || id <= 0) {
    return <Navigate to="/schedule" replace />;
  }
  return <PaymentLoader key={id} applicationId={id} />;
}

function PaymentLoader({ applicationId }: { applicationId: number }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { state, retry, refresh } = useApplicationDetail(applicationId);
  const fromDetail = Boolean(
    (location.state as { fromDetail?: boolean } | null)?.fromDetail,
  );

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [paymentAgreed, setPaymentAgreed] = useState(false);
  const [refundAgreed, setRefundAgreed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const scrolled = useIsPageScrolled();

  const mountedRef = useRef(false);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // 신청 상세에서 들어왔으면 뒤로 가서 같은 화면이 두 번 쌓이지 않게 한다.
  function backToDetail() {
    if (fromDetail) void navigate(-1);
    else {
      void navigate(getApplicationDetailPath(applicationId), { replace: true });
    }
  }

  // 뒤로 가기와 닫기는 들어온 화면으로 돌아간다.
  function goBack() {
    const historyIndex = (window.history.state as { idx?: number } | null)?.idx;
    if (historyIndex) void navigate(-1);
    else backToDetail();
  }

  function leaveWithNotice(notice: PaymentNotice) {
    setPaymentNotice(notice);
    backToDetail();
  }

  const detail = state.status === "success" ? state.data : null;
  const closed =
    detail !== null && (detail.status !== "PAYMENT_PENDING" || !detail.payment);

  useEffect(() => {
    if (!closed) return;
    setPaymentNotice({ type: "toast", message: "신청 상태가 바뀌었어요" });
    backToDetail();
    // 상태가 바뀐 순간에만 이동한다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [closed]);

  const filled =
    name.trim() !== "" && isValidPhone(phone) && paymentAgreed && refundAgreed;

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!filled || submitting) return;
    setSubmitting(true);
    setErrorMessage(null);
    try {
      await submitPaymentInfo(applicationId, {
        name: name.trim(),
        phone,
        privacyAgreed: paymentAgreed,
        refundPolicyAgreed: refundAgreed,
      });
      // 입금자명이 채워진 상세를 다시 받으면 입금 안내로 바뀐다.
      if (!mountedRef.current) return;
      refresh();
      setSubmitting(false);
    } catch (error) {
      if (!mountedRef.current) return;
      const closedNotice = getPaymentClosedNotice(error);
      if (closedNotice) {
        // 계좌를 보기 전이라 문의 안내 없이 토스트로 알린다.
        leaveWithNotice(
          closedNotice.type === "dialog"
            ? { type: "toast", message: closedNotice.title }
            : closedNotice,
        );
        return;
      }
      setErrorMessage("처리하지 못했어요. 다시 시도해주세요");
      setSubmitting(false);
    }
  }

  const notFound =
    state.status === "error" &&
    state.error instanceof ApiError &&
    state.error.status === 404;
  const payable = detail && !closed ? detail : null;
  const seatFull = payable?.payment?.seatAvailable === false;
  // 서버가 주는 입금 금액과 참가비의 차이가 수수료다.
  const matchingFee = payable?.payment
    ? payable.payment.amount - payable.match.participationFee
    : 0;

  // 결제 정보를 이미 입력했으면 입금 안내를 보여준다.
  if (payable?.payment?.payerName) {
    return (
      <PaymentGuide
        applicationId={applicationId}
        payment={payable.payment}
        onClose={goBack}
        onReported={backToDetail}
        onRefresh={refresh}
        onClosed={leaveWithNotice}
        onInfoRequired={() => {
          setErrorMessage("결제 정보를 먼저 입력해주세요");
          refresh();
        }}
      />
    );
  }

  return (
    <PageLayout
      header={<Header variant="subpage" title="결제" onBack={goBack} />}
      footer={
        payable?.payment && (
          <div className="border-0 border-t border-solid border-(--border-neutral-default) py-(--spacing-padding-large)">
            <BottomCTA
              primaryAction={{
                type: "submit",
                form: FORM_ID,
                children: seatFull
                  ? "자리가 모두 찼어요"
                  : `${formatFee(payable.payment.amount)} 입금하기`,
                disabled: seatFull || !filled || submitting,
                "aria-busy": submitting,
              }}
            />
          </div>
        )
      }
    >
      {payable ? (
        <form id={FORM_ID} onSubmit={(event) => void submit(event)}>
          {seatFull && (
            // 임시 문구
            <div className="pt-(--spacing-padding-large-plus)">
              <PaymentInfoBox
                title="자리가 모두 찼어요"
                description="지금은 참가비를 송금하지 마세요. 자리가 다시 나면 이어서 진행할 수 있어요."
              />
            </div>
          )}

          <Section title="매치 정보" tight>
            <MatchSummary match={payable.match} />
          </Section>

          <Section title="내 정보" divided>
            <div className="grid gap-(--spacing-gap-medium)">
              <Field label="이름">
                {(id) => (
                  <TextInputField
                    id={id}
                    autoComplete="name"
                    maxLength={20}
                    placeholder="ex.홍길동"
                    value={name}
                    onChange={(event) => setName(event.currentTarget.value)}
                  />
                )}
              </Field>
              <Field label="휴대폰 번호">
                {(id) => (
                  <TextInputField
                    id={id}
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    placeholder="ex.010"
                    caption="매치 관련 연락 및 취소 안내에 사용됩니다"
                    value={formatPhone(phone)}
                    onChange={(event) =>
                      setPhone(toPhoneDigits(event.currentTarget.value))
                    }
                  />
                )}
              </Field>
            </div>
          </Section>

          <Section title="결제 수단" divided>
            <div className="grid gap-(--spacing-gap-small)">
              <p className="typography-body-regular m-0 flex items-center gap-(--spacing-gap-medium)">
                <img src={radioIcon} alt="" className="block" />
                계좌이체
              </p>
              <p className="typography-caption-r-regular m-0 px-(--spacing-padding-micro) text-(color:--fg-neutral-tertiary)">
                결제 동의 후 계좌를 안내해드려요.
              </p>
            </div>
          </Section>

          <Section divided>
            <dl className="m-0 grid gap-(--spacing-gap-medium)">
              <div className="typography-body-bold flex justify-between">
                <dt>최종 입금 금액</dt>
                <dd className="m-0 text-(color:--fg-accent-default)">
                  {formatFee(payable.payment?.amount ?? 0)}
                </dd>
              </div>
              <div className="typography-label-r-regular grid gap-(--spacing-gap-micro) text-(color:--fg-neutral-tertiary)">
                <div className="flex justify-between">
                  <dt>매치 참가비</dt>
                  <dd className="m-0">
                    {formatFee(payable.match.participationFee)}
                  </dd>
                </div>
                {matchingFee > 0 && (
                  <div className="flex justify-between">
                    <dt>매칭 수수료</dt>
                    <dd className="m-0">{formatFee(matchingFee)}</dd>
                  </div>
                )}
              </div>
            </dl>
          </Section>

          <Section divided>
            <div className="grid gap-(--spacing-gap-medium)">
              <div className="grid gap-(--spacing-gap-small)">
                <AgreementCheckbox
                  label="결제내용 확인 및 결제 동의"
                  checked={paymentAgreed}
                  onChange={setPaymentAgreed}
                />
                {/* 약관 전문을 받으면 항목마다 링크를 연결한다. */}
                <ul className="typography-caption-r-regular m-0 list-none py-(--spacing-padding-micro) pl-0 text-(color:--fg-neutral-subtle)">
                  {AGREEMENTS.map((label) => (
                    <li
                      key={label}
                      className="flex min-h-6 items-center gap-(--spacing-gap-small)"
                    >
                      <img src={checkIcon} alt="" className="block" />
                      {label}
                    </li>
                  ))}
                </ul>
              </div>
              <hr className="m-0 h-px border-0 bg-(--border-neutral-default)" />
              <div className="grid gap-(--spacing-gap-small)">
                <AgreementCheckbox
                  label="취소/환불 정책에 대한 동의"
                  checked={refundAgreed}
                  onChange={setRefundAgreed}
                />
                <p className="typography-caption-r-regular m-0 rounded-(--radius-small) bg-(--bg-neutral-weak) px-(--spacing-padding-medium) py-(--spacing-padding-large) text-(color:--fg-neutral-secondary)">
                  {REFUND_POLICY.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </p>
              </div>
            </div>
          </Section>
        </form>
      ) : state.status === "error" ? (
        notFound ? (
          <MatchLoadError
            message="신청 내역을 찾을 수 없어요."
            actionLabel="매치 현황으로"
            onRetry={() => void navigate("/schedule", { replace: true })}
          />
        ) : (
          <MatchLoadError onRetry={retry} />
        )
      ) : (
        <p role="status" className="sr-only">
          결제 정보를 불러오는 중이에요
        </p>
      )}
      {payable && scrolled && (
        <div className="pointer-events-none fixed inset-x-0 bottom-[calc(96px+env(safe-area-inset-bottom,0px))] z-10 mx-auto box-border flex max-w-[480px] justify-end px-(--unit-16)">
          <FAB
            label="맨 위로"
            icon={upIcon}
            collapsed
            className="pointer-events-auto"
            onClick={() =>
              getPageScroller()?.scrollTo({ top: 0, behavior: "smooth" })
            }
          />
        </div>
      )}
      <div className="pointer-events-none fixed inset-x-0 bottom-[calc(96px+env(safe-area-inset-bottom,0px))] z-20 mx-auto box-border flex max-w-[480px] justify-center px-(--unit-16)">
        <Toast
          message={errorMessage}
          icon={alertIcon}
          onDismiss={() => setErrorMessage(null)}
        />
      </div>
    </PageLayout>
  );
}

function MatchSummary({ match }: { match: ApplicationDetail["match"] }) {
  return (
    <SummaryBox
      date={formatMatchDate(match.startsAt)}
      time={formatTimeRange(match.startsAt, match.endsAt)}
      region={match.court.name}
      regionLabel="장소"
      matchType={formatMatchTypes(match.matchTypes)}
    />
  );
}

type SectionProps = {
  title?: string;
  divided?: boolean;
  tight?: boolean;
  children: React.ReactNode;
};

function Section({ title, divided, tight, children }: SectionProps) {
  return (
    <section
      className={`grid py-(--spacing-padding-large-plus) ${tight ? "gap-(--spacing-gap-small)" : "gap-(--spacing-gap-large)"} ${divided ? "-mx-(--unit-16) border-0 border-t-8 border-solid border-(--border-neutral-weak) px-(--unit-16)" : ""}`}
    >
      {title && <h2 className="typography-body-bold m-0">{title}</h2>}
      {children}
    </section>
  );
}

type FieldProps = {
  label: string;
  children: (id: string) => React.ReactNode;
};

function Field({ label, children }: FieldProps) {
  const id = useId();
  return (
    <div className="grid gap-(--spacing-gap-micro)">
      <label
        htmlFor={id}
        className="typography-label-r-medium text-(color:--fg-neutral-secondary)"
      >
        {label}
      </label>
      {children(id)}
    </div>
  );
}

type AgreementCheckboxProps = {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
};

function AgreementCheckbox({
  label,
  checked,
  onChange,
}: AgreementCheckboxProps) {
  return (
    <label className="flex w-fit cursor-pointer items-center gap-(--spacing-gap-micro)">
      <Checkbox
        checked={checked}
        onChange={(event) => onChange(event.currentTarget.checked)}
      />
      <span className="typography-label-r-bold text-(color:--fg-neutral-secondary)">
        {label}
      </span>
    </label>
  );
}
