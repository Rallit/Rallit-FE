import { useId, useState, type Dispatch, type SetStateAction } from "react";
import searchIcon from "../../../assets/icons/search.svg";
import { BottomCTA } from "@/components/BottomCTA";
import { BottomSheet } from "@/components/BottomSheet";
import { Calendar } from "@/components/Calendar";
import { Select } from "@/components/Select";
import { TextInputField } from "@/components/TextInputField";
import { TimeRangePicker } from "@/components/TimeRangePicker";
import {
  getMinStartHour,
  getSelectableDateRange,
  isSelectableDate,
  normalizeCourtDraft,
  type CourtDraft,
} from "@/features/court-reservation/form";
import { formatMatchDate } from "@/features/match/format";
import { CourtSearchSheet } from "./CourtSearchSheet";

export type CourtReservationFormProps = {
  value: CourtDraft;
  now: Date;
  onChange: Dispatch<SetStateAction<CourtDraft>>;
};

const labelStyle =
  "typography-label-r-medium text-(color:--fg-neutral-secondary)";

export function CourtReservationForm({
  value,
  now,
  onChange,
}: CourtReservationFormProps) {
  const courtSheetId = useId();
  const courtNumberId = useId();
  const dateSheetId = useId();

  const [courtSheetOpen, setCourtSheetOpen] = useState(false);
  const [dateSheetOpen, setDateSheetOpen] = useState(false);
  const [dateDraft, setDateDraft] = useState<string | null>(null);
  const [calendarKey, setCalendarKey] = useState(0);

  const dateRange = getSelectableDateRange(now);
  const selectedDate = isSelectableDate(dateDraft, now) ? dateDraft : null;

  function confirmDate(date: string) {
    const current = new Date();
    if (!isSelectableDate(date, current)) return;
    onChange((previous) => {
      const draft = normalizeCourtDraft(previous, current);
      return normalizeCourtDraft({ ...draft, date }, current);
    });
  }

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
          value={value.court?.name}
          trailingIcon={searchIcon}
          onClick={() => setCourtSheetOpen(true)}
        />
        <CourtSearchSheet
          id={courtSheetId}
          open={courtSheetOpen}
          onSelect={(court) => onChange((previous) => ({ ...previous, court }))}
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
            onChange={(event) => {
              const courtNumber = event.currentTarget.value;
              onChange((previous) => ({ ...previous, courtNumber }));
            }}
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
              setDateDraft(
                isSelectableDate(value.date, new Date()) ? value.date : null,
              );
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
                  key={`${calendarKey}-${dateRange.min}`}
                  value={selectedDate}
                  onChange={setDateDraft}
                  min={dateRange.min}
                  max={dateRange.max}
                />
                <BottomCTA
                  primaryAction={{
                    children: "확인",
                    disabled: selectedDate === null,
                    onClick: () => {
                      if (!isSelectableDate(selectedDate, new Date())) return;
                      dismiss(() => confirmDate(selectedDate));
                    },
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
          key={value.date}
          gap="small"
          minStartHour={getMinStartHour(value.date, now)}
          value={{
            startHour: value.startHour,
            endHour: value.endHour,
          }}
          onChange={(time) => {
            const current = new Date();
            onChange((previous) => {
              if (previous.date !== value.date) return previous;
              return normalizeCourtDraft({ ...previous, ...time }, current);
            });
          }}
        />
      </div>
    </div>
  );
}
