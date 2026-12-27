import { useEffect, useEffectEvent } from "react";
import checkIcon from "../../assets/icons/toast-check-round.svg";
import { ActionButton } from "./ActionButton";

type ToastAction = {
  label: string;
  onClick?: () => void;
};

type ToastProps = {
  message: string | null;
  onDismiss?: () => void;
  durationMs?: number;
  icon?: string;
  action?: ToastAction;
  className?: string;
};

export function Toast({
  message,
  onDismiss,
  durationMs = 3000,
  icon = checkIcon,
  action,
  className,
}: ToastProps) {
  const dismiss = useEffectEvent(() => onDismiss?.());
  const autoDismiss = onDismiss !== undefined;

  useEffect(() => {
    if (!message || !autoDismiss) return;

    const timeout = window.setTimeout(() => dismiss(), durationMs);
    return () => window.clearTimeout(timeout);
  }, [message, durationMs, autoDismiss]);

  return (
    <div role="status" className={className}>
      {message && (
        <div className="box-border inline-flex min-h-12 w-fit max-w-full items-center gap-(--spacing-gap-small) rounded-(--radius-full) bg-(--bg-neutral-default) pr-(--spacing-padding-large) pl-(--spacing-padding-medium) shadow-[0_2px_30px_var(--gray-alpha-200)]">
          <img src={icon} alt="" className="block shrink-0" />
          <span className="typography-body-medium min-w-0 py-(--spacing-padding-medium) wrap-anywhere break-keep text-(color:--fg-neutral-default)">
            {message}
          </span>
          {action && (
            <ActionButton
              variant="tertiary"
              size="S"
              onClick={action.onClick}
              aria-disabled={!action.onClick || undefined}
              tabIndex={action.onClick ? undefined : -1}
              className="shrink-0 aria-disabled:pointer-events-none"
            >
              {action.label}
            </ActionButton>
          )}
        </div>
      )}
    </div>
  );
}
