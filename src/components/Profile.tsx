import { useState } from "react";

const sizeStyles = {
  XS: "size-5 border-[0.5px]",
  S: "size-10 border",
  M: "size-15 border",
  L: "size-19.5 border",
  XL: "size-24 border",
};

type ProfileProps = {
  src?: string | null;
  size?: keyof typeof sizeStyles;
  alt?: string;
  className?: string;
  onError?: () => void;
};

export function Profile({
  src,
  size = "XL",
  alt = "",
  className,
  onError,
}: ProfileProps) {
  const [failedSource, setFailedSource] = useState<string>();
  const hasImage = Boolean(src && src !== failedSource);

  return (
    <span
      className={[
        "relative inline-block box-border shrink-0 overflow-hidden rounded-(--radius-full) border-solid border-(--border-neutral-default) bg-(--bg-neutral-weak) align-middle",
        sizeStyles[size],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      role={!hasImage && alt ? "img" : undefined}
      aria-label={!hasImage && alt ? alt : undefined}
    >
      {hasImage && (
        <img
          key={src}
          src={src ?? undefined}
          alt={alt}
          className="pointer-events-none absolute inset-0 size-full object-cover"
          onError={(event) => {
            setFailedSource(
              event.currentTarget.getAttribute("src") ?? undefined,
            );
            onError?.();
          }}
        />
      )}
    </span>
  );
}
