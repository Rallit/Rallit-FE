import type { ReactNode } from "react";
import type { PlayerProfile } from "@/apis/players.types";
import { Badge } from "@/components/Badge";
import { Divider } from "@/components/Divider";
import { Profile } from "@/components/Profile";
import {
  formatActivityAreas,
  formatPreferredMatchTypes,
  formatPreferredTimes,
  formatRecentMatch,
} from "@/features/my/format";
import {
  formatPlayerProfile,
  formatPlayerSkill,
} from "@/features/players/proposal";
import { useSignedImage } from "@/hooks/useSignedImage";
import clockIcon from "../../../assets/icons/clock-16.svg";
import dashedLine from "../../../assets/icons/dashed-line.svg";
import locationIcon from "../../../assets/icons/location.svg";
import tennisIcon from "../../../assets/icons/tennis-16.svg";
import profilePlaceholder from "../../../assets/images/host-applicant-placeholder.png";

type PlayerProfileCardProps = {
  profile: PlayerProfile;
  label: string;
  headerAction?: ReactNode;
  children?: ReactNode;
};

export function PlayerProfileCard({
  profile,
  label,
  headerAction,
  children,
}: PlayerProfileCardProps) {
  const image = useSignedImage(profile.profileImageUrl);
  const preferences = [
    { icon: clockIcon, text: formatPreferredTimes(profile.preferredTimeSlots) },
    { icon: locationIcon, text: formatActivityAreas(profile.activityAreas) },
    {
      icon: tennisIcon,
      text: formatPreferredMatchTypes(profile.preferredMatchTypes),
    },
  ];

  return (
    <section
      aria-label={label}
      className="flex flex-col gap-(--spacing-gap-medium) rounded-(--radius-large) bg-(--bg-neutral-default) p-(--spacing-padding-large)"
    >
      <div className="flex items-center gap-(--spacing-gap-medium)">
        <Profile
          src={image.url ?? profilePlaceholder}
          size="M"
          onError={image.handleError}
        />
        <div className="flex min-w-0 flex-1 flex-col gap-(--spacing-gap-micro)">
          <div className="flex flex-wrap items-center gap-x-(--spacing-gap-small) gap-y-(--spacing-gap-micro)">
            <h2 className="typography-heading-bold m-0 min-w-0 wrap-anywhere text-(color:--fg-neutral-default)">
              {profile.nickname}
            </h2>
            {profile.rankBadge && (
              <Badge fitContent>
                {Number(profile.rankBadge.month.slice(5))}월{" "}
                {profile.rankBadge.rank}위
              </Badge>
            )}
          </div>
          <p className="typography-label-r-medium m-0 flex flex-wrap items-center gap-x-(--spacing-gap-small) text-(color:--fg-neutral-secondary)">
            <span>{formatPlayerSkill(profile)}</span>
            <Divider orientation="vertical" length={16} />
            <span>{formatPlayerProfile(profile)}</span>
          </p>
        </div>
        {headerAction}
      </div>

      <div className="flex justify-center overflow-hidden py-1.5">
        <img
          src={dashedLine}
          alt=""
          width={300}
          height={1}
          className="-mt-px block shrink-0"
        />
      </div>

      <div className="flex flex-col gap-4">
        <div className="typography-label-r-regular flex flex-col gap-(--spacing-gap-micro) text-(color:--fg-neutral-secondary)">
          <p className="m-0">
            최근 매치: {formatRecentMatch(profile.recentMatchDate)}
          </p>
          <ul className="m-0 flex list-none flex-col gap-(--spacing-gap-micro) p-0">
            {preferences.map(({ icon, text }) => (
              <li
                key={icon}
                className="flex items-start gap-(--spacing-gap-micro)"
              >
                <img
                  src={icon}
                  alt=""
                  width={16}
                  height={16}
                  className="mt-0.5 block shrink-0"
                />
                <span className="min-w-0">{text}</span>
              </li>
            ))}
          </ul>
        </div>
        {children}
      </div>
    </section>
  );
}
