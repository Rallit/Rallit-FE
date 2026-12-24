import { useLayoutEffect, useRef, useState } from "react";
import { SelectionChip } from "@/components/SelectionChip";
import { TextButton } from "@/components/TextButton";
import type { SavedTime } from "@/features/home/filters";

type SavedTimeChipsProps = {
  times: readonly SavedTime[];
  isSelected: (time: SavedTime) => boolean;
  onSelect: (time: SavedTime) => void;
  onRemove: (time: SavedTime) => void;
};

// 탭을 옮기거나 시트를 닫으면 새로 만들어지므로, 편집 상태도 함께 끝난다.
export function SavedTimeChips({
  times,
  isSelected,
  onSelect,
  onRemove,
}: SavedTimeChipsProps) {
  const [editing, setEditing] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const focusIndex = useRef<number | null>(null);

  // 누른 버튼이 사라지면 포커스를 잃으므로, 남은 칩이나 시작 시간 휠로 옮긴다.
  useLayoutEffect(() => {
    const index = focusIndex.current;
    if (index === null) return;
    focusIndex.current = null;

    const chips = root.current?.querySelectorAll<HTMLElement>(
      '[role="group"] button',
    );
    const target = chips?.length
      ? chips[Math.min(index, chips.length - 1)]
      : root.current?.parentElement?.querySelector<HTMLElement>(
          '[role="listbox"]',
        );
    target?.focus();
  }, [times, editing]);

  return (
    <div ref={root}>
      {times.length > 0 && (
        <div className="flex h-[68px] items-center">
          {/* 포커스 테두리가 잘리지 않도록, 스크롤 영역에 위아래 여백을 둔다. */}
          <div
            role="group"
            aria-label="저장한 시간"
            className={`flex min-w-0 flex-1 gap-(--spacing-gap-micro) overflow-x-auto py-[14px] pl-(--spacing-padding-large) [scrollbar-width:none] ${editing ? "pr-(--spacing-padding-large)" : ""}`}
          >
            {times.map((time, index) => {
              const label = `${time.startHour}:00-${time.endHour}:00`;
              return editing ? (
                <SelectionChip
                  key={label}
                  label={label}
                  className="shrink-0"
                  onRemove={() => {
                    focusIndex.current = index;
                    if (times.length === 1) setEditing(false);
                    onRemove(time);
                  }}
                />
              ) : (
                <SelectionChip
                  key={label}
                  label={label}
                  selected={isSelected(time)}
                  className="shrink-0"
                  onClick={() => onSelect(time)}
                />
              );
            })}
          </div>
          {!editing && (
            <TextButton
              label="편집"
              className="mr-(--spacing-padding-large) shrink-0"
              onClick={() => {
                focusIndex.current = 0;
                setEditing(true);
              }}
            />
          )}
        </div>
      )}
    </div>
  );
}
