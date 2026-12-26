import { useId, useLayoutEffect, useRef, useState } from "react";
import type { MatchCancelReason } from "@/apis/hostMatches.types";
import { ActionButton } from "@/components/ActionButton";
import { Select } from "@/components/Select";
import {
  CANCEL_DETAIL_MAX_LENGTH,
  CANCEL_REASON_LABELS,
} from "@/features/match-schedule/hostMatch";

const REASONS = Object.keys(CANCEL_REASON_LABELS) as MatchCancelReason[];

type CancelMatchDialogProps = {
  hasConfirmedGuest: boolean;
  initialReason?: MatchCancelReason;
  submitting: boolean;
  errorMessage: string | null;
  onClose: () => void;
  onSubmit: (reason: MatchCancelReason, detail: string | null) => void;
};

export function CancelMatchDialog({
  hasConfirmedGuest,
  initialReason,
  submitting,
  errorMessage,
  onClose,
  onSubmit,
}: CancelMatchDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const selectRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const menuId = useId();
  const [reason, setReason] = useState(initialReason ?? null);
  const [detail, setDetail] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const other = reason === "OTHER";
  const canSubmit =
    !submitting && reason !== null && (!other || detail.trim() !== "");
  const reasonLabel = reason ? CANCEL_REASON_LABELS[reason] : undefined;

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    // 첫 선택칸에 포커스 테두리가 생기지 않도록 모달 자체에 포커스를 둡니다.
    dialog?.focus();
    return () => dialog?.close();
  }, []);

  function closeMenu() {
    setMenuOpen(false);
    selectRef.current?.focus();
  }

  return (
    <dialog
      ref={dialogRef}
      tabIndex={-1}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        if (menuOpen) closeMenu();
        else onClose();
      }}
      className="fixed inset-0 m-0 box-border h-dvh max-h-none w-full max-w-none place-items-center overflow-y-auto border-0 bg-transparent p-0 outline-none open:grid backdrop:bg-transparent"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-(--bg-layer-overlay)"
      />
      <div className="relative box-border w-[min(343px,100vw-32px)] rounded-(--radius-large) bg-(--bg-neutral-default) text-(color:--fg-neutral-default)">
        <h2
          id={titleId}
          className="typography-heading-bold m-0 flex h-16 items-center px-(--spacing-padding-large)"
        >
          매치 취소
        </h2>

        <div className="grid gap-(--spacing-gap-large) px-(--spacing-padding-large)">
          <div className="grid min-w-0 gap-(--spacing-gap-medium)">
            <p className="typography-label-r-medium m-0">취소 사유</p>
            <div
              className="relative"
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) {
                  setMenuOpen(false);
                }
              }}
            >
              <Select
                ref={selectRef}
                value={reasonLabel}
                aria-label={`취소 사유 ${reasonLabel ?? "선택해주세요"}`}
                aria-expanded={menuOpen}
                aria-controls={menuId}
                onClick={() => setMenuOpen((open) => !open)}
              />
              {menuOpen && (
                <>
                  <div
                    aria-hidden="true"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={closeMenu}
                    className="fixed inset-0 z-10"
                  />
                  <ul
                    id={menuId}
                    onMouseDown={(event) => event.preventDefault()}
                    className="absolute inset-x-0 top-full z-20 m-0 list-none rounded-(--radius-medium) bg-(--bg-neutral-default) p-(--spacing-padding-micro) shadow-[0_2px_30px_var(--gray-alpha-200)]"
                  >
                    {REASONS.map((value) => (
                      <li key={value}>
                        <button
                          type="button"
                          aria-pressed={reason === value}
                          onClick={() => {
                            setReason(value);
                            closeMenu();
                          }}
                          className="typography-label-r-regular box-border flex h-10 w-full cursor-pointer appearance-none items-center border-0 bg-transparent px-(--spacing-padding-medium) py-0 text-start text-(color:--fg-neutral-secondary) hover:bg-(--bg-state-hover) active:bg-(--bg-state-pressed)"
                        >
                          {CANCEL_REASON_LABELS[value]}
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>

            {other && (
              <div className="grid gap-(--spacing-gap-small)">
                <textarea
                  autoFocus
                  aria-label="직접 입력한 취소 사유"
                  aria-required="true"
                  placeholder="텍스트를 입력하세요"
                  maxLength={CANCEL_DETAIL_MAX_LENGTH}
                  value={detail}
                  onChange={(event) => setDetail(event.target.value)}
                  className="typography-label-r-regular field-sizing-content box-border block max-h-[400px] min-h-[100px] w-full resize-none rounded-(--radius-small) border border-solid border-(--border-neutral-default) bg-(--bg-neutral-default) p-(--spacing-padding-medium) text-(color:--fg-neutral-default) outline-none placeholder:text-(color:--fg-neutral-tertiary) focus:border-(--border-brand-focus)"
                />
                <p className="typography-caption-r-regular m-0 flex justify-between gap-(--spacing-gap-micro)">
                  <span className="text-(color:--fg-neutral-secondary)">
                    사유를 입력해주세요.
                  </span>
                  <span className="text-(color:--fg-neutral-tertiary)">
                    {detail.length}/{CANCEL_DETAIL_MAX_LENGTH}
                  </span>
                </p>
              </div>
            )}
          </div>

          <p className="typography-label-r-regular m-0 rounded-(--radius-small) bg-(--bg-system-alert) p-(--spacing-padding-medium) break-keep whitespace-pre-line text-(color:--fg-accent-assistive)">
            {hasConfirmedGuest
              ? "한 번 취소한 매치는 복구할 수 없고,\n확정된 참가자 모두에게 취소 사유가 안내돼요."
              : "한 번 취소한 매치는 복구할 수 없어요."}
          </p>
          {errorMessage && (
            <p
              role="alert"
              className="typography-caption-r-regular m-0 text-center break-keep text-(color:--fg-system-error)"
            >
              {errorMessage}
            </p>
          )}
        </div>

        <div className="flex gap-(--spacing-gap-small) px-(--spacing-padding-large) py-(--spacing-padding-extra-large)">
          <ActionButton variant="secondary" fullWidth onClick={onClose}>
            닫기
          </ActionButton>
          <ActionButton
            size="M"
            fullWidth
            disabled={!canSubmit}
            aria-busy={submitting}
            className="whitespace-nowrap"
            onClick={() => {
              if (reason) onSubmit(reason, other ? detail.trim() : null);
            }}
          >
            매치 취소하기
          </ActionButton>
        </div>
      </div>
    </dialog>
  );
}
