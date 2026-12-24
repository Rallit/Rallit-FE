import { useId, useState } from "react";
import { BottomCTA } from "@/components/BottomCTA";
import { BottomSheet } from "@/components/BottomSheet";
import { Calendar } from "@/components/Calendar";
import { LNB } from "@/components/LNB";
import { NumberWheel } from "@/components/NumberWheel";
import { getReservableDateRange } from "@/features/court-reservation/form";
import {
  MAX_FILTER_DATES,
  emptySchedule,
  toggleDate,
  type ScheduleFilter,
} from "@/features/home/filters";
import { LAST_HOUR } from "@/features/match/conditions";

const tabs = [
  { value: "date", label: "날짜" },
  { value: "time", label: "시간" },
] as const;

type ScheduleFilterSheetProps = {
  id: string;
  open: boolean;
  value: ScheduleFilter;
  onApply: (value: ScheduleFilter) => void;
  onDismiss: () => void;
};

export function ScheduleFilterSheet({
  id,
  open,
  value,
  onApply,
  onDismiss,
}: ScheduleFilterSheetProps) {
  return (
    <BottomSheet
      id={id}
      title="일시"
      open={open}
      onDismiss={onDismiss}
      backdrop="overlay"
    >
      {(dismiss) =>
        open && (
          <ScheduleFilterContent
            value={value}
            onApply={(next) => dismiss(() => onApply(next))}
          />
        )
      }
    </BottomSheet>
  );
}

// 시트를 열 때마다 새로 만들어지므로, 임시 선택값은 항상 적용값에서 시작한다.
function ScheduleFilterContent({
  value,
  onApply,
}: Pick<ScheduleFilterSheetProps, "value" | "onApply">) {
  const tabId = useId();
  const [range] = useState(() => getReservableDateRange());
  const [tab, setTab] = useState<(typeof tabs)[number]["value"]>("date");
  const [draft, setDraft] = useState<ScheduleFilter>(() => ({
    ...value,
    // 적용한 뒤 자정이 지났다면 지난 날짜는 빼고 시작한다.
    dates: value.dates.filter((date) => date >= range.min && date <= range.max),
  }));
  // 휠은 처음 만들 때만 스크롤 위치를 잡아서, 초기화하면 key를 바꿔 새로 만든다.
  const [resetCount, setResetCount] = useState(0);
  const invalidTime = draft.startHour >= draft.endHour;
  const message = invalidTime
    ? "종료 시간은 시작 시간보다 늦어야 해요."
    : tab === "date" && draft.dates.length >= MAX_FILTER_DATES
      ? `날짜는 최대 ${MAX_FILTER_DATES}개까지 선택할 수 있어요.`
      : null;
  const applyAction = {
    disabled: invalidTime,
    onClick: () => onApply(draft),
  };

  return (
    <>
      <LNB
        label="일시 조건"
        idPrefix={tabId}
        items={tabs}
        value={tab}
        onChange={setTab}
      />
      <div
        id={`${tabId}-panel`}
        role="tabpanel"
        aria-labelledby={`${tabId}-tab-${tab}`}
        className="flex min-h-[322px] flex-col justify-center"
      >
        {tab === "date" ? (
          <Calendar
            value={draft.dates}
            min={range.min}
            max={range.max}
            onChange={(date) =>
              setDraft({ ...draft, dates: toggleDate(draft.dates, date) })
            }
          />
        ) : (
          <div
            key={resetCount}
            className="flex gap-(--spacing-gap-small) p-(--spacing-padding-large)"
          >
            <NumberWheel
              label="시작 시간"
              unit=":00"
              first={0}
              last={LAST_HOUR - 1}
              value={draft.startHour}
              onChange={(startHour) =>
                setDraft((previous) => ({ ...previous, startHour }))
              }
            />
            <NumberWheel
              label="종료 시간"
              unit=":00"
              first={1}
              last={LAST_HOUR}
              value={draft.endHour}
              onChange={(endHour) =>
                setDraft((previous) => ({ ...previous, endHour }))
              }
            />
          </div>
        )}
      </div>
      <div className="relative pt-(--spacing-padding-large)">
        {/* Figma처럼 본문과 버튼 간격을 16px로 유지하도록, 안내 문구는 그 여백 위에 겹쳐 둔다. */}
        <p
          role="status"
          className={`typography-caption-r-regular absolute inset-x-0 -top-0.5 m-0 px-(--spacing-padding-large) ${invalidTime ? "text-(color:--fg-system-error)" : "text-(color:--fg-neutral-tertiary)"}`}
        >
          {message}
        </p>
        {/* 시안대로 날짜 탭은 버튼 하나, 시간 탭은 두 개를 둔다. */}
        {tab === "date" ? (
          <BottomCTA primaryAction={{ ...applyAction, children: "적용" }} />
        ) : (
          <BottomCTA
            layout="horizontal"
            primaryAction={{ ...applyAction, children: "적용하기" }}
            secondaryAction={{
              variant: "tertiary",
              children: "초기화",
              onClick: () => {
                setDraft(emptySchedule);
                setResetCount((count) => count + 1);
              },
            }}
          />
        )}
      </div>
    </>
  );
}
