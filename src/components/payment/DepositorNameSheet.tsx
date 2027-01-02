import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { changeDepositorName } from "@/apis/applications";
import { BottomCTA } from "@/components/BottomCTA";
import { BottomSheet } from "@/components/BottomSheet";
import { TextInputField } from "@/components/TextInputField";
import {
  getPaymentClosedNotice,
  type PaymentNotice,
} from "@/features/match-schedule/payment";

type DepositorNameSheetProps = {
  applicationId: number;
  currentName: string;
  onClose: () => void;
  onChanged: (name: string) => void;
  // 기한이 지났거나 상태가 바뀌어 고칠 수 없을 때
  onClosed: (notice: PaymentNotice) => void;
};

// 임시 화면: 입금자명 수정은 시안이 없다.
export function DepositorNameSheet({
  applicationId,
  currentName,
  onClose,
  onChanged,
  onClosed,
}: DepositorNameSheetProps) {
  const [name, setName] = useState(currentName);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string>();

  const mountedRef = useRef(false);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  async function submit(dismiss: () => void) {
    if (submitting || !name.trim()) return;
    setSubmitting(true);
    setError(undefined);
    try {
      await changeDepositorName(applicationId, name.trim());
      // 응답 전에 화면을 벗어났으면 아무것도 하지 않는다.
      if (!mountedRef.current) return;
      onChanged(name.trim());
      dismiss();
    } catch (cause) {
      if (!mountedRef.current) return;
      const closedNotice = getPaymentClosedNotice(cause);
      if (closedNotice) onClosed(closedNotice);
      else {
        setError("수정하지 못했어요. 다시 시도해주세요");
        setSubmitting(false);
      }
    }
  }

  return (
    <BottomSheet
      id="depositor-name-sheet"
      title="입금자명 수정"
      open
      dismissible={!submitting}
      onDismiss={onClose}
    >
      {(dismiss) => (
        <form
          onSubmit={(event: FormEvent) => {
            event.preventDefault();
            void submit(dismiss);
          }}
        >
          <div className="p-(--spacing-padding-large)">
            <TextInputField
              aria-label="입금자명"
              maxLength={20}
              value={name}
              error={error}
              onChange={(event) => setName(event.currentTarget.value)}
            />
          </div>
          <div className="py-(--spacing-padding-large)">
            <BottomCTA
              primaryAction={{
                type: "submit",
                children: "수정하기",
                disabled: !name.trim() || submitting,
              }}
            />
          </div>
        </form>
      )}
    </BottomSheet>
  );
}
