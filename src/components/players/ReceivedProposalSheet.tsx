import { useRef, useState, type PointerEvent } from "react";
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

const EXPANDED_HEIGHT = 400;
const COLLAPSED_HEIGHT = 64;
// 이보다 짧게 끌면 원래 상태로 돌아갑니다.
const SNAP_DISTANCE = 40;
// 손가락이 조금 흔들린 것은 끌기가 아니라 누르기로 봅니다.
const DRAG_THRESHOLD = 5;

type ReceivedProposalSheetProps = {
  proposal: ReceivedProposal;
  // 처리하는 동안 수락과 거절을 함께 막습니다.
  replyDisabled: boolean;
  onAccept: () => void;
  onReject: () => void;
  toast: string | null;
  onToastDismiss: () => void;
};

export function ReceivedProposalSheet({
  proposal: { proposer, message },
  replyDisabled,
  onAccept,
  onReject,
  toast,
  onToastDismiss,
}: ReceivedProposalSheetProps) {
  const [expanded, setExpanded] = useState(true);
  // 손잡이를 끄는 동안의 높이입니다. 끌고 있지 않으면 null입니다.
  const [dragHeight, setDragHeight] = useState<number | null>(null);
  const dragStartY = useRef<number | null>(null);
  const dragged = useRef(false);
  const image = useSignedImage(proposer.profileImageUrl);
  const height = expanded ? EXPANDED_HEIGHT : COLLAPSED_HEIGHT;

  const startDrag = (event: PointerEvent<HTMLButtonElement>) => {
    if (!event.isPrimary || event.button !== 0) return;
    dragStartY.current = event.clientY;
    dragged.current = false;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const moveDrag = (event: PointerEvent<HTMLButtonElement>) => {
    if (dragStartY.current === null) return;
    const distance = event.clientY - dragStartY.current;
    if (!dragged.current && Math.abs(distance) < DRAG_THRESHOLD) return;
    dragged.current = true;
    setDragHeight(
      Math.min(EXPANDED_HEIGHT, Math.max(COLLAPSED_HEIGHT, height - distance)),
    );
  };

  const endDrag = (event: PointerEvent<HTMLButtonElement>) => {
    if (dragStartY.current === null) return;
    const distance = event.clientY - dragStartY.current;
    if (dragged.current && Math.abs(distance) >= SNAP_DISTANCE) {
      setExpanded(distance < 0);
    }
    dragStartY.current = null;
    setDragHeight(null);
  };

  const cancelDrag = () => {
    dragStartY.current = null;
    setDragHeight(null);
  };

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
        className={`box-border flex flex-col overflow-hidden rounded-t-(--radius-large) border-0 border-t border-solid border-(--border-neutral-default) bg-(--bg-neutral-default) shadow-[0_2px_30px_var(--gray-alpha-200)] ${dragHeight === null ? "transition-[height] duration-200 ease-out motion-reduce:transition-none" : ""}`}
        style={{ height: dragHeight ?? height }}
      >
        <button
          type="button"
          aria-label="제안 내용"
          aria-expanded={expanded}
          onPointerDown={startDrag}
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onPointerCancel={cancelDrag}
          onClick={(event) => {
            // 끌고 나서 이어지는 클릭은 무시합니다. 키보드로 누르면 detail이 0입니다.
            if (dragged.current && event.detail !== 0) return;
            setExpanded((open) => !open);
          }}
          className="box-border flex h-10 w-full touch-none shrink-0 cursor-pointer appearance-none items-start border-0 bg-transparent px-0 pt-(--spacing-padding-medium) pb-0"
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
              <p className="typography-body-medium m-0 wrap-anywhere whitespace-pre-line text-(color:--fg-neutral-default)">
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
              <BottomCTA
                layout="horizontal"
                secondaryAction={{
                  variant: "tertiary",
                  children: "거절하기",
                  disabled: replyDisabled,
                  onClick: onReject,
                }}
                primaryAction={{
                  children: "수락하기",
                  disabled: replyDisabled,
                  onClick: onAccept,
                }}
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
