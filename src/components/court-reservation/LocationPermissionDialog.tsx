import { useId, useLayoutEffect, useRef } from "react";
import chevronDown from "../../../assets/icons/chevron-down.svg";
import safariSettings from "../../../assets/images/safari-location-permission.png";
import { Header } from "@/components/Header";

const siteInfo = "주소창 왼쪽의 사이트 정보 아이콘을 눌러주세요.";
const guides = [
  {
    browser: "Chrome",
    steps: [siteInfo, "사이트 설정에서 위치 권한을 허용해 주세요."],
  },
  {
    browser: "Edge",
    steps: [siteInfo, "이 사이트의 권한에서 위치를 허용해 주세요."],
  },
  {
    browser: "Safari",
    steps: [
      "Safari 설정에서 웹사이트를 선택해 주세요.",
      "위치 서비스에서 해당 사이트를 허용해 주세요.",
    ],
    image: safariSettings,
  },
];

export function LocationPermissionDialog({
  onDismiss,
}: {
  onDismiss: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(event) => {
        event.preventDefault();
        event.stopPropagation();
        onDismiss();
      }}
      onClick={(event) => event.stopPropagation()}
      className="fixed inset-0 m-0 box-border grid-cols-1 h-dvh max-h-none w-full max-w-none place-items-center overflow-hidden border-0 bg-transparent p-(--spacing-padding-large) open:grid backdrop:bg-transparent"
    >
      <div
        aria-hidden="true"
        onClick={onDismiss}
        className="absolute inset-0 bg-(--bg-layer-overlay)"
      />
      <div className="relative max-h-full w-full max-w-[343px] overflow-y-auto overscroll-contain rounded-(--radius-large) bg-(--bg-neutral-default) text-(color:--fg-neutral-default)">
        <Header
          variant="sheet"
          title="위치 권한 설정 방법"
          titleId={titleId}
          onClose={onDismiss}
        />
        <p
          id={descriptionId}
          className="typography-label-r-regular m-0 -mt-2.5 px-(--spacing-padding-large) text-(color:--fg-neutral-tertiary) antialiased"
        >
          사용 중인 브라우저에서 위치 정보 접근을 허용해 주세요.
        </p>
        <div className="mt-(--spacing-gap-medium) pb-(--spacing-padding-large-plus)">
          {guides.map(({ browser, steps, image }) => (
            <details
              key={browser}
              className="group border-0 border-b border-solid border-(--border-neutral-weak) last:border-b-0"
            >
              <summary className="typography-label-r-medium flex cursor-pointer list-none items-center justify-between px-(--spacing-padding-large) py-(--spacing-padding-medium) text-(color:--fg-neutral-secondary) [&::-webkit-details-marker]:hidden">
                {browser}
                <img
                  src={chevronDown}
                  alt=""
                  className="size-6 group-open:rotate-180"
                />
              </summary>
              <div className="-mt-(--spacing-gap-small) px-(--spacing-padding-large) pb-(--spacing-padding-medium)">
                <ol className="typography-label-r-regular m-0 list-decimal pl-[1.5em] text-(color:--fg-neutral-tertiary) antialiased">
                  {steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
                {image && (
                  <div className="relative aspect-[344/116] w-full overflow-hidden">
                    <img
                      src={image}
                      alt=""
                      className="absolute -top-[0.16%] left-0 h-[222.73%] w-full"
                    />
                  </div>
                )}
              </div>
            </details>
          ))}
        </div>
      </div>
    </dialog>
  );
}
