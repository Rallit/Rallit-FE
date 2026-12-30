import { useEffect, useRef } from "react";
import type { MatchParticipant } from "@/apis/matchResults.types";
import { Profile } from "@/components/Profile";

type PlayerSelectMenuProps = {
  label: string;
  players: readonly MatchParticipant[];
  selectedIds: readonly number[];
  // 자리가 다 차면 고르지 않은 사람은 누를 수 없다.
  full?: boolean;
  onToggle: (userId: number) => void;
  onClose: () => void;
  className?: string;
};

export function PlayerSelectMenu({
  label,
  players,
  selectedIds,
  full = false,
  onToggle,
  onClose,
  className,
}: PlayerSelectMenuProps) {
  const listRef = useRef<HTMLUListElement>(null);

  // 닫히면 열었던 버튼으로 포커스를 돌려준다.
  useEffect(() => {
    const trigger = document.activeElement;
    // 누를 수 있는 사람이 없으면 목록에 포커스를 둬 Esc로 닫을 수 있게 한다.
    const list = listRef.current;
    const first = list?.querySelector<HTMLElement>("button:not(:disabled)");
    (first ?? list)?.focus({ preventScroll: true });
    return () => {
      if (trigger instanceof HTMLElement) {
        trigger.focus({ preventScroll: true });
      }
    };
  }, []);

  return (
    <div onClick={(event) => event.stopPropagation()}>
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 z-10"
      />
      <ul
        ref={listRef}
        role="group"
        tabIndex={-1}
        aria-label={label}
        onKeyDown={(event) => {
          // 시트까지 닫히지 않도록 Esc의 기본 동작을 막는다.
          if (event.key !== "Escape") return;
          event.preventDefault();
          onClose();
        }}
        className={`absolute z-20 m-0 box-border max-h-62 w-40 list-none overflow-y-auto rounded-(--radius-medium) bg-(--bg-neutral-default) p-(--spacing-padding-micro) shadow-[0_2px_30px_var(--gray-alpha-200)] ${className}`}
      >
        {players.map(({ userId, nickname, profileImageUrl }) => {
          const selected = selectedIds.includes(userId);
          return (
            <li key={userId}>
              <button
                type="button"
                aria-pressed={selected}
                disabled={full && !selected}
                onClick={() => onToggle(userId)}
                className={`typography-label-r-regular box-border flex h-10 w-full cursor-pointer appearance-none items-center gap-(--spacing-gap-small) rounded-(--radius-small) border-0 bg-transparent px-(--spacing-padding-medium) py-0 text-start hover:bg-(--bg-state-hover) active:bg-(--bg-state-pressed) disabled:cursor-default disabled:bg-transparent disabled:text-(color:--fg-neutral-subtle) ${selected ? "text-(color:--fg-accent-default)" : "text-(color:--fg-neutral-secondary)"}`}
              >
                <Profile
                  src={profileImageUrl}
                  size="XS"
                  className={
                    selected ? "border-(--border-brand-focus)!" : undefined
                  }
                />
                <span className="min-w-0 truncate">{nickname}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
