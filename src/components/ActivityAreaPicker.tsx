import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type MouseEvent,
} from "react";
import { getActivityAreas, type ActivityArea } from "@/apis/locations";
import { BottomCTA } from "@/components/BottomCTA";
import { CascadingMenu } from "@/components/CascadingMenu";
import { BottomSheet } from "@/components/BottomSheet";
import { FilterChip } from "@/components/FilterChip";
import { MatchLoadError } from "@/components/home/MatchLoadError";
import { LNB } from "@/components/LNB";
import { Select } from "@/components/Select";
import { SelectionChip } from "@/components/SelectionChip";
import type { FavoriteStatus } from "@/hooks/useFavoriteAreas";

type ActivityAreaPickerProps = {
  title: string;
  maxAreas: number;
  backdrop?: ComponentProps<typeof BottomSheet>["backdrop"];
  value: ActivityArea[];
  onChange: (value: ActivityArea[]) => void;
  confirmLabel?: string;
  /** true이면 지역을 모두 지운 상태로도 확인할 수 있다. */
  allowEmpty?: boolean;
  /** 전달하면 즐겨찾기 탭과 전체 탭으로 나눠 보여 준다. */
  favorites?: {
    ids: readonly string[];
    status: FavoriteStatus;
    /** 추가나 해제에 실패했을 때의 안내 문구 */
    message: string | null;
    onToggle: (id: string) => void;
    /** 시트를 열거나 닫을 때 호출한다. */
    onOpen: () => void;
    onClose: () => void;
    onRetry: () => void;
  };
} & (
  | { label: string; chip?: never }
  /** 전달하면 입력란 대신 필터 칩으로 시트를 연다. */
  | {
      label?: never;
      chip: Pick<
        ComponentProps<typeof FilterChip>,
        "label" | "selected" | "disabled" | "className"
      >;
    }
);

const tabs = [
  { value: "favorites", label: "즐겨찾기" },
  { value: "all", label: "전체" },
] as const;

type AreaList =
  | { status: "idle" | "loading" | "error" }
  | { status: "ready"; areas: ActivityArea[] };

export function ActivityAreaPicker({
  label,
  title,
  maxAreas,
  backdrop,
  value,
  onChange,
  confirmLabel = "등록",
  allowEmpty = false,
  favorites,
  chip,
}: ActivityAreaPickerProps) {
  const dialogId = useId();
  const draftChips = useRef<HTMLDivElement>(null);
  const fallbackFocus = useRef<HTMLButtonElement>(null);
  const removedChipIndex = useRef<number | null>(null);
  const areaPanel = useRef<HTMLDivElement>(null);
  const removedFavoriteIndex = useRef<number | null>(null);
  const request = useRef<AbortController | null>(null);
  const [list, setList] = useState<AreaList>({ status: "idle" });
  const [draft, setDraft] = useState<ActivityArea[] | null>(null);
  const [tab, setTab] = useState<(typeof tabs)[number]["value"]>("favorites");

  useEffect(() => () => request.current?.abort(), []);

  useLayoutEffect(() => {
    const index = removedChipIndex.current;
    if (index === null) return;
    removedChipIndex.current = null;
    if (document.activeElement !== document.body) return;

    const buttons = draftChips.current?.querySelectorAll("button");
    (
      buttons?.[index] ??
      buttons?.[index - 1] ??
      fallbackFocus.current
    )?.focus();
  }, [draft]);

  const favoriteIds = favorites?.ids;
  // 즐겨찾기 탭에서 해제한 행은 사라지므로, 남은 별 버튼이나 탭으로 포커스를 옮긴다.
  useLayoutEffect(() => {
    const index = removedFavoriteIndex.current;
    if (index === null) return;
    removedFavoriteIndex.current = null;

    const stars =
      areaPanel.current?.querySelectorAll<HTMLElement>("[data-favorite]");
    const target = stars?.length
      ? stars[Math.min(index, stars.length - 1)]
      : document.getElementById(`${dialogId}-tab-favorites`);
    target?.focus();
  }, [favoriteIds, dialogId]);

  async function loadAreas() {
    if (request.current) return;

    const controller = new AbortController();
    request.current = controller;
    setList({ status: "loading" });
    try {
      const areas = await getActivityAreas(controller.signal);
      if (!controller.signal.aborted) {
        setList({
          status: "ready",
          areas: [...areas].sort((a, b) =>
            a.label.localeCompare(b.label, "ko"),
          ),
        });
      }
    } catch {
      if (!controller.signal.aborted) setList({ status: "error" });
    } finally {
      if (request.current === controller) request.current = null;
    }
  }

  function open(event: MouseEvent<HTMLButtonElement>) {
    event.currentTarget.focus();
    setDraft(value);
    setTab("favorites");
    favorites?.onOpen();
    if (list.status === "idle" || list.status === "error") void loadAreas();
  }

  function close() {
    favorites?.onClose();
    setDraft(null);
  }

  function removeArea(id: string) {
    setDraft(
      (selection) => selection?.filter((area) => area.id !== id) ?? null,
    );
  }

  function toggleArea(id: string) {
    if (!draft || list.status !== "ready") return;
    if (draft.some((area) => area.id === id)) {
      removeArea(id);
      return;
    }
    if (draft.length >= maxAreas) return;

    const area = list.areas.find((item) => item.id === id);
    if (area) setDraft([...draft, area]);
  }

  return (
    <div className={chip ? "contents" : "grid gap-(--spacing-gap-medium)"}>
      {chip ? (
        <FilterChip
          {...chip}
          aria-haspopup="dialog"
          aria-controls={dialogId}
          aria-expanded={draft !== null}
          onClick={open}
        />
      ) : (
        <>
          <p className="typography-label-r-medium m-0 text-(color:--fg-neutral-secondary)">
            {label}
          </p>
          <Select
            chips={value}
            chipTrigger="dropdown"
            onRemove={(id) => onChange(value.filter((area) => area.id !== id))}
            aria-label={`${label} 선택`}
            aria-haspopup="dialog"
            aria-controls={dialogId}
            aria-expanded={draft !== null}
            onClick={open}
          />
        </>
      )}
      <BottomSheet
        id={dialogId}
        title={title}
        open={draft !== null}
        onDismiss={close}
        backdrop={backdrop}
        className="h-[639px] overflow-hidden"
      >
        {(dismiss) => {
          if (!draft) return null;
          const showFavorites = favorites !== undefined && tab === "favorites";
          const areas =
            list.status !== "ready"
              ? []
              : showFavorites
                ? list.areas.filter((area) => favorites.ids.includes(area.id))
                : list.areas;
          const favoritesReady = favorites?.status === "ready";
          // 즐겨찾기 탭은 즐겨찾기를 불러온 뒤에 목록을 보여 준다.
          const waitingFavorites = showFavorites && !favoritesReady;
          const noFavorites =
            showFavorites &&
            favoritesReady &&
            list.status === "ready" &&
            areas.length === 0;
          // 시안대로 즐겨찾기가 비어 있고 고른 지역도 없으면 개수 영역을 숨긴다.
          const hideSelection = noFavorites && draft.length === 0;
          const confirmAction = {
            children: confirmLabel,
            disabled:
              !allowEmpty && (list.status !== "ready" || draft.length === 0),
            onClick: () => dismiss(() => onChange(draft)),
          };
          return (
            <>
              {favorites && (
                <LNB
                  label="지역 목록"
                  idPrefix={dialogId}
                  items={tabs}
                  value={tab}
                  onChange={setTab}
                />
              )}
              <div
                // 탭을 바꾸면 목록을 맨 위부터 보여 준다.
                key={tab}
                ref={areaPanel}
                {...(favorites && {
                  id: `${dialogId}-panel`,
                  role: "tabpanel",
                  "aria-labelledby": `${dialogId}-tab-${tab}`,
                })}
                className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain scrollbar-none"
              >
                {waitingFavorites &&
                  (favorites.status === "error" ? (
                    <div className="flex h-full flex-col justify-center px-(--spacing-padding-large)">
                      <MatchLoadError
                        message="즐겨찾기를 불러오지 못했어요."
                        onRetry={favorites.onRetry}
                      />
                    </div>
                  ) : (
                    <p
                      role="status"
                      className="typography-body-regular m-0 p-(--spacing-padding-large)"
                    >
                      즐겨찾기를 불러오는 중이에요.
                    </p>
                  ))}
                {noFavorites && (
                  <p className="typography-body-regular m-0 grid h-full place-content-center px-(--spacing-padding-large) text-center text-(color:--fg-neutral-tertiary)">
                    등록된 지역이 없어요.
                    <br />
                    주로 찾는 지역을 추가해보세요.
                  </p>
                )}
                {!waitingFavorites &&
                  list.status === "ready" &&
                  !noFavorites && (
                    <CascadingMenu
                      options={areas}
                      selectedIds={draft.map((area) => area.id)}
                      onToggle={toggleArea}
                      // 즐겨찾기를 불러오지 못한 동안에는 별 없이 지역만 고른다.
                      favorites={
                        favoritesReady && favorites
                          ? {
                              ids: favorites.ids,
                              onToggle: (id) => {
                                if (showFavorites) {
                                  removedFavoriteIndex.current =
                                    areas.findIndex((area) => area.id === id);
                                }
                                favorites.onToggle(id);
                              },
                            }
                          : undefined
                      }
                    />
                  )}
                {!waitingFavorites && list.status === "loading" && (
                  <p
                    role="status"
                    className="typography-body-regular m-0 p-(--spacing-padding-large)"
                  >
                    지역을 불러오는 중이에요.
                  </p>
                )}
                {!waitingFavorites && list.status === "error" && (
                  <div className="p-(--spacing-padding-large)">
                    <p role="alert" className="typography-body-regular mt-0">
                      지역을 불러오지 못했어요.
                    </p>
                    <button type="button" onClick={loadAreas}>
                      다시 시도
                    </button>
                  </div>
                )}
              </div>
              {favorites && (
                <p
                  role="status"
                  className={`typography-caption-r-regular m-0 shrink-0 text-(color:--fg-neutral-tertiary) ${favorites.message ? "px-(--spacing-padding-large) py-(--spacing-padding-small)" : ""}`}
                >
                  {favorites.message}
                </p>
              )}
              <div
                className={`shrink-0 ${hideSelection ? "" : "border-x-0 border-t border-b-0 border-solid border-(--border-neutral-weak)"}`}
              >
                <div
                  className={
                    hideSelection
                      ? "hidden"
                      : "grid gap-(--spacing-gap-micro) px-(--spacing-padding-large) py-(--spacing-padding-small)"
                  }
                >
                  <p
                    role="status"
                    className="typography-caption-r-medium m-0 text-(color:--fg-neutral-tertiary)"
                  >
                    {draft.length}/{maxAreas}
                  </p>
                  {draft.length > 0 && (
                    <div
                      ref={draftChips}
                      className="flex flex-wrap gap-(--spacing-gap-micro)"
                    >
                      {draft.map(({ id, label }, index) => (
                        <SelectionChip
                          key={id}
                          label={label}
                          onRemove={(event) => {
                            if (
                              document.activeElement === event.currentTarget
                            ) {
                              removedChipIndex.current = index;
                            }
                            removeArea(id);
                          }}
                        />
                      ))}
                    </div>
                  )}
                </div>
                <div className="py-(--spacing-padding-small)">
                  {chip ? (
                    // 필터로 열면 시안대로 버튼 하나만 둔다. 지역은 칩의 X로 지운다.
                    <BottomCTA
                      primaryAction={{ ...confirmAction, ref: fallbackFocus }}
                    />
                  ) : (
                    <BottomCTA
                      layout="horizontal"
                      primaryAction={confirmAction}
                      secondaryAction={{
                        variant: "tertiary",
                        children: "초기화",
                        ref: fallbackFocus,
                        onClick: () => {
                          setDraft([]);
                        },
                      }}
                    />
                  )}
                </div>
              </div>
            </>
          );
        }}
      </BottomSheet>
    </div>
  );
}
