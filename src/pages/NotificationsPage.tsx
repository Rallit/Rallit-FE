import { useLayoutEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import type {
  NotificationCategory,
  NotificationItem,
} from "@/apis/notifications.types";
import { Checkbox } from "@/components/Checkbox";
import { FilterChip } from "@/components/FilterChip";
import { Header } from "@/components/Header";
import { Notification } from "@/components/Notification";
import { MatchLoadError } from "@/components/home/MatchLoadError";
import { PageLayout } from "@/components/layout/PageLayout";
import { NotificationListSkeleton } from "@/components/notifications/NotificationListSkeleton";
import { groupNotifications } from "@/features/notifications/grouping";
import { getNotificationPath } from "@/features/notifications/navigation";
import { getSavedView, saveView } from "@/features/notifications/savedView";
import { useHorizontalMouseDrag } from "@/hooks/useHorizontalMouseDrag";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { useNotifications } from "@/hooks/useNotifications";
import { useSignedImage } from "@/hooks/useSignedImage";
import profilePlaceholder from "../../assets/images/host-applicant-placeholder.png";

type CategoryFilter = "all" | NotificationCategory;

const CATEGORY_FILTERS: { value: CategoryFilter; label: string }[] = [
  { value: "all", label: "전체보기" },
  { value: "PARTICIPATING", label: "참가 매치" },
  { value: "HOSTING", label: "내가 연 매치" },
  { value: "RECOMMENDED", label: "추천 매치" },
];

type NotificationListItemProps = {
  item: NotificationItem;
  timeLabel: string;
  onClick: () => void;
};

function NotificationListItem({
  item,
  timeLabel,
  onClick,
}: NotificationListItemProps) {
  const image = useSignedImage(item.profileImageUrl);

  return (
    <Notification
      title={item.title}
      description={item.body}
      time={timeLabel}
      imageSrc={image.url ?? profilePlaceholder}
      isNew={!item.read}
      onClick={onClick}
    />
  );
}

// 480px보다 넓으면 창이 아니라 PageLayout이 스크롤됩니다.
function getScroller() {
  return window.matchMedia("(width > 480px)").matches
    ? document.querySelector(".page-layout")
    : document.scrollingElement;
}

export default function NotificationsPage() {
  const navigate = useNavigate();
  const { key: locationKey } = useLocation();
  const mouseDrag = useHorizontalMouseDrag();
  const [saved] = useState(() => getSavedView(locationKey));
  const [category, setCategory] = useState<CategoryFilter>(
    saved?.list.query.category ?? "all",
  );
  const [unreadOnly, setUnreadOnly] = useState(
    saved?.list.query.unreadOnly ?? false,
  );
  const { state, items, now, hasNext, status, loadMore, markAsRead } =
    useNotifications(
      {
        category: category === "all" ? undefined : category,
        unreadOnly,
      },
      saved?.list,
    );
  const autoLoad = status === "success" && hasNext;
  const sentinel = useInfiniteScroll(autoLoad, loadMore);

  const groups = groupNotifications(
    items.filter((item) => !unreadOnly || !item.read),
    now,
  );
  const isEmpty =
    groups.length === 0 &&
    !hasNext &&
    (status === "success" || status === "refreshing");

  useLayoutEffect(() => {
    if (saved) getScroller()?.scrollTo(0, saved.scrollTop);
  }, [saved]);

  const goBack = () => {
    const historyIndex = (window.history.state as { idx?: number } | null)?.idx;
    if (historyIndex) void navigate(-1);
    else void navigate("/");
  };

  // 읽음 저장을 기다리지 않고 이동합니다.
  const openNotification = (item: NotificationItem) => {
    void markAsRead(item);
    const path = getNotificationPath(item);
    if (!path) return;

    saveView({
      locationKey,
      list: state,
      scrollTop: getScroller()?.scrollTop ?? 0,
    });
    void navigate(path);
  };

  return (
    <PageLayout
      header={<Header variant="subpage" title="알림" onBack={goBack} />}
    >
      <div className="sticky top-[calc(3.5rem+env(safe-area-inset-top,0px))] z-2 -mx-(--unit-16) bg-(--bg-neutral-default)">
        <div
          role="group"
          aria-label="알림 분류"
          {...mouseDrag}
          className="flex gap-(--spacing-gap-small) overflow-x-auto px-(--unit-16) py-(--spacing-padding-medium) scrollbar-none select-none"
        >
          {CATEGORY_FILTERS.map(({ value, label }) => (
            <FilterChip
              key={value}
              label={label}
              selected={category === value}
              onClick={() => setCategory(value)}
            />
          ))}
        </div>
      </div>
      <div className="flex justify-end">
        <label className="typography-label-r-medium flex cursor-pointer items-center gap-(--spacing-gap-micro) text-(color:--fg-neutral-secondary)">
          <Checkbox
            checked={unreadOnly}
            onChange={(event) => setUnreadOnly(event.currentTarget.checked)}
          />
          읽지않음
        </label>
      </div>
      {isEmpty && (
        <p
          role="status"
          className="typography-body-regular m-0 pt-[184px] text-center text-(color:--fg-neutral-tertiary)"
        >
          도착한 알림이 없어요.
        </p>
      )}
      <div className="mt-(--spacing-padding-medium) grid grid-cols-1 gap-8 pb-8">
        {groups.map((group) => (
          <section
            key={group.section}
            aria-labelledby={`notification-section-${group.section}`}
            className="grid grid-cols-1 gap-(--spacing-gap-small)"
          >
            <h2
              id={`notification-section-${group.section}`}
              className="typography-label-r-regular m-0 text-(color:--fg-neutral-tertiary)"
            >
              {group.label}
            </h2>
            <ul className="-mx-(--unit-16) my-0 list-none p-0">
              {group.items.map((item) => (
                <li key={item.notificationId}>
                  <NotificationListItem
                    item={item}
                    timeLabel={item.timeLabel}
                    onClick={() => openNotification(item)}
                  />
                </li>
              ))}
            </ul>
          </section>
        ))}
        {status === "loading" && (
          <NotificationListSkeleton count={groups.length === 0 ? 5 : 1} />
        )}
        {status === "error" && (
          <MatchLoadError
            message="알림을 불러오지 못했어요."
            onRetry={loadMore}
          />
        )}
        {autoLoad && <div ref={sentinel} aria-hidden="true" className="h-px" />}
      </div>
    </PageLayout>
  );
}
