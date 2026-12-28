import { ActionButton } from "@/components/ActionButton";
import { IconButton } from "@/components/IconButton";
import closeIcon from "../../../assets/icons/close.svg";

type SnackBarProps = {
  message: string | null;
  onUndo?: () => void;
  undoDisabled?: boolean;
  onClose: () => void;
};

export function SnackBar({
  message,
  onUndo,
  undoDisabled,
  onClose,
}: SnackBarProps) {
  return (
    <div role="status" className="flex w-full justify-center">
      {message && (
        <div className="pointer-events-auto box-border flex w-full max-w-[340px] items-center gap-(--spacing-gap-medium) rounded-(--radius-large) bg-(--bg-neutral-default) px-(--spacing-padding-large) py-(--spacing-padding-medium) shadow-[0_2px_30px_var(--gray-alpha-200)]">
          <p className="typography-body-medium m-0 min-w-0 flex-1 wrap-anywhere break-keep text-(color:--fg-neutral-default)">
            {message}
          </p>
          {onUndo && (
            <ActionButton
              variant="tertiary"
              onClick={onUndo}
              disabled={undoDisabled}
              className="shrink-0"
            >
              취소
            </ActionButton>
          )}
          <div className="-my-(--spacing-padding-medium) flex items-center self-stretch border-0 border-l border-solid border-(--border-neutral-default) pl-(--spacing-gap-medium)">
            <IconButton
              aria-label="알림 닫기"
              icon={closeIcon}
              iconClassName="size-6"
              onClick={onClose}
              className="-m-2.5"
            />
          </div>
        </div>
      )}
    </div>
  );
}
