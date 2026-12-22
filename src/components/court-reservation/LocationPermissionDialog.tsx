import { useId, useLayoutEffect, useRef } from "react";
import chevronDown from "../../../assets/icons/chevron-down.svg";
import { Header } from "@/components/Header";

const guides = [
  {
    browser: "Chrome",
    sections: [
      {
        device: "Android",
        steps: [
          "주소창 왼쪽의 사이트 정보 아이콘을 눌러주세요.",
          "권한에서 위치를 허용해 주세요.",
        ],
      },
      {
        device: "iPhone",
        steps: [
          "설정 > 개인정보 보호 및 보안 > 위치 서비스에서 Chrome을 선택해 주세요.",
          "'앱을 사용하는 동안'으로 설정해 주세요.",
        ],
      },
    ],
  },
  {
    browser: "Safari",
    sections: [
      {
        device: "iPhone",
        steps: [
          "설정 > 개인정보 보호 및 보안 > 위치 서비스에서 Safari 웹 사이트를 선택해 주세요.",
          "'앱을 사용하는 동안'으로 설정해 주세요.",
          "사이트의 위치 접근을 거부한 경우, Safari 주소창의 페이지 메뉴 > 웹사이트 설정 > 위치에서 '묻기' 또는 '허용'을 선택해 주세요.",
        ],
      },
    ],
  },
  {
    browser: "삼성 인터넷",
    sections: [
      {
        device: "Android",
        steps: [
          "메뉴에서 설정 > 사이트 및 다운로드를 눌러주세요.",
          "사이트 권한에서 위치를 허용해 주세요.",
        ],
      },
    ],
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
      className="fixed inset-0 m-0 box-border grid-cols-1 grid-rows-1 h-dvh max-h-none w-full max-w-none place-items-center overflow-hidden border-0 bg-transparent p-(--spacing-padding-large) open:grid backdrop:bg-transparent"
    >
      <div
        aria-hidden="true"
        onClick={onDismiss}
        className="absolute inset-0 bg-(--bg-layer-overlay)"
      />
      <div className="relative h-[400px] max-h-full w-full max-w-[343px] overflow-y-auto overscroll-contain rounded-(--radius-large) bg-(--bg-neutral-default) break-keep text-(color:--fg-neutral-default)">
        <Header
          variant="sheet"
          title="위치 권한 설정 방법"
          titleId={titleId}
          onClose={onDismiss}
        />
        <p
          id={descriptionId}
          className="typography-label-r-regular m-0 px-(--spacing-padding-large) text-(color:--fg-neutral-tertiary) antialiased"
        >
          사용 중인 모바일 브라우저에서 위치 정보 접근을 허용해 주세요.
        </p>
        <div className="mt-(--spacing-gap-medium) pb-(--spacing-padding-large-plus)">
          {guides.map(({ browser, sections }) => (
            <details
              key={browser}
              className="group border-0 border-b border-solid border-(--border-neutral-weak) last:border-b-0"
            >
              <summary className="typography-label-r-medium flex cursor-pointer list-none items-center justify-between px-(--spacing-padding-large) py-(--spacing-padding-medium) text-(color:--fg-neutral-secondary) group-open:pb-(--spacing-gap-micro) [&::-webkit-details-marker]:hidden">
                {browser}
                <img
                  src={chevronDown}
                  alt=""
                  className="size-6 group-open:rotate-180"
                />
              </summary>
              <div className="typography-label-r-regular grid gap-(--spacing-gap-small) px-(--spacing-padding-large) pb-(--spacing-padding-medium) text-(color:--fg-neutral-secondary) antialiased">
                {sections.map(({ device, steps }) => (
                  <div key={device}>
                    <h3 className="m-0 [font-size:inherit] font-(weight:--font-weight-medium)">
                      {device}
                    </h3>
                    <ol className="m-0 list-decimal pl-[1.5em]">
                      {steps.map((step) => (
                        <li key={step}>{step}</li>
                      ))}
                    </ol>
                  </div>
                ))}
              </div>
            </details>
          ))}
        </div>
      </div>
    </dialog>
  );
}
