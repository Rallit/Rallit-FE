const blockStyle = "max-w-full rounded-(--radius-small) bg-(--gray-50)";

export function NotificationListSkeleton({ count }: { count: number }) {
  return (
    <div role="status" className="-mx-(--unit-16)">
      <span className="sr-only">알림을 불러오는 중이에요.</span>
      <div aria-hidden="true">
        {Array.from({ length: count }, (_, index) => (
          <div
            key={index}
            className="match-card-skeleton box-border flex h-20 items-center gap-(--spacing-gap-medium) p-(--spacing-padding-large)"
          >
            <div className="size-10 shrink-0 rounded-(--radius-full) bg-(--gray-50)" />
            <div className="grid min-w-0 flex-1 gap-(--spacing-gap-small)">
              <div className={`${blockStyle} h-5 w-40`} />
              <div className={`${blockStyle} h-4 w-56`} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
