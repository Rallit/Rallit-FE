import { useId, useState, type ReactNode } from "react";
import { Checkbox } from "@/components/Checkbox";
import { CourtStep } from "@/components/host-match/CourtStep";
import { NumberStepper } from "@/components/NumberStepper";
import { SelectionChip } from "@/components/SelectionChip";
import { TextInputField } from "@/components/TextInputField";
import {
  FEE_CAPTION,
  formatFee,
  MAX_RECRUIT_COUNT,
  toFeeDigits,
} from "@/features/host-match/form";
import { getScanMessage } from "@/features/host-match/reservationScan";
import { matchFormats } from "@/features/match/conditions";
import { MAX_MESSAGE_LENGTH } from "@/features/players/newProposal";
import type { useNewProposal } from "@/hooks/useNewProposal";

const labelStyle =
  "typography-label-r-medium m-0 text-(color:--fg-neutral-secondary)";

function Group({ label, children }: { label: string; children: ReactNode }) {
  const labelId = useId();

  return (
    <section
      role="group"
      aria-labelledby={labelId}
      className="grid gap-(--spacing-gap-small)"
    >
      <h2 id={labelId} className={labelStyle}>
        {label}
      </h2>
      {children}
    </section>
  );
}

type NewProposalFormProps = { form: ReturnType<typeof useNewProposal> };

export function NewProposalForm({ form }: NewProposalFormProps) {
  const feeId = useId();
  const messageId = useId();
  const [feeFocused, setFeeFocused] = useState(false);
  const { draft, scan, reservation, changeDraft } = form;
  const fee = formatFee(draft.fee);

  return (
    <div className="mt-8 grid gap-(--spacing-gap-extra-large)">
      <CourtStep
        className=""
        label="어떻게 입력할까요"
        initialCourtKeyword={
          form.inputMode === "scan" &&
          scan.status === "completed" &&
          !reservation.draft.court
            ? scan.result.courtName?.trim()
            : undefined
        }
        mode={form.inputMode}
        onModeChange={form.changeInputMode}
        evidence={scan.file}
        scanStatus={scan.status}
        scanMessage={getScanMessage(scan)}
        onEvidenceChange={form.changeEvidence}
        now={form.now}
        value={reservation.draft}
        errors={reservation.errors}
        onChange={form.changeCourt}
        onConfirm={form.confirmTime}
      />

      <Group label="경기 방식">
        <div className="flex flex-wrap gap-(--spacing-gap-small)">
          {matchFormats.map(({ value, label }) => (
            <SelectionChip
              key={value}
              label={label}
              selected={draft.matchFormat === value}
              onClick={() => changeDraft({ matchFormat: value })}
            />
          ))}
        </div>
        <label className="typography-label-l-medium flex w-fit cursor-pointer items-center gap-(--spacing-gap-micro) text-(color:--fg-neutral-secondary)">
          <Checkbox
            checked={draft.ranked}
            onChange={(event) =>
              changeDraft({ ranked: event.currentTarget.checked })
            }
          />
          랭킹 매치로 제안
        </label>
      </Group>

      <Group label="모집 인원">
        <div className="grid grid-cols-2 gap-(--spacing-gap-small)">
          <NumberStepper
            label="남자"
            value={draft.maleRecruitCount}
            max={MAX_RECRUIT_COUNT - draft.femaleRecruitCount}
            onChange={(maleRecruitCount) => changeDraft({ maleRecruitCount })}
          />
          <NumberStepper
            label="여자"
            value={draft.femaleRecruitCount}
            max={MAX_RECRUIT_COUNT - draft.maleRecruitCount}
            onChange={(femaleRecruitCount) =>
              changeDraft({ femaleRecruitCount })
            }
          />
        </div>
      </Group>

      <div className="grid gap-(--spacing-gap-small)">
        <label htmlFor={feeId} className={labelStyle}>
          1인 참가비
        </label>
        {/* 입력하는 동안에는 "원"을 빼야 지우기가 됩니다. */}
        <TextInputField
          id={feeId}
          inputMode="numeric"
          placeholder="참가비를 입력해주세요"
          caption={FEE_CAPTION}
          value={fee && !feeFocused ? `${fee}원` : fee}
          onFocus={() => setFeeFocused(true)}
          onBlur={() => setFeeFocused(false)}
          onChange={(event) =>
            changeDraft({ fee: toFeeDigits(event.currentTarget.value) })
          }
        />
      </div>

      <div className="grid gap-(--spacing-gap-small)">
        <label htmlFor={messageId} className={labelStyle}>
          한 줄 메시지 (선택)
        </label>
        <TextInputField
          id={messageId}
          maxLength={MAX_MESSAGE_LENGTH}
          value={draft.message}
          onChange={(event) =>
            changeDraft({ message: event.currentTarget.value })
          }
        />
      </div>
    </div>
  );
}
