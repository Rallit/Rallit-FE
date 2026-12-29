import { useState } from "react";
import type { ReceivedProposal } from "@/apis/proposals.types";
import { Badge } from "@/components/Badge";
import { BottomCTA } from "@/components/BottomCTA";
import { Divider } from "@/components/Divider";
import { Profile } from "@/components/Profile";
import { SheetHandle } from "@/components/SheetHandle";
import { Toast } from "@/components/Toast";
import {
  formatPlayerProfile,
  formatPlayerSkill,
} from "@/features/players/proposal";
import { useSignedImage } from "@/hooks/useSignedImage";
import warningIcon from "../../../assets/icons/toast-warning-round.svg";
import profilePlaceholder from "../../../assets/images/host-applicant-placeholder.png";

type ReceivedProposalSheetProps = {
  proposal: ReceivedProposal;
  rejectDisabled: boolean;
  onReject: () => void;
  toast: string | null;
  onToastDismiss: () => void;
};

export function ReceivedProposalSheet({
  proposal: { proposer, message },
  rejectDisabled,
  onReject,
  toast,
  onToastDismiss,
}: ReceivedProposalSheetProps) {
  const [expanded, setExpanded] = useState(true);
  const image = useSignedImage(proposer.profileImageUrl);

  return (
    // 둥근 모서리 뒤로 매치 상세가 보이게 모서리만큼 위로 겹칩니다.
    <div className="relative -mt-(--radius-large) mb-[calc(-1*env(safe-area-inset-bottom,0px))]">
      <Toast
        message={toast}
        icon={warningIcon}
        onDismiss={onToastDismiss}
        className="pointer-events-none absolute inset-x-0 bottom-full flex justify-center px-(--unit-16) pb-(--unit-16)"
      />
      <section
        aria-label="받은 제안"
        className={`box-border flex flex-col overflow-hidden rounded-t-(--radius-large) border-0 border-t border-solid border-(--border-neutral-default) bg-(--bg-neutral-default) shadow-[0_2px_30px_var(--gray-alpha-200)] transition-[height] duration-200 ease-out motion-reduce:transition-none ${expanded ? "h-[400px]" : "h-16"}`}
      >
        <button
          type="button"
          aria-label="제안 내용"
          aria-expanded={expanded}
          onClick={() => setExpanded((open) => !open)}
          className="box-border flex h-10 w-full shrink-0 cursor-pointer appearance-none items-start border-0 bg-transparent px-0 pt-(--spacing-padding-medium) pb-0"
        >
          <SheetHandle />
        </button>

        <div inert={!expanded} className="flex min-h-0 flex-1 flex-col">
          <div className="grid min-h-0 flex-1 grid-cols-1 content-start gap-(--spacing-gap-large) overflow-y-auto scrollbar-none px-(--spacing-padding-large) py-(--spacing-padding-extra-large)">
            <div className="flex items-center gap-(--spacing-gap-medium)">
              <Profile
                src={image.url ?? profilePlaceholder}
                size="M"
                onError={image.handleError}
                className="shrink-0"
              />
              <div className="grid min-w-0 grid-cols-1 gap-(--spacing-gap-micro)">
                <div className="flex items-center gap-(--spacing-gap-small)">
                  <h2 className="typography-heading-bold m-0 min-w-0 truncate text-(color:--fg-neutral-default)">
                    {proposer.nickname}
                  </h2>
                  <Badge variant="blue" fitContent>
                    호스트
                  </Badge>
                </div>
                <p className="typography-label-r-medium m-0 flex flex-wrap items-center gap-x-(--spacing-gap-small) text-(color:--fg-neutral-secondary)">
                  <span>{formatPlayerSkill(proposer)}</span>
                  <Divider orientation="vertical" length={16} />
                  <span>{formatPlayerProfile(proposer)}</span>
                </p>
              </div>
            </div>
            {message && (
              <p className="typography-body-medium m-0 line-clamp-3 wrap-anywhere whitespace-pre-line text-(color:--fg-neutral-default)">
                {message}
              </p>
            )}
          </div>

          <div className="grid shrink-0 gap-(--spacing-gap-small) pb-[max(var(--spacing-padding-large),env(safe-area-inset-bottom,0px))]">
            <p className="typography-caption-r-regular m-0 mx-(--unit-16) rounded-(--radius-small) bg-(--bg-neutral-weak) p-(--spacing-padding-medium) text-(color:--fg-neutral-tertiary)">
              수락하면 바로 결제해서 참여를 확정할 수 있어요.
              <br />
              같은 시간대에 넣어 둔 신청은 자동으로 취소돼요.
            </p>
            <div className="py-(--spacing-padding-micro)">
              {/* 제안 수락 API가 나오면 [수락하기]를 연결합니다. */}
              <BottomCTA
                layout="horizontal"
                secondaryAction={{
                  variant: "tertiary",
                  children: "거절하기",
                  disabled: rejectDisabled,
                  onClick: onReject,
                }}
                primaryAction={{ children: "수락하기", disabled: true }}
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
