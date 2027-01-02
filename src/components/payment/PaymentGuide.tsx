import { useEffect, useRef, useState } from "react";
import { reportPayment } from "@/apis/applications";
import type { ApplicationPayment } from "@/apis/applications.types";
import { ApiError } from "@/apis/client";
import { Badge } from "@/components/Badge";
import { BottomCTA } from "@/components/BottomCTA";
import { Header } from "@/components/Header";
import { PageLayout } from "@/components/layout/PageLayout";
import { DepositorNameSheet } from "@/components/payment/DepositorNameSheet";
import { PaymentInfoBox } from "@/components/payment/PaymentInfoBox";
import { Toast } from "@/components/Toast";
import {
  formatDueDateTime,
  formatFee,
  getPaymentClosedNotice,
  SEAT_TAKEN_NOTICE,
  type PaymentNotice,
} from "@/features/match-schedule/payment";
import copyIcon from "../../../assets/icons/copy.svg";
import editIcon from "../../../assets/icons/edit.svg";
import receiptIcon from "../../../assets/icons/receipt.svg";
import alertIcon from "../../../assets/icons/toast-alert-round.svg";
import checkIcon from "../../../assets/icons/toast-check-round.svg";

type PaymentGuideProps = {
  applicationId: number;
  payment: ApplicationPayment;
  onClose: () => void;
  onReported: () => void;
  onRefresh: () => void;
  onClosed: (notice: PaymentNotice) => void;
  onInfoRequired: () => void;
};

const labelClass =
  "typography-label-r-medium m-0 text-(color:--fg-neutral-tertiary)";
const dividerClass = "m-0 h-px w-full border-0 bg-(--border-neutral-default)";

export function PaymentGuide({
  applicationId,
  payment,
  onClose,
  onReported,
  onRefresh,
  onClosed,
  onInfoRequired,
}: PaymentGuideProps) {
  const [editing, setEditing] = useState(false);
  // 저장한 뒤 다시 조회에 실패해도 바뀐 입금자명을 보여준다.
  const [savedName, setSavedName] = useState<string>();
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<{ message: string; icon: string }>();

  const mountedRef = useRef(false);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const { amount, accountHolder, bankName, accountNumber } = payment;
  const depositorName = savedName ?? payment.depositorName;
  // 서버에 입금 계좌가 설정되지 않으면 계좌 없이 응답한다.
  const hasAccount = Boolean(accountHolder && bankName && accountNumber);
  // 백엔드 배포 전에는 값이 없으므로 false일 때만 자리가 찬 것으로 본다.
  const seatFull = payment.seatAvailable === false;
  // 계좌를 복사한 직후 자리가 찬 것으로 확인되면 복사 안내 대신 알린다.
  const copiedButFull = seatFull && toast?.icon === checkIcon;

  async function copyAccount() {
    // 송금 직전이라 자리가 남았는지 다시 확인한다.
    onRefresh();
    try {
      await navigator.clipboard.writeText(accountNumber ?? "");
      setToast({ message: "계좌번호를 복사했어요", icon: checkIcon });
    } catch {
      setToast({ message: "복사하지 못했어요", icon: alertIcon });
    }
  }

  async function report() {
    if (submitting) return;
    setSubmitting(true);
    setToast(undefined);
    try {
      const { status } = await reportPayment(applicationId);
      // 응답 전에 화면을 벗어났으면 이동시키지 않는다.
      if (!mountedRef.current) return;
      if (status === "EXPIRED") onClosed(SEAT_TAKEN_NOTICE);
      else onReported();
    } catch (error) {
      if (!mountedRef.current) return;
      const closedNotice = getPaymentClosedNotice(error);
      if (closedNotice) {
        onClosed(closedNotice);
        return;
      }
      if (error instanceof ApiError && error.code === "PAYMENT_INFO_REQUIRED") {
        setSubmitting(false);
        // 다시 조회하지 못해 이 화면에 남아도 이유가 보이게 한다.
        setToast({ message: "결제 정보를 먼저 입력해주세요", icon: alertIcon });
        onInfoRequired();
        return;
      }
      setToast({
        message: "처리하지 못했어요. 다시 시도해주세요",
        icon: alertIcon,
      });
      setSubmitting(false);
    }
  }

  return (
    <PageLayout
      header={
        <Header
          variant="subpage"
          title="입금 안내"
          closeButton
          onBack={onClose}
        />
      }
      footer={
        <div className="border-0 border-t border-solid border-(--border-neutral-default) py-(--spacing-padding-large)">
          <BottomCTA
            primaryAction={{
              // 자리가 차도 이미 송금한 사람은 눌러야 환불 대상으로 남는다.
              children: seatFull ? "이미 송금했어요" : "입금했어요",
              disabled: (!seatFull && !hasAccount) || submitting,
              "aria-busy": submitting,
              onClick: () => void report(),
            }}
          />
        </div>
      }
    >
      <div className="grid gap-(--spacing-gap-extra-large) pt-(--unit-32) pb-(--spacing-padding-large-plus)">
        <div className="grid justify-items-center gap-(--spacing-gap-medium) text-center">
          <span className="grid size-10 place-items-center rounded-(--radius-medium) bg-(--bg-neutral-weak)">
            <img src={receiptIcon} alt="" className="block" />
          </span>
          <div className="grid gap-(--spacing-gap-micro)">
            {/* 임시 문구: 자리가 찬 화면은 시안이 없다. */}
            <h2 className="typography-heading-bold m-0">
              {seatFull ? "자리가 모두 찼어요" : "참가비를 입금해주세요"}
            </h2>
            <p className={labelClass}>
              {seatFull
                ? "지금은 참가비를 송금하지 마세요."
                : "입금 확인 후 매치가 확정돼요."}
            </p>
          </div>
        </div>

        <div className="grid gap-(--spacing-gap-medium)">
          <div className="grid gap-(--unit-16) rounded-(--radius-medium) bg-(--bg-neutral-weak) p-(--spacing-padding-large)">
            <div className="grid gap-(--spacing-gap-micro)">
              <div className="flex items-center justify-between">
                <p className={labelClass}>
                  {seatFull ? "참가비" : "입금할 금액"}
                </p>
                <Badge variant={seatFull ? "neutral" : "blue"} fitContent>
                  {seatFull ? "자리 마감" : "입금 대기 중"}
                </Badge>
              </div>
              <p className="typography-headline-bold m-0">
                {formatFee(amount)}
              </p>
            </div>
            <hr className={dividerClass} />
            {seatFull ? null : hasAccount ? (
              <>
                <dl className="m-0 grid gap-(--spacing-gap-small)">
                  <div className="grid gap-(--spacing-gap-micro)">
                    <dt className={labelClass}>예금주</dt>
                    <dd className="typography-headline-bold m-0 wrap-anywhere">
                      {accountHolder}
                    </dd>
                  </div>
                  <div className="grid gap-(--spacing-gap-micro)">
                    <dt className={labelClass}>입금 계좌</dt>
                    <dd className="m-0 flex flex-wrap items-center justify-between gap-x-(--spacing-gap-small)">
                      <span className="typography-headline-bold">
                        {bankName}
                      </span>
                      <span className="typography-body-bold wrap-anywhere">
                        {accountNumber}
                      </span>
                    </dd>
                  </div>
                </dl>
                <button
                  type="button"
                  onClick={() => void copyAccount()}
                  className="typography-label-r-medium flex w-full cursor-pointer items-center justify-center gap-(--spacing-gap-small) rounded-(--radius-small) border border-solid border-(--border-neutral-default) bg-transparent py-(--spacing-padding-small) text-(color:--fg-neutral-default)"
                >
                  <img src={copyIcon} alt="" className="block" />
                  계좌번호 복사
                </button>
              </>
            ) : (
              // 임시 문구: 계좌가 없을 때의 시안이 없다.
              <p role="alert" className={`${labelClass} break-keep`}>
                입금 계좌를 불러올 수 없어요. 잠시 후 다시 확인해주세요.
              </p>
            )}
            {!seatFull && <hr className={dividerClass} />}
            <dl className="typography-label-r-medium m-0 grid gap-(--spacing-gap-small)">
              <div className="flex items-center justify-between gap-(--spacing-gap-small)">
                <dt className="text-(color:--fg-neutral-tertiary)">입금자명</dt>
                <dd className="m-0 flex min-w-0 items-center gap-(--spacing-gap-micro)">
                  <span className="wrap-anywhere">{depositorName}</span>
                  <button
                    type="button"
                    aria-label="입금자명 수정"
                    onClick={() => setEditing(true)}
                    className="grid size-5 cursor-pointer place-items-center border-0 bg-transparent p-0"
                  >
                    <img src={editIcon} alt="" className="block" />
                  </button>
                </dd>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-x-(--spacing-gap-small)">
                <dt className="text-(color:--fg-neutral-tertiary)">
                  입금 기한
                </dt>
                <dd className="m-0">
                  {formatDueDateTime(payment.paymentDueAt)}
                </dd>
              </div>
            </dl>
          </div>

          {seatFull ? (
            // 임시 문구
            <PaymentInfoBox
              title="이미 송금하셨나요?"
              description="아래 버튼을 눌러주세요. 입금 내역을 확인한 뒤 참가비 전액을 환불해 드려요."
            />
          ) : (
            <PaymentInfoBox
              title="입금 전 확인해 주세요"
              description="등록한 입금자명과 실제 송금 시 표시되는 이름이 같아야 입금 확인이 가능해요."
            />
          )}
        </div>
      </div>

      {editing && (
        <DepositorNameSheet
          applicationId={applicationId}
          currentName={depositorName ?? ""}
          onClose={() => setEditing(false)}
          onChanged={(name) => {
            setSavedName(name);
            onRefresh();
          }}
          onClosed={onClosed}
        />
      )}
      <div className="pointer-events-none fixed inset-x-0 bottom-[calc(96px+env(safe-area-inset-bottom,0px))] z-20 mx-auto box-border flex max-w-[480px] justify-center px-(--unit-16)">
        <Toast
          message={
            copiedButFull
              ? "자리가 찼어요. 송금하지 마세요"
              : (toast?.message ?? null)
          }
          icon={copiedButFull ? alertIcon : (toast?.icon ?? alertIcon)}
          onDismiss={() => setToast(undefined)}
        />
      </div>
    </PageLayout>
  );
}
