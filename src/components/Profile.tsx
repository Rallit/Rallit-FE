import { useState } from "react";
import profilePlaceholder from "../../assets/images/host-applicant-placeholder.png";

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
  const source = src && src !== failedSource ? src : profilePlaceholder;

  return (
    <span
      className={[
        "relative inline-block box-border shrink-0 overflow-hidden rounded-(--radius-full) border-solid border-(--border-neutral-default) bg-(--bg-neutral-weak) align-middle",
        sizeStyles[size],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <img
        key={source}
        src={source}
        alt={alt}
        className="pointer-events-none absolute inset-0 size-full object-cover"
        onError={(event) => {
          // 기본 이미지까지 실패했을 때 두 주소를 번갈아 다시 부르지 않는다.
          if (source !== src) return;
          setFailedSource(event.currentTarget.getAttribute("src") ?? undefined);
          onError?.();
        }}
      />
    </span>
  );
}
