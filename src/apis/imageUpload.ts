import { ApiError } from "@/apis/client";
import { requestWithAuth } from "@/services/authSession";

export type ImageUploadRequest = {
  fileName: string;
  contentType: "image/jpeg" | "image/png";
  size: number;
};

export type ImageUploadTicket = {
  mode: "S3";
  uploadId: string;
  url: string;
  fields: Record<string, string>;
  expiresAt: string;
};

function getImageContentType(file: File): ImageUploadRequest["contentType"] {
  if (file.type === "image/jpeg" || file.type === "image/png") return file.type;
  if (!file.type && /\.png$/i.test(file.name)) return "image/png";
  if (!file.type && /\.jpe?g$/i.test(file.name)) return "image/jpeg";
  throw new ApiError("request", "JPG, JPEG 또는 PNG 이미지를 선택해주세요.");
}

export async function requestImageUpload(
  path:
    | "/api/v1/users/me/profile-image/uploads"
    | "/api/v1/host/reservation-scans/uploads",
  file: File,
  signal?: AbortSignal,
): Promise<ImageUploadTicket> {
  const json: ImageUploadRequest = {
    fileName: file.name,
    contentType: getImageContentType(file),
    size: file.size,
  };
  const ticket = await requestWithAuth<ImageUploadTicket>(path, {
    method: "POST",
    json,
    signal,
  });
  if (
    ticket?.mode !== "S3" ||
    typeof ticket.uploadId !== "string" ||
    typeof ticket.url !== "string" ||
    typeof ticket.expiresAt !== "string" ||
    typeof ticket.fields !== "object" ||
    ticket.fields === null ||
    Array.isArray(ticket.fields) ||
    !Object.values(ticket.fields).every((value) => typeof value === "string")
  ) {
    throw new ApiError(
      "protocol",
      "사진 업로드 발급 응답 형식이 올바르지 않습니다.",
    );
  }
  return ticket;
}

export async function uploadImageToS3(
  ticket: ImageUploadTicket,
  file: File,
  signal?: AbortSignal,
) {
  signal?.throwIfAborted();
  const form = new FormData();
  for (const [key, value] of Object.entries(ticket.fields)) {
    form.append(key, value);
  }
  form.append("file", file);

  let response: Response;
  try {
    response = await fetch(ticket.url, {
      method: "POST",
      body: form,
      credentials: "omit",
      signal,
    });
  } catch (cause) {
    if (signal?.aborted) throw cause;
    throw new ApiError("network", "사진을 올리지 못했습니다.", { cause });
  }
  if (!response.ok) {
    throw new ApiError("http", "사진을 올리지 못했습니다.", {
      status: response.status,
    });
  }
}
