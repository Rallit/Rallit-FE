import {
  ActionButton,
  type ActionButtonProps,
} from "@/components/ActionButton";

type Action = Omit<ActionButtonProps, "variant" | "size" | "fullWidth">;

type BottomCTAProps = { primaryAction: Action } & (
  | { secondaryAction?: never; layout?: never; primaryWide?: never }
  | {
      secondaryAction: Action & { variant: "secondary" | "tertiary" };
      layout: "vertical" | "horizontal";
      // 가로 배치에서 주 버튼을 두 배 넓게 둔다.
      primaryWide?: boolean;
    }
);

export function BottomCTA({
  primaryAction,
  secondaryAction,
  layout,
  primaryWide = false,
}: BottomCTAProps) {
  const primary = (
    <ActionButton {...primaryAction} variant="primary" size="M" fullWidth />
  );
  const secondary = secondaryAction && (
    <ActionButton {...secondaryAction} size="M" fullWidth />
  );

  const columns =
    layout !== "horizontal"
      ? "grid-cols-1"
      : primaryWide
        ? "grid-cols-[1fr_2fr]"
        : "grid-cols-2";

  return (
    <div
      className={`bottom-cta box-border grid w-full gap-(--spacing-gap-small) px-(--spacing-padding-large) ${columns}`}
      data-layout={layout}
    >
      {layout === "horizontal" ? secondary : primary}
      {layout === "horizontal" ? primary : secondary}
    </div>
  );
}
