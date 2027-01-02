import { MatchLoadError } from "@/components/home/MatchLoadError";
import { MyProfileCard } from "@/components/my/MyProfileCard";
import { PastMatchesCard } from "@/components/my/PastMatchesCard";
import { PlayerProfileSkeleton } from "@/components/players/PlayerProfileSkeleton";
import { usePlayerProfile } from "@/hooks/usePlayerProfile";

export default function MyPage({ userId }: { userId: number }) {
  const { state, retry } = usePlayerProfile(userId);

  return (
    <div className="grid grid-cols-1 gap-(--spacing-gap-medium) pt-5 pb-6">
      {state.status === "loading" && <PlayerProfileSkeleton />}
      {state.status === "error" && (
        <MatchLoadError message="프로필을 불러오지 못했어요." onRetry={retry} />
      )}
      {state.status === "success" && <MyProfileCard profile={state.profile} />}
      <PastMatchesCard />
    </div>
  );
}
