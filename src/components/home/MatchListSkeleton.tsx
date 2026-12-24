const blockStyle = "max-w-full bg-(--gray-50)";

function MatchCardSkeleton() {
  return (
    <div className="match-card-skeleton box-border grid grid-cols-[112px_minmax(0,1fr)] gap-(--spacing-gap-medium) rounded-(--radius-large) bg-(--bg-neutral-default) p-(--spacing-padding-small)">
      <div className="h-28 rounded-(--radius-small) bg-(--gray-50)" />
      <div className="flex min-w-0 flex-col justify-between">
        <div className="grid gap-(--spacing-gap-medium)">
          <div className="flex gap-(--spacing-gap-micro)">
            <div
              className={`${blockStyle} h-6 w-17 rounded-(--radius-small)`}
            />
            <div
              className={`${blockStyle} h-6 w-12 rounded-(--radius-small)`}
            />
          </div>
          <div className="grid gap-(--spacing-gap-micro)">
            <div
              className={`${blockStyle} h-5 w-27.5 rounded-(--radius-medium)`}
            />
            <div
              className={`${blockStyle} h-4 w-38.5 rounded-(--radius-small)`}
            />
          </div>
        </div>
        <div className={`${blockStyle} h-4 w-39 rounded-(--radius-small)`} />
      </div>
    </div>
  );
}

export function MatchListSkeleton({ label }: { label: string }) {
  return (
    <div role="status">
      <span className="sr-only">{label}</span>
      <div
        aria-hidden="true"
        className="flex flex-col gap-(--spacing-gap-small)"
      >
        <MatchCardSkeleton />
        <MatchCardSkeleton />
        <MatchCardSkeleton />
      </div>
    </div>
  );
}
