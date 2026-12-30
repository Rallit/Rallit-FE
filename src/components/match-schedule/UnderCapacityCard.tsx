import { useState } from "react";
import { ActionButton } from "@/components/ActionButton";
import { SelectionChip } from "@/components/SelectionChip";

export type FollowUpChoice = "EXTEND" | "CANCEL" | "CONFIRM";

const CHOICES: { value: FollowUpChoice; label: string }[] = [
  { value: "EXTEND", label: "마감 연장 후 모집 계속하기" },
  { value: "CANCEL", label: "매치 취소" },
  { value: "CONFIRM", label: "지금 인원으로 진행" },
];

type UnderCapacityCardProps = {
  hasConfirmedGuest: boolean;
  canExtend: boolean;
  disabled: boolean;
  onDecide: (choice: FollowUpChoice) => void;
};

export function UnderCapacityCard({
  hasConfirmedGuest,
  canExtend,
  disabled,
  onDecide,
}: UnderCapacityCardProps) {
  const [choice, setChoice] = useState<FollowUpChoice>(
    canExtend ? "EXTEND" : hasConfirmedGuest ? "CONFIRM" : "CANCEL",
  );

  return (
    <section className="grid gap-(--spacing-gap-medium) rounded-(--radius-large) bg-(--bg-neutral-default) px-(--spacing-padding-large-plus) py-(--spacing-padding-extra-large) shadow-[0_2px_30px_var(--gray-alpha-200)]">
      <div className="grid gap-(--spacing-gap-micro)">
        <h2 className="typography-heading-bold m-0">
          인원이 모이지 않았어요
          <br />
          어떻게 할까요?
        </h2>
        {/* 모집이 마감되면 더 연장할 수 없어 안내를 뺀다. */}
        {canExtend && (
          <p className="typography-body-medium m-0 break-keep text-(color:--fg-neutral-tertiary)">
            별도 선택이 없으면 모집이 자동 연장됩니다
          </p>
        )}
      </div>
      <div className="flex flex-wrap gap-(--spacing-gap-small)">
        {CHOICES.map(({ value, label }) => (
          <SelectionChip
            key={value}
            label={label}
            selected={choice === value}
            disabled={
              (value === "CONFIRM" && !hasConfirmedGuest) ||
              (value === "EXTEND" && !canExtend)
            }
            onClick={() => setChoice(value)}
          />
        ))}
      </div>
      <ActionButton
        variant="tertiary"
        size="M"
        fullWidth
        disabled={disabled}
        onClick={() => onDecide(choice)}
      >
        결정
      </ActionButton>
    </section>
  );
}
