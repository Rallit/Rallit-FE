import starFilledIcon from "../../assets/icons/star-filled.svg";
import starIcon from "../../assets/icons/star.svg";
import { IconButton } from "@/components/IconButton";

type DistrictOption = { id: string; label: string };

type CascadingMenuProps = {
  options: readonly DistrictOption[];
  selectedIds: readonly string[];
  onToggle: (id: string) => void;
  label?: string;
  /** 전달하면 각 행에 즐겨찾기 버튼을 둔다. */
  favorites?: {
    ids: readonly string[];
    onToggle: (id: string) => void;
  };
};

export function CascadingMenu({
  options,
  selectedIds,
  onToggle,
  label = "활동 지역",
  favorites,
}: CascadingMenuProps) {
  return (
    <ul
      aria-label={label}
      className="m-0 w-full list-none border-x-0 border-t border-b-0 border-solid border-(--border-neutral-weak) p-0"
    >
      {options.map(({ id, label: districtLabel }) => {
        const selected = selectedIds.includes(id);
        const stateStyles = selected
          ? "typography-body-medium bg-(--bg-secondary-inverse) text-(color:--fg-accent-default)"
          : [
              "typography-label-l-regular bg-(--bg-neutral-default) text-(color:--fg-neutral-default)",
              "[--district-overlay:transparent] bg-[linear-gradient(var(--district-overlay),var(--district-overlay))]",
              "hover:[--district-overlay:var(--bg-state-hover)] active:[--district-overlay:var(--bg-state-pressed)]",
            ].join(" ");

        if (favorites) {
          const favorite = favorites.ids.includes(id);
          return (
            <li
              key={id}
              className={`box-border flex h-[52px] items-center border-x-0 border-t-0 border-b border-solid border-(--border-neutral-weak) pr-[6px] ${selected ? "bg-(--bg-secondary-inverse)" : "bg-(--bg-neutral-default)"}`}
            >
              <button
                type="button"
                aria-pressed={selected}
                onClick={() => onToggle(id)}
                className={`flex h-full min-w-0 flex-1 cursor-pointer appearance-none items-center border-0 bg-transparent py-0 pr-0 pl-(--spacing-padding-large) text-start ${selected ? "typography-body-medium text-(color:--fg-accent-default)" : "typography-label-l-regular text-(color:--fg-neutral-default)"}`}
              >
                <span className="truncate">{districtLabel}</span>
              </button>
              {/* 지역 선택과 따로 누를 수 있도록 버튼을 나눈다. */}
              <IconButton
                data-favorite
                icon={favorite ? starFilledIcon : starIcon}
                aria-label={`${districtLabel} 즐겨찾기`}
                aria-pressed={favorite}
                onClick={() => favorites.onToggle(id)}
              />
            </li>
          );
        }

        return (
          <li key={id}>
            <button
              type="button"
              aria-pressed={selected}
              onClick={() => onToggle(id)}
              className={`box-border flex h-[50px] w-full cursor-pointer appearance-none items-center border-x-0 border-t-0 border-b border-solid border-(--border-neutral-weak) px-(--spacing-padding-large) py-0 text-start ${stateStyles}`}
            >
              <span className="truncate">{districtLabel}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
