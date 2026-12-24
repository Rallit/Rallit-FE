import { useId, useState } from "react";
import { BottomCTA } from "@/components/BottomCTA";
import { BottomSheet } from "@/components/BottomSheet";
import { Checkbox } from "@/components/Checkbox";
import { RangeSlider } from "@/components/RangeSlider";
import { SelectionChip } from "@/components/SelectionChip";
import { toggleMatchType, type ConditionFilter } from "@/features/home/filters";
import {
  MAX_NTRP,
  MIN_NTRP,
  NTRP_STEP,
  matchFormats,
} from "@/features/match/conditions";
import { formatRequestedNtrp } from "@/features/match/format";

type ConditionFilterSheetProps = {
  id: string;
  open: boolean;
  value: ConditionFilter;
  /** 마지막으로 적용한 조건. 없으면 null이다. */
  recentValue: ConditionFilter | null;
  onApply: (value: ConditionFilter) => void;
  onDismiss: () => void;
};

export function ConditionFilterSheet({
  id,
  open,
  value,
  recentValue,
  onApply,
  onDismiss,
}: ConditionFilterSheetProps) {
  return (
    <BottomSheet
      id={id}
      title="조건"
      open={open}
      onDismiss={onDismiss}
      backdrop="overlay"
    >
      {(dismiss) =>
        open && (
          <ConditionFilterContent
            value={value}
            recentValue={recentValue}
            onApply={(next) => dismiss(() => onApply(next))}
          />
        )
      }
    </BottomSheet>
  );
}

const sectionStyle =
  "grid gap-(--spacing-gap-medium) p-(--spacing-padding-large)";
const titleStyle =
  "typography-label-r-medium m-0 text-(color:--fg-neutral-secondary)";

// 시트를 열 때마다 새로 만들어지므로, 임시 선택값은 항상 적용값에서 시작한다.
function ConditionFilterContent({
  value,
  recentValue,
  onApply,
}: Pick<ConditionFilterSheetProps, "value" | "recentValue" | "onApply">) {
  const typeLabelId = useId();
  const [draft, setDraft] = useState(value);

  return (
    <>
      <section className={sectionStyle}>
        <h3 id={typeLabelId} className={titleStyle}>
          희망 매치 유형
        </h3>
        <div
          role="group"
          aria-labelledby={typeLabelId}
          className="flex flex-wrap gap-(--spacing-gap-small)"
        >
          {/* 혼합복식과 동성만은 함께 고를 수 없어서, 하나를 고르면 다른 하나를 비활성화한다. */}
          {matchFormats.map(({ value: type, label }) => (
            <SelectionChip
              key={type}
              label={label}
              selected={draft.matchTypes.includes(type)}
              disabled={type === "MIXED_DOUBLES" && draft.sameGenderOnly}
              onClick={() =>
                setDraft({
                  ...draft,
                  matchTypes: toggleMatchType(draft.matchTypes, type),
                })
              }
            />
          ))}
        </div>
        <label className="typography-label-l-medium flex w-fit cursor-pointer items-center gap-(--spacing-gap-micro) text-(color:--fg-neutral-secondary) has-disabled:cursor-default has-disabled:text-(color:--fg-neutral-subtle)">
          <Checkbox
            checked={draft.sameGenderOnly}
            disabled={draft.matchTypes.includes("MIXED_DOUBLES")}
            onChange={(event) =>
              setDraft({
                ...draft,
                sameGenderOnly: event.currentTarget.checked,
              })
            }
          />
          동성만
        </label>
      </section>
      <section className={sectionStyle}>
        <h3 className={titleStyle}>희망 플레이어 실력</h3>
        <RangeSlider
          min={MIN_NTRP}
          max={MAX_NTRP}
          step={NTRP_STEP}
          minLabel="최소 희망 NTRP"
          maxLabel="최대 희망 NTRP"
          formatValue={formatRequestedNtrp}
          value={draft.ntrp}
          onChange={(ntrp) => setDraft({ ...draft, ntrp })}
        />
      </section>
      <div className="pt-(--spacing-padding-large)">
        <BottomCTA
          layout="horizontal"
          primaryAction={{ children: "적용", onClick: () => onApply(draft) }}
          secondaryAction={{
            variant: "tertiary",
            // 좁은 화면에서도 시안처럼 한 줄로 보이게 한다.
            children: (
              <span className="whitespace-nowrap">이전 설정 불러오기</span>
            ),
            disabled: recentValue === null,
            onClick: () => {
              if (recentValue) setDraft(recentValue);
            },
          }}
        />
      </div>
    </>
  );
}
