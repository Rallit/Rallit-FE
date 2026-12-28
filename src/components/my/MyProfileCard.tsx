import type { PlayerProfile } from "@/apis/players.types";
import { ActionButton } from "@/components/ActionButton";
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

export function MyProfileCard({ profile }: { profile: PlayerProfile }) {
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
      aria-label="내 프로필"
      className="flex flex-col gap-(--spacing-gap-medium) rounded-(--radius-large) bg-(--bg-neutral-default) p-(--spacing-padding-large)"
    >
      <div className="flex items-center gap-(--spacing-gap-medium)">
        <Profile
          src={image.url ?? profilePlaceholder}
          size="M"
          onError={image.handleError}
        />
        <div className="flex min-w-0 flex-col gap-(--spacing-gap-micro)">
          <div className="flex items-center gap-(--spacing-gap-small)">
            <h2 className="typography-heading-bold m-0 min-w-0 truncate text-(color:--fg-neutral-default)">
              {profile.nickname}
            </h2>
            {/* 랭킹 API가 없어 시안의 값을 임시로 보여줍니다. main 배포 전에 교체합니다. */}
            <Badge fitContent>10월 3위</Badge>
          </div>
          <p className="typography-label-r-medium m-0 flex flex-wrap items-center gap-x-(--spacing-gap-small) text-(color:--fg-neutral-secondary)">
            <span>{formatPlayerSkill(profile)}</span>
            <Divider orientation="vertical" length={16} />
            <span>{formatPlayerProfile(profile)}</span>
          </p>
        </div>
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
        {/* 프로필 수정 화면은 다음 이슈에서 연결합니다. */}
        <ActionButton variant="tertiary" fullWidth>
          프로필 수정하기
        </ActionButton>
      </div>
    </section>
  );
}
