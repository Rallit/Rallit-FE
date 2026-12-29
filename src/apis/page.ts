import { ApiError } from "@/apis/client";
import { requestWithAuth } from "@/services/authSession";

type Page<T> = { items: T[]; page: number; hasNext: boolean };

const PAGE_SIZE = 50;

// 달력의 점과 건수에는 모든 항목이 필요해 마지막 페이지까지 이어서 받는다.
// 뒤 페이지가 필요 없으면 shouldStop으로 멈춘다.
export async function fetchAllPages<T>(
  path: string,
  params: Record<string, string>,
  signal?: AbortSignal,
  shouldStop?: (items: T[]) => boolean,
): Promise<T[]> {
  const items: T[] = [];

  for (let page = 0; ; page += 1) {
    const query = new URLSearchParams({
      ...params,
      page: String(page),
      size: String(PAGE_SIZE),
    });
    const result = await requestWithAuth<Page<T>>(`${path}?${query}`, {
      signal,
    });

    // 빈 페이지에 hasNext가 오면 요청이 끝나지 않으므로 형식 오류로 본다.
    if (
      !Array.isArray(result?.items) ||
      result.page !== page ||
      typeof result.hasNext !== "boolean" ||
      (result.hasNext && result.items.length === 0)
    ) {
      throw new ApiError("protocol", "목록 응답 형식이 올바르지 않습니다.");
    }

    items.push(...result.items);
    if (!result.hasNext || shouldStop?.(result.items)) return items;
  }
}
