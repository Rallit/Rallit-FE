import type { HostParticipant } from "@/apis/hostMatches.types";
import { ApplicantListItem } from "@/components/ApplicantListItem";
import { formatExperience } from "@/features/match-detail/format";
import { getParticipantLabel } from "@/features/match-schedule/hostMatch";
import { useSignedImage } from "@/hooks/useSignedImage";
import profilePlaceholder from "../../../assets/images/host-applicant-placeholder.png";

export function ParticipantItem({
  participant,
}: {
  participant: HostParticipant;
}) {
  const { host, user } = participant;
  const image = useSignedImage(user.profileImageUrl);

  return (
    <ApplicantListItem
      name={user.nickname}
      description={`NTRP ${user.ntrp.toFixed(1)}, ${formatExperience(user.experienceYears)}`}
      imageSrc={image.url ?? profilePlaceholder}
      badge={
        host
          ? { label: "호스트", variant: "brand" }
          : { label: getParticipantLabel(participant), variant: "neutral" }
      }
    />
  );
}
