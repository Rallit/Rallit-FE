import type { ApplicationDetail } from "@/apis/applications.types";
import { IconButton } from "@/components/IconButton";
import { SummaryBox } from "@/components/SummaryBox";
import {
  formatMatchDate,
  formatMatchTypes,
  formatTimeRange,
} from "@/features/match-detail/format";
import forwardIcon from "../../../assets/icons/forward-subtle.svg";

type ApplicationMatchInfoProps = {
  match: ApplicationDetail["match"];
  // 매치 상세를 볼 수 없으면 넘기지 않는다.
  onOpen?: () => void;
};

export function ApplicationMatchInfo({
  match,
  onOpen,
}: ApplicationMatchInfoProps) {
  return (
    <section className="grid gap-(--spacing-gap-medium)">
      <div className="flex items-center gap-(--spacing-gap-micro)">
        <h3 className="typography-headline-bold m-0">매치 정보</h3>
        {onOpen && (
          <IconButton
            aria-label="매치 상세 보기"
            icon={forwardIcon}
            iconColor="var(--fg-neutral-default)"
            size="small"
            onClick={onOpen}
            className="-m-3"
          />
        )}
      </div>
      <SummaryBox
        date={formatMatchDate(match.startsAt)}
        time={formatTimeRange(match.startsAt, match.endsAt)}
        region={match.court.name}
        regionLabel="장소"
        matchType={formatMatchTypes(match.matchTypes)}
      />
    </section>
  );
}
