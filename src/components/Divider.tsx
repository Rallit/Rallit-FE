type DividerProps = { className?: string } & (
  | { orientation?: "horizontal"; variant?: "default" | "thick" }
  | { orientation: "vertical"; length?: 16 | 32; variant?: "default" }
);

export function Divider(props: DividerProps) {
  const size =
    props.orientation === "vertical"
      ? props.length === 16
        ? "h-(--unit-16) w-px"
        : "h-(--unit-32) w-px"
      : props.variant === "thick"
        ? "h-(--unit-8) w-full"
        : "h-px w-full";
  const color =
    props.orientation !== "vertical" && props.variant === "thick"
      ? "bg-(--border-neutral-weak)"
      : "bg-(--border-neutral-default)";

  return (
    <span
      aria-hidden="true"
      className={["block shrink-0", color, size, props.className]
        .filter(Boolean)
        .join(" ")}
    />
  );
}
