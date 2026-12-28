import type { PlayerProfile } from "@/apis/players.types";
import { ActionButton } from "@/components/ActionButton";
import { PlayerProfileCard } from "@/components/players/PlayerProfileCard";

export function MyProfileCard({ profile }: { profile: PlayerProfile }) {
  return (
    <PlayerProfileCard profile={profile} label="내 프로필">
      {/* 프로필 수정 화면은 다음 이슈에서 연결합니다. */}
      <ActionButton variant="tertiary" fullWidth>
        프로필 수정하기
      </ActionButton>
    </PlayerProfileCard>
  );
}
