import type { ReceivedProposal } from "@/apis/proposals.types";
import { Badge } from "@/components/Badge";
import { Divider } from "@/components/Divider";
import { Profile } from "@/components/Profile";
import {
  formatGenderedMatchTypes,
  formatMatchStartWithPeriod,
  formatPrice,
} from "@/features/match-detail/format";
import { formatReplyTimeLeft } from "@/features/players/proposal";
import { useSignedImage } from "@/hooks/useSignedImage";
import locationIcon from "../../../assets/icons/location.svg";
import profilePlaceholder from "../../../assets/images/host-applicant-placeholder.png";

const MAX_PHOTOS = 2;

function ParticipantPhoto({ path }: { path: string | null }) {
  const image = useSignedImage(path);

  return (
    <Profile
      src={image.url ?? profilePlaceholder}
      size="XS"
      onError={image.handleError}
      className="border-(--border-brand-focus)!"
    />
  );
}

type ReceivedProposalCardProps = {
  proposal: ReceivedProposal;
  now: number;
};

export function ReceivedProposalCard({
  proposal: { proposer, match, message, participants, replyDueAt },
  now,
}: ReceivedProposalCardProps) {
  const image = useSignedImage(proposer.profileImageUrl);
  const timeLeft = formatReplyTimeLeft(replyDueAt, now);
  const hiddenCount = participants.length - MAX_PHOTOS;

  return (
    <article className="grid grid-cols-1 gap-(--spacing-gap-large) rounded-(--radius-large) bg-(--bg-neutral-default) p-(--spacing-padding-large)">
      <div className="flex items-start justify-between gap-(--spacing-gap-small)">
        <div className="flex min-w-0 items-center gap-(--spacing-gap-medium)">
          <Profile
            src={image.url ?? profilePlaceholder}
            size="S"
            onError={image.handleError}
          />
          <div className="min-w-0">
            <h2 className="typography-label-r-bold m-0 truncate text-(color:--fg-neutral-secondary)">
              {proposer.nickname}
            </h2>
            <p className="typography-caption-r-medium m-0 text-(color:--fg-neutral-tertiary)">
              {formatMatchStartWithPeriod(match.startsAt)}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-(--spacing-gap-small)">
          <span
            className={`typography-label-r-regular ${timeLeft.urgent ? "text-(color:--fg-accent-assistive)" : "text-(color:--fg-accent-default)"}`}
          >
            {timeLeft.label}
          </span>
          {match.ranked && (
            <Badge variant="blue" fitContent>
              랭킹
            </Badge>
          )}
        </div>
      </div>

      {message && (
        <p className="typography-label-r-regular m-0 wrap-anywhere text-(color:--fg-neutral-default)">
          {message}
        </p>
      )}

      <div className="typography-label-r-regular flex items-center justify-between gap-(--spacing-gap-micro) whitespace-nowrap text-(color:--fg-neutral-tertiary)">
        <span className="flex min-w-0 items-center gap-(--spacing-gap-micro)">
          <img src={locationIcon} alt="" className="block shrink-0" />
          <span className="truncate">{match.courtName}</span>
        </span>
        <Divider orientation="vertical" length={16} className="h-3!" />
        <span>{formatGenderedMatchTypes(match)}</span>
        <Divider orientation="vertical" length={16} className="h-3!" />
        <span>1인 {formatPrice(match.participationFee)}</span>
        <Divider orientation="vertical" length={16} className="h-3!" />
        <span className="flex items-center gap-(--spacing-gap-micro)">
          <span className="sr-only">참가자 {participants.length}명</span>
          <span aria-hidden="true" className="flex -space-x-2">
            {participants.slice(0, MAX_PHOTOS).map((participant) => (
              <ParticipantPhoto
                key={participant.userId}
                path={participant.profileImageUrl}
              />
            ))}
          </span>
          {hiddenCount > 0 && <span aria-hidden="true">+{hiddenCount}</span>}
        </span>
      </div>
    </article>
  );
}
