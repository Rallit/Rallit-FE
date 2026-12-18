export type MatchPreferences = {
  sameGenderOnly: boolean;
  preferredMatchTypes: ("SINGLES" | "RALLY" | "DOUBLES" | "MIXED_DOUBLES")[];
  activityAreaCodes: string[];
  preferredTimeSlots: (
    | "WEEKDAY_MORNING"
    | "WEEKDAY_AFTERNOON"
    | "WEEKEND_MORNING"
    | "WEEKEND_AFTERNOON"
  )[];
};
export type OnboardingProfile = {
  gender: "MALE" | "FEMALE";
  ageGroup:
    | "TEENS"
    | "TWENTIES"
    | "THIRTIES"
    | "FORTIES"
    | "FIFTIES"
    | "SIXTIES_OR_OLDER";
  tennisStartedOn: string;
  ntrp: "1.0" | "1.5" | "2.0" | "2.5" | "3.0" | "3.5" | "4.0+";
} & MatchPreferences;

export type OnboardingRequest = Omit<
  OnboardingProfile,
  keyof MatchPreferences
> & { nickname: string };
