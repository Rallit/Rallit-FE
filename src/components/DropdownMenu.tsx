import { useLayoutEffect, useRef, type KeyboardEvent } from "react";

export type DropdownMenuItem = {
  label: string;
  /** 있으면 이름 아래에 설명을, 선택한 항목에는 체크를 표시합니다. */
  description?: string;
  onSelect: () => void;
  tone?: "default" | "danger";
  /** 생략하면 일반 메뉴, true 또는 false를 전달하면 단일 선택 항목입니다. */
  selected?: boolean;
};

type DropdownMenuProps = {
  open: boolean;
  items: readonly DropdownMenuItem[];
  onClose: () => void;
  label?: string;
  className?: string;
};

const toneStyles = {
  default: "text-(color:--fg-neutral-default)",
  danger: "text-(color:--fg-accent-assistive)",
};

const MENU_ITEM_SELECTOR = '[role="menuitem"], [role="menuitemradio"]';

export function DropdownMenu({
  open,
  items,
  onClose,
  label,
  className,
}: DropdownMenuProps) {
  const menuRef = useRef<HTMLUListElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const closingRef = useRef(false);

  useLayoutEffect(() => {
    if (!open) return;

    closingRef.current = false;
    const active = document.activeElement;
    // StrictMode가 effect를 다시 실행해도 메뉴 항목을 복원 대상으로 덮어쓰지 않습니다.
    if (active instanceof HTMLElement && !menuRef.current?.contains(active)) {
      returnFocusRef.current = active;
    }
    menuRef.current
      ?.querySelector<HTMLButtonElement>(MENU_ITEM_SELECTOR)
      ?.focus();
  }, [open]);

  function close(restoreFocus: boolean) {
    if (closingRef.current) return;

    closingRef.current = true;
    onClose();
    if (restoreFocus) returnFocusRef.current?.focus();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLUListElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      close(true);
      return;
    }

    const menuItems = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>(
        MENU_ITEM_SELECTOR,
      ),
    );
    const current = menuItems.findIndex(
      (item) => item === document.activeElement,
    );
    const last = menuItems.length - 1;
    const targets: Record<string, number> = {
      ArrowDown: current >= last ? 0 : current + 1,
      ArrowUp: current <= 0 ? last : current - 1,
      Home: 0,
      End: last,
    };
    const next = targets[event.key];
    if (next === undefined) return;

    event.preventDefault();
    menuItems[next]?.focus();
  }

  if (!open || items.length === 0) return null;

  return (
    <>
      <div
        aria-hidden="true"
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => close(false)}
        className="fixed inset-0 z-10"
      />
      <ul
        ref={menuRef}
        role="menu"
        aria-label={label}
        onKeyDown={handleKeyDown}
        onMouseDown={(event) => event.preventDefault()}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null))
            close(false);
        }}
        className={[
          "absolute z-20 m-0 box-border flex w-[120px] list-none flex-col overflow-hidden rounded-(--radius-small) border border-solid border-(--border-neutral-default) bg-(--bg-neutral-default) p-0",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {items.map((item) => {
          const { label, description, onSelect, selected } = item;
          const tone = item.tone ?? "default";
          return (
            <li key={label} role="none">
              <button
                type="button"
                role={selected === undefined ? "menuitem" : "menuitemradio"}
                aria-checked={selected}
                tabIndex={-1}
                onClick={() => {
                  close(true);
                  onSelect();
                }}
                className={`typography-label-r-medium box-border flex w-full cursor-pointer appearance-none items-center border-0 bg-(--bg-neutral-default) bg-[linear-gradient(var(--menu-overlay),var(--menu-overlay))] p-(--spacing-padding-medium) text-start [--menu-overlay:transparent] hover:[--menu-overlay:var(--bg-state-hover)] active:[--menu-overlay:var(--bg-state-pressed)] ${description && selected ? "text-(color:--fg-accent-default)" : toneStyles[tone]}`}
              >
                {description ? (
                  <>
                    <span className="grid flex-1 gap-0.5">
                      <span
                        className={`text-[15px] ${selected ? "font-(--font-weight-semi-bold)" : ""}`}
                      >
                        {label}
                      </span>
                      <span className="typography-caption-r-medium text-(color:--fg-neutral-tertiary)">
                        {description}
                      </span>
                    </span>
                    {selected && <span aria-hidden="true">✓</span>}
                  </>
                ) : (
                  label
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}
