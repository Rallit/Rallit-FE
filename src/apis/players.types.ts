import type { OnboardingProfile } from "@/apis/onboarding.types";

export type Player = {
  userId: number;
  nickname: string;
  profileImageUrl: string | null;
  experienceYears: number | null;
  ntrp: OnboardingProfile["ntrp"];
  activityAreas: { code: string; name: string }[];
  preferredTimeSlots: OnboardingProfile["preferredTimeSlots"];
};

export type RecentPlayer = Player & {
  proposalAvailable: boolean;
};

// 순위와 포인트, 승률, 연승은 모두 이번 달 기준입니다.
export type FavoritePlayer = Pick<
  Player,
  "userId" | "nickname" | "profileImageUrl"
> & {
  // 이번 달 순위가 없으면 null입니다.
  rank: number | null;
  rankChange: number | null;
  points: number;
  // 승과 패가 없으면 null입니다.
  winRate: number | null;
  winStreak: number;
};

export type PlayerProfile = RecentPlayer &
  Pick<OnboardingProfile, "gender" | "ageGroup" | "preferredMatchTypes"> & {
    recentMatchDate: string | null;
    // 지난달 순위입니다. month는 "2026-12" 형식이고, 순위가 없으면 null입니다.
    rankBadge: { month: string; rank: number } | null;
    // 나와 겨룬 전적입니다. 내 프로필이거나 겨룬 매치가 없으면 null입니다.
    headToHead: { myWins: number; draws: number; myLosses: number } | null;
    // 내 프로필이면 언제나 false입니다.
    favorite: boolean;
  };

export type PlayerFilter = {
  minNtrp?: number;
  maxNtrp?: number;
  areaCodes?: string[];
  timeSlots?: OnboardingProfile["preferredTimeSlots"];
};

export type PlayerListPage = {
  items: Player[];
  page: number;
  size: number;
  hasNext: boolean;
  totalElements: number;
};
