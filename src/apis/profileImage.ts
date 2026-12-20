import { requestImageUpload, uploadImageToS3 } from "@/apis/imageUpload";
import { ApiError } from "@/apis/client";
import { requestWithAuth } from "@/services/authSession";

const profileImagePath = /^\/api\/v1\/users\/\d+\/profile-image$/;

function waitForRetry(delay: number, signal: AbortSignal) {
  signal.throwIfAborted();
  return new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", abort);
      resolve();
    }, delay);
    function abort() {
      clearTimeout(timer);
      reject(signal.reason);
    }
    signal.addEventListener("abort", abort, { once: true });
  });
}

async function completeUpload(uploadId: string, signal: AbortSignal) {
  for (let attempt = 0; ; attempt++) {
    signal.throwIfAborted();
    try {
      return await requestWithAuth<{ profileImageUrl: string }>(
        `/api/v1/users/me/profile-image/uploads/${encodeURIComponent(uploadId)}/complete`,
        { method: "POST", signal },
      );
    } catch (error) {
      if (
        !(error instanceof ApiError) ||
        error.status !== 409 ||
        attempt >= 2
      ) {
        throw error;
      }
      await waitForRetry(500 * (attempt + 1), signal);
    }
  }
}

async function uploadOnce(file: File, signal: AbortSignal): Promise<string> {
  const ticket = await requestImageUpload(
    "/api/v1/users/me/profile-image/uploads",
    file,
    signal,
  );
  await uploadImageToS3(ticket, file, signal);

  const result = await completeUpload(ticket.uploadId, signal);

  if (
    typeof result?.profileImageUrl !== "string" ||
    !profileImagePath.test(result.profileImageUrl)
  ) {
    throw new ApiError(
      "protocol",
      "프로필 사진 조회 경로가 올바르지 않습니다.",
    );
  }

  return result.profileImageUrl;
}

// 409는 같은 업로드의 완료 단계만, 410은 새 발급부터 한 번만 재시도합니다.
export async function uploadProfileImage(file: File, signal: AbortSignal) {
  for (let attempt = 0; ; attempt++) {
    signal.throwIfAborted();
    try {
      return await uploadOnce(file, signal);
    } catch (error) {
      if (
        !(error instanceof ApiError) ||
        error.status !== 410 ||
        attempt >= 1
      ) {
        throw error;
      }
    }
  }
}
