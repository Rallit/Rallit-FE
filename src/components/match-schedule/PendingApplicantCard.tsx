import type { HostMatchUser } from "@/apis/hostMatches.types";
import { ProfileCard } from "@/components/ProfileCard";
import { formatExperience } from "@/features/match-detail/format";
import { GENDER_LABELS } from "@/features/match-schedule/hostMatch";
import { useSignedImage } from "@/hooks/useSignedImage";
import profilePlaceholder from "../../../assets/images/host-applicant-placeholder.png";

type PendingApplicantCardProps = {
  applicant: HostMatchUser;
  disabled: boolean;
  acceptDisabled: boolean;
  onAccept: () => void;
  onReject: () => void;
};

export function PendingApplicantCard({
  applicant,
  ...actions
}: PendingApplicantCardProps) {
  const image = useSignedImage(applicant.profileImageUrl);

  return (
    <ProfileCard
      name={applicant.nickname}
      imageSrc={image.url ?? profilePlaceholder}
      badge={GENDER_LABELS[applicant.gender]}
      details={[
        { label: "구력", value: formatExperience(applicant.experienceYears) },
        { label: "NTRP", value: applicant.ntrp.toFixed(1) },
      ]}
      actions={actions}
    />
  );
}
