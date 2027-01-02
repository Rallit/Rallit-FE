import type { ApplicationStep } from "@/features/match-schedule/applicationDetail";
import doneDashedIcon from "../../../assets/icons/step-done-dashed.svg";
import doneSolidIcon from "../../../assets/icons/step-done-solid.svg";
import expiredIcon from "../../../assets/icons/step-expired.svg";
import pendingDashedIcon from "../../../assets/icons/step-pending-dashed.svg";
import pendingIcon from "../../../assets/icons/step-pending.svg";

// 아이콘에는 다음 단계까지 이어지는 선이 포함돼 있다.
function getStepIcon(step: ApplicationStep, next?: ApplicationStep) {
  if (step.expired) return expiredIcon;
  if (!next) return pendingIcon;
  if (!step.done) return pendingDashedIcon;
  return next.done ? doneSolidIcon : doneDashedIcon;
}

function getLabelClassName({ done, expired }: ApplicationStep) {
  if (expired) {
    return "typography-label-r-regular text-(color:--fg-accent-assistive)";
  }
  return done
    ? "typography-label-r-medium text-(color:--fg-neutral-default)"
    : "typography-label-r-regular text-(color:--fg-neutral-subtle)";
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
          <span className={`min-w-0 flex-1 ${getLabelClassName(step)}`}>
            {step.label}
            {!step.expired && (
              <span className="sr-only">{step.done ? " 완료" : " 대기"}</span>
            )}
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
