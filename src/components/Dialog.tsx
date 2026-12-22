import { useEffect, useId, useRef } from "react";
import { ActionButton } from "./ActionButton";

type DialogBaseProps = {
  open: boolean;
  title: string;
  description?: string;
  truncateDescription?: boolean;
  confirmLabel: string;
  onConfirm: () => void;
};

type DialogProps = DialogBaseProps &
  (
    | {
        variant?: "confirm";
        onCancel: () => void;
        cancelLabel?: string;
        confirmVariant?: "primary" | "secondary";
        confirmDisabled?: boolean;
      }
    | {
        variant: "alert";
        onCancel?: never;
        cancelLabel?: never;
        confirmVariant?: never;
        confirmDisabled?: never;
      }
  );

export function Dialog({
  open,
  title,
  description,
  truncateDescription = true,
  confirmLabel,
  cancelLabel = "취소",
  onConfirm,
  onCancel,
  variant = "confirm",
  confirmVariant = "primary",
  confirmDisabled = false,
}: DialogProps) {
  const dismiss = variant === "alert" ? onConfirm : onCancel;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={(event) => {
        event.preventDefault();
        dismiss?.();
      }}
      className="fixed inset-0 m-0 box-border h-dvh max-h-none w-full max-w-none place-items-center overflow-hidden border-0 bg-transparent p-0 open:grid backdrop:bg-transparent"
    >
      <div
        aria-hidden="true"
        onClick={dismiss}
        className="absolute inset-0 bg-(--bg-layer-overlay)"
      />
      <div className="relative box-border w-[312px] max-w-[calc(100%-64px)] overflow-hidden rounded-(--radius-large) bg-(--bg-neutral-default) text-(color:--fg-neutral-default)">
        <div className="flex flex-col gap-(--spacing-gap-small) px-(--spacing-padding-extra-large) pt-(--spacing-padding-extra-large)">
          <h2
            id={titleId}
            className="typography-heading-bold m-0 line-clamp-2 break-keep"
          >
            {title}
          </h2>
          {description && (
            <p
              id={descriptionId}
              className={`typography-body-regular m-0 break-keep whitespace-pre-line text-(color:--fg-neutral-secondary) ${truncateDescription ? "line-clamp-2" : ""}`}
            >
              {description}
            </p>
          )}
        </div>
        {variant === "alert" ? (
          <div className="flex justify-end p-(--spacing-padding-large)">
            <ActionButton variant="secondary" onClick={onConfirm}>
              {confirmLabel}
            </ActionButton>
          </div>
        ) : (
          <div className="flex gap-(--spacing-gap-small) p-(--spacing-padding-large)">
            <ActionButton
              variant="tertiary"
              size="M"
              onClick={onCancel}
              className="flex-1"
            >
              {cancelLabel}
            </ActionButton>
            <ActionButton
              variant={confirmVariant}
              size="M"
              disabled={confirmDisabled}
              onClick={onConfirm}
              className="flex-1"
            >
              {confirmLabel}
            </ActionButton>
          </div>
        )}
      </div>
    </dialog>
  );
}
