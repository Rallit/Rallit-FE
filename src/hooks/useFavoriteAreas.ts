import { useEffect, useRef, useState } from "react";
import { getFavoriteAreaCodes, setFavoriteArea } from "@/apis/homeFilters";

export type FavoriteStatus = "idle" | "loading" | "ready" | "error";

function withFavorite(ids: string[], id: string, favorite: boolean) {
  if (ids.includes(id) === favorite) return ids;
  return favorite ? [...ids, id] : ids.filter((item) => item !== id);
}

// 홈에 다시 들어와도 변경 순서가 이어지도록 훅 밖에 둔다.
let changeQueue = Promise.resolve();

export function useFavoriteAreas() {
  const [ids, setIds] = useState<string[]>([]);
  const [status, setStatus] = useState<FavoriteStatus>("idle");
  const [changeFailed, setChangeFailed] = useState(false);
  const request = useRef<AbortController | null>(null);
  const loaded = useRef(false);
  // 서버에 저장된 것으로 확인한 지역
  const confirmed = useRef(new Set<string>());
  // 지역별로 마지막에 보낸 변경의 번호
  const latestChanges = useRef(new Map<string, number>());

  // 홈을 벗어나면 진행 중인 조회를 취소한다. 추가와 해제 요청은 취소하지 않는다.
  useEffect(
    () => () => {
      request.current?.abort();
      request.current = null;
    },
    [],
  );

  // 한 번 불러오면 다시 조회하지 않는다. 실패했으면 다시 호출할 때 조회한다.
  async function load() {
    if (loaded.current || request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setStatus("loading");
    try {
      await changeQueue;
      if (controller.signal.aborted) return;
      const codes = await getFavoriteAreaCodes(controller.signal);
      if (controller.signal.aborted) return;
      loaded.current = true;
      confirmed.current = new Set(codes);
      setIds(codes);
      setStatus("ready");
    } catch {
      if (!controller.signal.aborted) setStatus("error");
    } finally {
      if (request.current === controller) request.current = null;
    }
  }

  // 누르면 바로 반영하고, 실패하면 그 지역만 되돌린다.
  function toggle(id: string) {
    const favorite = !ids.includes(id);
    const changeId = (latestChanges.current.get(id) ?? 0) + 1;
    latestChanges.current.set(id, changeId);
    setChangeFailed(false);
    setIds((current) => withFavorite(current, id, favorite));
    changeQueue = changeQueue.then(async () => {
      try {
        await setFavoriteArea(id, favorite);
        if (favorite) confirmed.current.add(id);
        else confirmed.current.delete(id);
      } catch {
        // 같은 지역에 뒤이어 보낸 변경이 있으면 그 결과를 따른다.
        if (latestChanges.current.get(id) !== changeId) return;
        const saved = confirmed.current.has(id);
        setIds((current) => withFavorite(current, id, saved));
        setChangeFailed(true);
      }
    });
  }

  // 시트에서 보여 준 실패 안내를 지운다.
  function clearChangeError() {
    setChangeFailed(false);
  }

  const message = changeFailed ? "즐겨찾기를 변경하지 못했어요." : null;

  return { ids, status, message, load, toggle, clearChangeError };
}
