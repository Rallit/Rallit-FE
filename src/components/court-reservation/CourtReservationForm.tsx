import { useId, useState } from "react";
import searchIcon from "../../../assets/icons/search.svg";
import { BottomCTA } from "@/components/BottomCTA";
import { BottomSheet } from "@/components/BottomSheet";
import { Calendar } from "@/components/Calendar";
import { Select } from "@/components/Select";
import { TextInputField } from "@/components/TextInputField";
import { TimeRangePicker } from "@/components/TimeRangePicker";
import {
  getReservableDateRange,
  type CourtDraft,
} from "@/features/court-reservation/form";
import { formatMatchDate } from "@/features/match/format";
import { COURTS_MOCK } from "@/mocks/courts";
import { CourtSearchSheet } from "./CourtSearchSheet";

type CourtReservationFormProps = {
  value: CourtDraft;
  onChange: (value: CourtDraft) => void;
};

const labelStyle =
  "typography-label-r-medium text-(color:--fg-neutral-secondary)";

export function CourtReservationForm({
  value,
  onChange,
}: CourtReservationFormProps) {
  const courtSheetId = useId();
  const courtNumberId = useId();
  const dateSheetId = useId();

  const [courtSheetOpen, setCourtSheetOpen] = useState(false);
  const [dateSheetOpen, setDateSheetOpen] = useState(false);
  const [dateDraft, setDateDraft] = useState<string | null>(null);
  const [calendarKey, setCalendarKey] = useState(0);

  const dateRange = getReservableDateRange();

  return (
    <div className="grid gap-(--spacing-gap-extra-large)">
      <div className="grid gap-(--spacing-gap-medium)">
        <p className={`m-0 ${labelStyle}`}>코트</p>
        <Select
          aria-label="코트 선택"
          aria-haspopup="dialog"
          aria-controls={courtSheetId}
          aria-expanded={courtSheetOpen}
          placeholder="예약한 코트를 선택해주세요"
          value={value.courtName || undefined}
          trailingIcon={searchIcon}
          onClick={() => setCourtSheetOpen(true)}
        />
        <CourtSearchSheet
          id={courtSheetId}
          open={courtSheetOpen}
          courts={COURTS_MOCK}
          onSelect={(court) =>
            onChange({
              ...value,
              courtId: court.id,
              courtName: court.name,
            })
          }
          onDismiss={() => setCourtSheetOpen(false)}
        />
      </div>

      <div className="flex items-start gap-(--spacing-gap-small)">
        <div className="grid w-[120px] shrink-0 gap-(--spacing-gap-medium)">
          <label htmlFor={courtNumberId} className={labelStyle}>
            코트 번호
          </label>
          <TextInputField
            id={courtNumberId}
            placeholder="번호 입력"
            value={value.courtNumber}
            onChange={(event) =>
              onChange({
                ...value,
                courtNumber: event.currentTarget.value,
              })
            }
          />
        </div>

        <div className="grid min-w-0 flex-1 gap-(--spacing-gap-medium)">
          <p className={`m-0 ${labelStyle}`}>날짜</p>
          <Select
            aria-label="예약 일자 선택"
            aria-haspopup="dialog"
            aria-controls={dateSheetId}
            aria-expanded={dateSheetOpen}
            placeholder="예약일자"
            value={value.date ? formatMatchDate(value.date) : undefined}
            onClick={() => {
              setDateDraft(value.date);
              setCalendarKey((key) => key + 1);
              setDateSheetOpen(true);
            }}
          />
          <BottomSheet
            id={dateSheetId}
            title="예약 일자"
            open={dateSheetOpen}
            onDismiss={() => setDateSheetOpen(false)}
            backdrop="overlay"
          >
            {(dismiss) => (
              <>
                <Calendar
                  key={calendarKey}
                  value={dateDraft}
                  onChange={setDateDraft}
                  min={dateRange.min}
                  max={dateRange.max}
                />
                <BottomCTA
                  primaryAction={{
                    children: "확인",
                    disabled: dateDraft === null,
                    onClick: () =>
                      dismiss(() => onChange({ ...value, date: dateDraft })),
                  }}
                />
              </>
            )}
          </BottomSheet>
        </div>
      </div>

      <div className="grid gap-(--spacing-gap-medium)">
        <p className={`m-0 ${labelStyle}`}>이용 시간</p>
        <TimeRangePicker
          gap="small"
          value={{
            startHour: value.startHour,
            endHour: value.endHour,
          }}
          onChange={(time) => onChange({ ...value, ...time })}
        />
      </div>
    </div>
  );
}
