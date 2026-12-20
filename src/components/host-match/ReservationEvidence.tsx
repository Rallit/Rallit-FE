import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { IconButton } from "@/components/IconButton";
import { UploadZone } from "@/components/UploadZone";
import { ReservationError } from "@/components/court-reservation/CourtReservationForm";
import closeIcon from "../../../assets/icons/close.svg";

type ReservationEvidenceProps = {
  file: File | null;
  onChange: (file: File | null) => void;
};

const maxBytes = 5 * 1024 * 1024;
const formatError = "JPG, JPEG 또는 PNG 이미지를 선택해주세요.";

async function validateImage(file: File, signal: AbortSignal) {
  if (!file.size) return "빈 파일은 첨부할 수 없어요.";
  if (file.size > maxBytes) return "5MB 이하의 이미지를 선택해주세요.";

  const png = /\.png$/i.test(file.name);
  if (!png && !/\.jpe?g$/i.test(file.name)) return formatError;
  if (file.type && file.type !== (png ? "image/png" : "image/jpeg"))
    return formatError;

  const image = new Image();
  const url = URL.createObjectURL(file);
  signal.onabort = () => image.removeAttribute("src");
  try {
    image.src = url;
    await image.decode();
    return null;
  } finally {
    signal.onabort = null;
    URL.revokeObjectURL(url);
  }
}

function EvidencePreview({ file }: { file: File }) {
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const image = ref.current;
    if (!image) return;
    const url = URL.createObjectURL(file);
    image.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <img
      ref={ref}
      alt="예약 증빙 자료"
      className="block size-full rounded-(--radius-small) object-cover"
    />
  );
}

export function ReservationEvidence({
  file,
  onChange,
}: ReservationEvidenceProps) {
  const input = useRef<HTMLInputElement>(null);
  const pending = useRef<AbortController | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => () => pending.current?.abort(), []);

  async function handleSelect(event: ChangeEvent<HTMLInputElement>) {
    const candidate = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!candidate) return;

    pending.current?.abort();
    const controller = new AbortController();
    pending.current = controller;
    const message = await validateImage(candidate, controller.signal).catch(
      () => "이미지를 열 수 없어요. 다른 파일을 선택해주세요.",
    );
    if (controller.signal.aborted) return;
    pending.current = null;
    setError(message);
    if (!message) onChange(candidate);
  }

  function remove() {
    pending.current?.abort();
    setError(null);
    onChange(null);
  }

  const choose = () => input.current?.click();

  return (
    <div className="grid min-w-0 gap-(--spacing-gap-small)">
      <div className="mb-(--spacing-gap-micro) flex items-center justify-between">
        <span className="typography-label-r-medium text-(color:--fg-neutral-secondary)">
          예약 증빙 자료
        </span>
        <span
          aria-live="polite"
          className="typography-caption-r-medium text-(color:--fg-neutral-subtle)"
        >
          {file ? 1 : 0}/1
        </span>
      </div>
      <input
        hidden
        ref={input}
        type="file"
        accept="image/jpeg,image/png,.jpg,.jpeg,.png"
        onChange={handleSelect}
      />
      {file ? (
        <div className="relative size-[98px]">
          <button
            type="button"
            aria-label="예약 증빙 이미지 교체"
            onClick={choose}
            className="block size-full cursor-pointer rounded-(--radius-small) border-0 bg-transparent p-0"
          >
            <EvidencePreview file={file} />
            <span className="absolute inset-0 rounded-(--radius-small) inset-ring inset-ring-(--border-neutral-default)" />
          </button>
          <div className="absolute -top-2 -right-[9px] grid size-[30px] place-content-center rounded-(--radius-full) bg-(--bg-neutral-default) inset-ring inset-ring-(--border-neutral-default)">
            <IconButton
              size="small"
              icon={closeIcon}
              aria-label="예약 증빙 이미지 삭제"
              onClick={remove}
              className="size-9!"
            />
          </div>
        </div>
      ) : (
        <>
          <UploadZone
            caption="예약 내역 또는 예약 확인 화면을 올려주세요"
            onClick={choose}
          />
          <p className="typography-caption-r-medium m-0 text-(color:--fg-neutral-tertiary)">
            개인정보가 노출되지 않도록 주의해주세요
          </p>
        </>
      )}
      {error && <ReservationError message={error} />}
    </div>
  );
}
