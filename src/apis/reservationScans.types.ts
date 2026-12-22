import type { CourtPlace } from "@/apis/courts.types";

export type ReservationScanRequest = {
  uploadId: string;
};

export type ReservationScanFailureReason =
  "NOT_RESERVATION" | "CANCELED" | "MULTIPLE_RESERVATIONS" | "UNRECOGNIZED";

export type ReservationScanResponse = {
  status: "RECOGNIZED" | "FAILED";
  failureReason: ReservationScanFailureReason | null;
  courtName: string | null;
  courtNumber: string | null;
  date: string | null;
  startTime: string | null;
  endTime: string | null;
  courtCandidates: CourtPlace[];
};
