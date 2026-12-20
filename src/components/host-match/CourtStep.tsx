import {
  CourtReservationForm,
  type CourtReservationFormProps,
} from "@/components/court-reservation/CourtReservationForm";

export function CourtStep(reservation: CourtReservationFormProps) {
  return (
    <div className="mt-(--spacing-gap-extra-large) pb-(--spacing-padding-large)">
      <CourtReservationForm {...reservation} />
    </div>
  );
}
