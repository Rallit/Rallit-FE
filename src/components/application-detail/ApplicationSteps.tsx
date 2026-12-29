import type { ApplicationStep } from "@/features/match-schedule/applicationDetail";
import doneDashedIcon from "../../../assets/icons/step-done-dashed.svg";
import doneSolidIcon from "../../../assets/icons/step-done-solid.svg";
import pendingDashedIcon from "../../../assets/icons/step-pending-dashed.svg";
import pendingIcon from "../../../assets/icons/step-pending.svg";

// 아이콘에는 다음 단계까지 이어지는 선이 포함돼 있다.
function getStepIcon(step: ApplicationStep, next?: ApplicationStep) {
  if (!next) return pendingIcon;
  if (!step.done) return pendingDashedIcon;
  return next.done ? doneSolidIcon : doneDashedIcon;
}

export function ApplicationSteps({ steps }: { steps: ApplicationStep[] }) {
  return (
    <ol className="m-0 grid list-none gap-(--spacing-gap-small) p-0">
      {steps.map((step, index) => (
        <li
          key={step.label}
          className="flex items-center gap-(--spacing-gap-small)"
        >
          <span className="relative size-3 shrink-0">
            <img
              src={getStepIcon(step, steps[index + 1])}
              alt=""
              className="absolute top-0 left-0 block max-w-none"
            />
          </span>
          <span
            className={`min-w-0 flex-1 ${step.done ? "typography-label-r-medium text-(color:--fg-neutral-default)" : "typography-label-r-regular text-(color:--fg-neutral-subtle)"}`}
          >
            {step.label}
            <span className="sr-only">{step.done ? " 완료" : " 대기"}</span>
          </span>
          {step.done && step.time && (
            <span className="typography-label-r-regular shrink-0 text-(color:--fg-neutral-tertiary)">
              {step.time}
            </span>
          )}
        </li>
      ))}
    </ol>
  );
}
