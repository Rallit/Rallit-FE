import { MatchLoadError } from "@/components/home/MatchLoadError";
import { MyProfileCard } from "@/components/my/MyProfileCard";
import { useMyProfile } from "@/hooks/useMyProfile";

export default function MyPage({ userId }: { userId: number }) {
  const { state, retry } = useMyProfile(userId);

  return (
    <div className="pt-5 pb-6">
      {state.status === "loading" && (
        <p role="status" className="sr-only">
          프로필을 불러오는 중이에요.
        </p>
      )}
      {state.status === "error" && (
        <MatchLoadError message="프로필을 불러오지 못했어요." onRetry={retry} />
      )}
      {state.status === "success" && <MyProfileCard profile={state.profile} />}
    </div>
  );
}
