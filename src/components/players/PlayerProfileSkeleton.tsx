export function PlayerProfileSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">프로필을 불러오는 중이에요.</span>
      <div
        aria-hidden="true"
        className="match-card-skeleton h-[284px] rounded-(--radius-large) bg-(--bg-neutral-default)"
      />
    </div>
  );
}
