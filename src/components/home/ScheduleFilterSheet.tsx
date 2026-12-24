import { useEffect, useId, useState } from "react";
import { BottomCTA } from "@/components/BottomCTA";
import { BottomSheet } from "@/components/BottomSheet";
import { Calendar } from "@/components/Calendar";
import { LNB } from "@/components/LNB";
import { NumberWheel } from "@/components/NumberWheel";
import { SelectionChip } from "@/components/SelectionChip";
import {
  HOUR_MS,
  getReservableDateRange,
} from "@/features/court-reservation/form";
import {
  MAX_FILTER_DATES,
  MAX_SAVED_TIMES,
  toggleDate,
  type SavedTime,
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
  savedTimes: readonly SavedTime[];
  onSaveTime: (time: SavedTime) => void;
  onApply: (value: ScheduleFilter) => void;
  onDismiss: () => void;
};

export function ScheduleFilterSheet({
  id,
  open,
  value,
  savedTimes,
  onSaveTime,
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
            savedTimes={savedTimes}
            onSaveTime={onSaveTime}
            onApply={(next) => dismiss(() => onApply(next))}
          />
        )
      }
    </BottomSheet>
  );
}

// 선택할 수 있는 범위를 벗어난 날짜를 뺀다. 뺄 날짜가 없으면 그대로 돌려준다.
function withinRange(
  schedule: ScheduleFilter,
  { min, max }: ReturnType<typeof getReservableDateRange>,
) {
  const dates = schedule.dates.filter((date) => date >= min && date <= max);
  return dates.length === schedule.dates.length
    ? schedule
    : { ...schedule, dates };
}

// 시트를 열 때마다 새로 만들어지므로, 임시 선택값은 항상 적용값에서 시작한다.
function ScheduleFilterContent({
  value,
  savedTimes,
  onSaveTime,
  onApply,
}: Pick<
  ScheduleFilterSheetProps,
  "value" | "savedTimes" | "onSaveTime" | "onApply"
>) {
  const tabId = useId();
  const [range, setRange] = useState(() => getReservableDateRange());
  const [tab, setTab] = useState<(typeof tabs)[number]["value"]>("date");
  // 적용한 뒤 자정이 지났다면 지난 날짜는 빼고 시작한다.
  const [draft, setDraft] = useState(() => withinRange(value, range));
  // 휠은 처음 만들 때만 스크롤 위치를 잡아서, 저장한 시간을 고르면 key를 바꿔 새로 만든다.
  const [wheelVersion, setWheelVersion] = useState(0);

  // 시트를 열어 둔 채 자정이 지날 수 있어서, 정시마다 그리고 화면에 돌아올 때 범위를 갱신한다.
  useEffect(() => {
    let timer: number;
    function sync() {
      window.clearTimeout(timer);
      const next = getReservableDateRange();
      setRange((previous) => (previous.min === next.min ? previous : next));
      setDraft((previous) => withinRange(previous, next));
      timer = window.setTimeout(sync, HOUR_MS - (Date.now() % HOUR_MS));
    }
    sync();
    window.addEventListener("focus", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("focus", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  const isDraftTime = ({ startHour, endHour }: SavedTime) =>
    startHour === draft.startHour && endHour === draft.endHour;
  // 이미 저장한 시간이거나 저장 개수를 다 채웠으면 더 저장할 수 없다.
  const canSaveTime =
    savedTimes.length < MAX_SAVED_TIMES && !savedTimes.some(isDraftTime);
  const message =
    tab === "date" && draft.dates.length >= MAX_FILTER_DATES
      ? `날짜는 최대 ${MAX_FILTER_DATES}개까지 선택할 수 있어요.`
      : null;
  const applyAction = {
    // 갱신되기 전에 누를 수도 있어서, 적용할 때 한 번 더 확인한다.
    onClick: () => onApply(withinRange(draft, getReservableDateRange())),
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
          // 매치 개설의 이용 시간처럼, 순서가 어긋나는 시간은 휠에서 고를 수 없게 한다.
          <div>
            {savedTimes.length > 0 && (
              <div
                role="group"
                aria-label="저장한 시간"
                className="flex gap-(--spacing-gap-micro) overflow-x-auto px-(--spacing-padding-large) py-[14px] [scrollbar-width:none]"
              >
                {savedTimes.map((time) => (
                  <SelectionChip
                    key={`${time.startHour}-${time.endHour}`}
                    label={`${time.startHour}:00-${time.endHour}:00`}
                    selected={isDraftTime(time)}
                    className="shrink-0"
                    onClick={() => {
                      setDraft((previous) => ({ ...previous, ...time }));
                      setWheelVersion((version) => version + 1);
                    }}
                  />
                ))}
              </div>
            )}
            <div
              key={wheelVersion}
              className="flex gap-(--spacing-gap-small) p-(--spacing-padding-large)"
            >
              <NumberWheel
                label="시작 시간"
                unit=":00"
                first={0}
                last={draft.endHour - 1}
                value={draft.startHour}
                onChange={(startHour) =>
                  setDraft((previous) => ({ ...previous, startHour }))
                }
              />
              {/* 첫 값이 바뀌면 스크롤 위치가 어긋나므로, 시작 시간이 바뀔 때 새로 만든다. */}
              <NumberWheel
                key={draft.startHour}
                label="종료 시간"
                unit=":00"
                first={draft.startHour + 1}
                last={LAST_HOUR}
                value={draft.endHour}
                onChange={(endHour) =>
                  setDraft((previous) => ({ ...previous, endHour }))
                }
              />
            </div>
          </div>
        )}
      </div>
      <div className="relative pt-(--spacing-padding-large)">
        {/* Figma처럼 본문과 버튼 간격을 16px로 유지하도록, 안내 문구는 그 여백 위에 겹쳐 둔다. */}
        <p
          role="status"
          className="typography-caption-r-regular absolute inset-x-0 -top-0.5 m-0 px-(--spacing-padding-large) text-(color:--fg-neutral-tertiary)"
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
              children: "설정 저장",
              disabled: !canSaveTime,
              onClick: () =>
                onSaveTime({
                  startHour: draft.startHour,
                  endHour: draft.endHour,
                }),
            }}
          />
        )}
      </div>
    </>
  );
}
