import { useState } from "react";
import type { CourtPlace } from "@/apis/courts.types";
import { ActionButton } from "@/components/ActionButton";
import { BottomSheet } from "@/components/BottomSheet";
import { SearchField } from "@/components/SearchField";
import { TextButton } from "@/components/TextButton";
import { useCourtSearch } from "@/hooks/useCourtSearch";
import { authMode } from "@/platform/authConfig.web";
import { CourtListItem } from "./CourtListItem";
import { LocationPermissionDialog } from "./LocationPermissionDialog";

type CourtSearchSheetProps = {
  id: string;
  initialKeyword?: string;
  open: boolean;
  onSelect: (court: CourtPlace) => void;
  onDismiss: () => void;
};

const messageStyle =
  "typography-body-regular m-0 px-(--spacing-padding-large) pt-(--spacing-padding-large) text-center text-(color:--fg-neutral-secondary)";

export function CourtSearchSheet({
  id,
  initialKeyword,
  open,
  onSelect,
  onDismiss,
}: CourtSearchSheetProps) {
  return (
    <BottomSheet
      id={id}
      title="코트 찾기"
      open={open}
      onDismiss={onDismiss}
      backdrop="overlay"
      className="h-[640px] overflow-hidden"
    >
      {(dismiss) =>
        open && (
          <CourtSearchContent
            initialKeyword={initialKeyword}
            onSelect={(court) => dismiss(() => onSelect(court))}
          />
        )
      }
    </BottomSheet>
  );
}

function CourtSearchContent({
  initialKeyword,
  onSelect,
}: Pick<CourtSearchSheetProps, "initialKeyword" | "onSelect">) {
  const [showGuide, setShowGuide] = useState(false);
  const { keyword, changeKeyword, items, status, isNearby, hasNext, loadPage } =
    useCourtSearch(initialKeyword);
  const locationMessage =
    "현재 위치를 확인할 수 없습니다. 코트 이름으로 검색해 주세요.";
  const messages = {
    locating: "현재 위치를 확인하고 있습니다.",
    denied: "위치 권한이 꺼져 있어요.",
    unsupported: locationMessage,
    unavailable: locationMessage,
    loading: items.length
      ? "코트를 더 불러오고 있습니다."
      : "코트를 검색하고 있습니다.",
    success: items.length ? null : "검색 결과가 없습니다.",
    error: items.length
      ? "다음 검색 결과를 불러오지 못했습니다."
      : "코트를 검색하지 못했습니다.",
  };
  const message = messages[status];

  return (
    <>
      <div className="px-(--spacing-padding-large) pt-(--spacing-gap-medium)">
        <SearchField
          aria-label="코트 검색"
          placeholder="코트 이름으로 검색"
          value={keyword}
          onValueChange={changeKeyword}
        />
      </div>
      <div className="mt-(--spacing-gap-medium) min-h-0 flex-1 overflow-y-auto overscroll-y-contain">
        {(isNearby || status === "denied") && (
          <h3 className="typography-headline-bold m-0 px-(--spacing-padding-large) py-(--spacing-padding-medium)">
            근처에 있는 코트
          </h3>
        )}
        {import.meta.env.DEV && authMode === "mock" && isNearby && (
          <p className="typography-label-r-regular m-0 px-(--spacing-padding-large) text-(color:--fg-neutral-tertiary)">
            테스트용 코트 (위치 무관)
          </p>
        )}
        <ul className="m-0 list-none p-0">
          {items.map((court) => (
            <li key={court.kakaoPlaceId}>
              <CourtListItem court={court} onSelect={() => onSelect(court)} />
            </li>
          ))}
        </ul>
        <div role="status">
          {status === "denied" ? (
            <div className="flex h-[320px] flex-col items-center justify-center gap-(--spacing-gap-medium)">
              <p className="typography-body-regular m-0 text-(color:--fg-neutral-tertiary)">
                {message}
              </p>
              <ActionButton
                variant="tertiary"
                size="S"
                aria-haspopup="dialog"
                onClick={(event) => {
                  event.currentTarget.focus();
                  setShowGuide(true);
                }}
              >
                켜는 법 확인하기
              </ActionButton>
            </div>
          ) : (
            message && <p className={messageStyle}>{message}</p>
          )}
        </div>
        {(status === "error" || (status === "success" && hasNext)) && (
          <div className="flex justify-center">
            <TextButton
              label={status === "error" ? "다시 시도" : "더 보기"}
              onClick={loadPage}
            />
          </div>
        )}
      </div>
      {showGuide && (
        <LocationPermissionDialog onDismiss={() => setShowGuide(false)} />
      )}
    </>
  );
}
