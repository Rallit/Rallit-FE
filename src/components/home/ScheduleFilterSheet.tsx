import { useId, useState } from "react";
import { BottomCTA } from "@/components/BottomCTA";
import { BottomSheet } from "@/components/BottomSheet";
import { Calendar } from "@/components/Calendar";
import { LNB } from "@/components/LNB";
import { NumberWheel } from "@/components/NumberWheel";
import { TextButton } from "@/components/TextButton";
import { SavedTimeChips } from "@/components/home/SavedTimeChips";
import { getReservableDateRange } from "@/features/court-reservation/form";
import {
  MAX_FILTER_DATES,
  MAX_SAVED_TIMES,
  emptySchedule,
  toggleDate,
  withinRange,
  type SavedTime,
  type ScheduleFilter,
  type TimeRange,
} from "@/features/home/filters";
import { LAST_HOUR } from "@/features/match/conditions";
import { useReservableDateRange } from "@/hooks/useReservableDateRange";

const tabs = [
  { value: "date", label: "날짜" },
  { value: "time", label: "시간" },
] as const;

type ScheduleFilterSheetProps = {
  id: string;
  open: boolean;
  value: ScheduleFilter;
  savedTimes: readonly SavedTime[];
  /** 저장한 시간을 조회, 저장, 삭제하는 중인지 여부 */
  savedTimesBusy: boolean;
  /** 저장한 시간의 조회, 저장, 삭제에 실패했을 때의 안내 문구 */
  savedTimesMessage: string | null;
  onSaveTime: (time: TimeRange) => void;
  onRemoveTime: (time: SavedTime) => void;
  onOpenTimeTab: () => void;
  onApply: (value: ScheduleFilter) => void;
  onDismiss: () => void;
};

export function ScheduleFilterSheet({
  id,
  open,
  value,
  savedTimes,
  savedTimesBusy,
  savedTimesMessage,
  onSaveTime,
  onRemoveTime,
  onOpenTimeTab,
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
            savedTimesBusy={savedTimesBusy}
            savedTimesMessage={savedTimesMessage}
            onSaveTime={onSaveTime}
            onRemoveTime={onRemoveTime}
            onOpenTimeTab={onOpenTimeTab}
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
  savedTimes,
  savedTimesBusy,
  savedTimesMessage,
  onSaveTime,
  onRemoveTime,
  onOpenTimeTab,
  onApply,
}: Pick<
  ScheduleFilterSheetProps,
  | "value"
  | "savedTimes"
  | "savedTimesBusy"
  | "savedTimesMessage"
  | "onSaveTime"
  | "onRemoveTime"
  | "onOpenTimeTab"
  | "onApply"
>) {
  const tabId = useId();
  const range = useReservableDateRange();
  const [tab, setTab] = useState<(typeof tabs)[number]["value"]>("date");
  const [selected, setDraft] = useState(value);
  // 시트를 열어 둔 채 자정이 지날 수 있어서, 지난 날짜를 뺀 값을 보여 준다.
  const draft = withinRange(selected, range);
  // 휠은 처음 만들 때만 스크롤 위치를 잡아서, 저장한 시간을 고르거나 초기화하면 key를 바꿔 새로 만든다.
  const [wheelVersion, setWheelVersion] = useState(0);

  function selectTime({ startHour, endHour }: TimeRange) {
    setDraft((previous) => ({ ...previous, startHour, endHour }));
    setWheelVersion((version) => version + 1);
  }

  const isDraftTime = ({ startHour, endHour }: TimeRange) =>
    startHour === draft.startHour && endHour === draft.endHour;
  // 조회, 저장, 삭제 중이거나, 이미 저장한 시간이거나, 저장 개수를 다 채웠으면 저장할 수 없다.
  const canSaveTime =
    !savedTimesBusy &&
    savedTimes.length < MAX_SAVED_TIMES &&
    !savedTimes.some(isDraftTime);
  const dateMessage =
    draft.dates.length >= MAX_FILTER_DATES
      ? `날짜는 최대 ${MAX_FILTER_DATES}개까지 선택할 수 있어요.`
      : null;
  const message = tab === "date" ? dateMessage : savedTimesMessage;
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
        onChange={(next) => {
          if (next === "time") onOpenTimeTab();
          setTab(next);
        }}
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
            <SavedTimeChips
              times={savedTimes}
              isSelected={isDraftTime}
              onSelect={selectTime}
              onRemove={onRemoveTime}
            />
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
                // 두 휠이 동시에 움직여도 시작이 종료보다 앞서도록 값을 한 번 더 제한한다.
                onChange={(startHour) =>
                  setDraft((previous) => ({
                    ...previous,
                    startHour: Math.min(startHour, previous.endHour - 1),
                  }))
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
                  setDraft((previous) => ({
                    ...previous,
                    endHour: Math.max(endHour, previous.startHour + 1),
                  }))
                }
              />
            </div>
            <div className="flex justify-center">
              <TextButton
                label="설정 저장"
                disabled={!canSaveTime}
                onClick={() =>
                  onSaveTime({
                    startHour: draft.startHour,
                    endHour: draft.endHour,
                  })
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
          <BottomCTA primaryAction={{ ...applyAction, children: "적용하기" }} />
        ) : (
          <BottomCTA
            layout="horizontal"
            primaryAction={{ ...applyAction, children: "적용하기" }}
            secondaryAction={{
              variant: "tertiary",
              children: "초기화",
              // 날짜는 그대로 두고 시간만 전체 범위로 되돌린다.
              onClick: () => selectTime(emptySchedule),
            }}
          />
        )}
      </div>
    </>
  );
}
