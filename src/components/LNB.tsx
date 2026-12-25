import { useRef, type KeyboardEvent } from "react";

type LNBProps<T extends string> = {
  label: string;
  items: readonly { value: T; label: string; disabled?: boolean }[];
  value: T;
  onChange: (value: T) => void;
  /** 탭과 패널을 연결할 id 접두사. 패널 id는 `${idPrefix}-panel`로 맞춘다. */
  idPrefix: string;
  size?: "M" | "L";
};

export function LNB<T extends string>({
  label,
  items,
  value,
  onChange,
  idPrefix,
  size = "M",
}: LNBProps<T>) {
  const list = useRef<HTMLDivElement>(null);

  // 탭 목록에서는 방향키와 Home, End로 이동한다.
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const enabledItems = items.filter((item) => !item.disabled);
    const current = enabledItems.findIndex((item) => item.value === value);
    const last = enabledItems.length - 1;
    const next = {
      ArrowLeft: current === 0 ? last : current - 1,
      ArrowRight: current === last ? 0 : current + 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    onChange(enabledItems[next].value);
    list.current
      ?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)")
      [next]?.focus();
  }

  return (
    <div
      ref={list}
      role="tablist"
      aria-label={label}
      onKeyDown={handleKeyDown}
      className="flex items-center gap-(--spacing-gap-micro) px-(--spacing-padding-large)"
    >
      {items.map((item) => {
        const selected = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            id={`${idPrefix}-tab-${item.value}`}
            aria-selected={selected}
            aria-controls={`${idPrefix}-panel`}
            tabIndex={selected ? 0 : -1}
            disabled={item.disabled}
            onClick={() => onChange(item.value)}
            className={`${size === "L" ? "typography-title-bold" : "typography-heading-bold"} cursor-pointer appearance-none border-0 bg-transparent p-(--spacing-padding-small) disabled:cursor-default ${selected ? "text-(color:--fg-neutral-default)" : "text-(color:--fg-neutral-tertiary)"}`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
