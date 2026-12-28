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

export type PlayerProfile = RecentPlayer &
  Pick<OnboardingProfile, "gender" | "ageGroup" | "preferredMatchTypes"> & {
    recentMatchDate: string | null;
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
