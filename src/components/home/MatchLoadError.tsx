import { ActionButton } from "@/components/ActionButton";

type MatchLoadErrorProps = {
  message?: string;
  actionLabel?: string;
  onRetry: () => void;
};

export function MatchLoadError({
  message = "매치를 불러오지 못했어요.",
  actionLabel = "다시 시도하기",
  onRetry,
}: MatchLoadErrorProps) {
  return (
    <div className="flex flex-col items-center gap-(--spacing-gap-medium) py-(--spacing-padding-extra-large)">
      <p
        role="alert"
        className="typography-body-regular m-0 text-center text-(color:--fg-neutral-tertiary)"
      >
        {message}
      </p>
      <ActionButton onClick={onRetry}>{actionLabel}</ActionButton>
    </div>
  );
}
