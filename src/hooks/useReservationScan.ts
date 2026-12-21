import { useEffect, useRef, useState } from "react";
import { ApiError } from "@/apis/client";
import { uploadImageToS3 } from "@/apis/imageUpload";
import {
  requestReservationScanUpload,
  scanReservation,
} from "@/apis/reservationScans";
import type {
  ReservationScanFailureReason,
  ReservationScanResponse,
} from "@/apis/reservationScans.types";

export type ScanState =
  | { status: "idle"; file: null }
  | { status: "analyzing"; file: File }
  | { status: "completed"; file: File; result: ReservationScanResponse }
  | {
      status: "failed";
      file: File;
      failureReason: ReservationScanFailureReason | null;
    }
  | { status: "failed"; file: File; error: unknown };

export type ReservationScanStatus = ScanState["status"];

const uploadTimeoutMs = 60_000;

async function uploadEvidence(file: File, signal: AbortSignal) {
  const upload = new AbortController();
  const cancel = () => upload.abort(signal.reason);
  signal.addEventListener("abort", cancel, { once: true });
  // 인증 갱신 등 취소 신호를 바로 처리하지 않는 작업도 기다리지 않는다.
  const canceled = new Promise<never>((_, reject) => {
    upload.signal.onabort = () => reject(upload.signal.reason);
  });
  const timer = setTimeout(() => {
    upload.abort(
      new ApiError("network", "예약 내역 이미지 업로드 시간이 초과되었습니다."),
    );
  }, uploadTimeoutMs);

  try {
    const ticket = await Promise.race([
      requestReservationScanUpload(file, upload.signal),
      canceled,
    ]);
    upload.signal.throwIfAborted();
    await Promise.race([
      uploadImageToS3(ticket, file, upload.signal),
      canceled,
    ]);
    upload.signal.throwIfAborted();
    return ticket.uploadId;
  } finally {
    clearTimeout(timer);
    upload.signal.onabort = null;
    signal.removeEventListener("abort", cancel);
  }
}

export function useReservationScan(
  onRecognized: (result: ReservationScanResponse) => void,
) {
  const [state, setState] = useState<ScanState>({ status: "idle", file: null });
  const pending = useRef<AbortController | null>(null);

  useEffect(() => () => pending.current?.abort(), []);

  async function changeEvidence(file: File | null) {
    pending.current?.abort();
    if (!file) {
      pending.current = null;
      setState({ status: "idle", file: null });
      return;
    }

    const controller = new AbortController();
    const { signal } = controller;
    pending.current = controller;
    setState({ status: "analyzing", file });

    try {
      const uploadId = await uploadEvidence(file, signal);
      if (signal.aborted) return;

      const result = await scanReservation({ uploadId }, signal);
      if (signal.aborted) return;

      if (result.status === "RECOGNIZED") {
        onRecognized(result);
        setState({ status: "completed", file, result });
      } else {
        setState({
          status: "failed",
          file,
          failureReason: result.failureReason,
        });
      }
    } catch (error) {
      if (!signal.aborted) setState({ status: "failed", file, error });
    } finally {
      if (pending.current === controller) pending.current = null;
    }
  }

  return { state, changeEvidence };
}
