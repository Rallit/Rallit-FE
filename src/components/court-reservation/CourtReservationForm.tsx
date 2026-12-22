import { useId, useState } from "react";
import errorIcon from "../../../assets/icons/toast-alert-round.svg";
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
  type ReservationErrors,
  type ReservationSelection,
  type CourtDraft,
} from "@/features/court-reservation/form";
import { formatMatchDate } from "@/features/match/format";
import { CourtSearchSheet } from "./CourtSearchSheet";

export type CourtReservationFormProps = {
  initialCourtKeyword?: string;
  value: CourtDraft;
  now: Date;
  errors: ReservationErrors;
  onChange: (
    change: Partial<Pick<CourtDraft, "court" | "courtNumber">>,
  ) => void;
  onConfirm: (
    selection: ReservationSelection,
    phase: "check" | "commit",
  ) => void;
};

const labelStyle =
  "typography-label-r-medium text-(color:--fg-neutral-secondary)";

export function ReservationError({
  id,
  message,
}: {
  id?: string;
  message: string;
}) {
  return (
    <p
      id={id}
      role="alert"
      className="typography-caption-r-regular m-0 flex min-w-0 items-start gap-(--spacing-gap-micro) text-(color:--fg-system-error)"
    >
      <img src={errorIcon} alt="" className="size-4 shrink-0" />
      <span className="min-w-0 wrap-anywhere break-keep">{message}</span>
    </p>
  );
}

export function CourtReservationForm({
  initialCourtKeyword,
  value,
  now,
  onChange,
  errors,
  onConfirm,
}: CourtReservationFormProps) {
  const courtSheetId = useId();
  const courtNumberId = useId();
  const dateSheetId = useId();
  const dateErrorId = useId();
  const timeErrorId = useId();

  const [courtSheetOpen, setCourtSheetOpen] = useState(false);
  const [dateSheetOpen, setDateSheetOpen] = useState(false);
  const [dateDraft, setDateDraft] = useState<string | null>(null);
  const [calendarKey, setCalendarKey] = useState(0);

  const dateRange = getSelectableDateRange(now);
  const selectedDate = isSelectableDate(dateDraft, now) ? dateDraft : null;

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
          initialKeyword={initialCourtKeyword}
          open={courtSheetOpen}
          onSelect={(court) => onChange({ court })}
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
              onChange({ courtNumber });
            }}
          />
        </div>

        <div className="grid min-w-0 flex-1 gap-(--spacing-gap-medium)">
          <p className={`m-0 ${labelStyle}`}>날짜</p>
          <div className="grid min-w-0 gap-(--spacing-gap-small)">
            <Select
              aria-label="예약 일자 선택"
              aria-describedby={errors.date ? dateErrorId : undefined}
              error={errors.date}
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
            {errors.date && (
              <ReservationError
                id={dateErrorId}
                message="해당 날짜에 매치를 열 수 있는 시간이 지났어요."
              />
            )}
          </div>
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
                      if (!selectedDate) return;
                      const selection = {
                        field: "date",
                        date: selectedDate,
                      } as const;
                      onConfirm(selection, "check");
                      dismiss(() => onConfirm(selection, "commit"));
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
        <div className="grid gap-(--spacing-gap-small)">
          <TimeRangePicker
            key={value.date}
            gap="small"
            minStartHour={getMinStartHour(value.date, now)}
            value={{
              startHour: value.startHour,
              endHour: value.endHour,
            }}
            errors={errors}
            errorMessageId={timeErrorId}
            onBeforeConfirm={(field, hour) =>
              onConfirm({ field, date: value.date, hour }, "check")
            }
            onChange={(time, field) => {
              const hour = time[field];
              if (hour !== null) {
                onConfirm({ field, date: value.date, hour }, "commit");
              }
            }}
          />
          {(errors.startHour || errors.endHour) && (
            <ReservationError
              id={timeErrorId}
              message="선택한 시간이 지났어요. 다른 시간을 선택해주세요."
            />
          )}
        </div>
      </div>
    </div>
  );
}
