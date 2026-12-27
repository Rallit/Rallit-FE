import { useEffect, useRef, useState } from "react";
import { getRecentConditions, saveRecentConditions } from "@/apis/homeFilters";
import {
  countConditions,
  fromRecentConditions,
  toRecentConditions,
  type ConditionFilter,
} from "@/features/home/filters";

// 홈에 다시 들어와도 저장 순서가 이어지도록 훅 밖에 둔다.
let saveQueue = Promise.resolve();

export function useRecentConditions() {
  // 저장한 조건이 없거나 아직 불러오지 않았으면 null이다.
  const [value, setValue] = useState<ConditionFilter | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const request = useRef<AbortController | null>(null);
  const loaded = useRef(false);
  // 서버에 저장된 것으로 확인한 값. undefined는 아직 모른다는 뜻이다.
  const confirmed = useRef<ConditionFilter | null | undefined>(undefined);
  const latestSaveId = useRef(0);

  function cancel() {
    request.current?.abort();
    request.current = null;
  }

  // 홈을 벗어나면 진행 중인 조회를 취소한다. 저장 요청은 취소하지 않는다.
  useEffect(() => () => cancel(), []);

  // 한 번 불러오면 다시 조회하지 않는다. 실패했으면 다음에 호출할 때 다시 조회한다.
  async function load() {
    if (loaded.current || request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setLoadFailed(false);
    try {
      await saveQueue;
      if (controller.signal.aborted) return;
      const recent = fromRecentConditions(
        await getRecentConditions(controller.signal),
      );
      if (controller.signal.aborted) return;
      loaded.current = true;
      confirmed.current = countConditions(recent) > 0 ? recent : null;
      setValue(confirmed.current);
    } catch {
      if (!controller.signal.aborted) setLoadFailed(true);
    } finally {
      if (request.current === controller) request.current = null;
    }
  }

  function save(conditions: ConditionFilter) {
    // 아무것도 고르지 않았으면 이전 설정을 남겨 둔다.
    if (countConditions(conditions) === 0) return;
    // 늦게 온 조회 응답이 새 값을 덮지 않도록 취소한다.
    cancel();
    loaded.current = true;
    const saveId = ++latestSaveId.current;
    setLoadFailed(false);
    setSaveFailed(false);
    setValue(conditions);
    saveQueue = saveQueue.then(async () => {
      try {
        await saveRecentConditions(toRecentConditions(conditions));
        confirmed.current = conditions;
      } catch {
        // 뒤에 보낸 저장이 있으면 그 결과를 따른다.
        if (saveId !== latestSaveId.current) return;
        // 저장된 값으로 되돌린다. 확인한 값이 없으면 다음에 열 때 다시 조회한다.
        loaded.current = confirmed.current !== undefined;
        setValue(confirmed.current ?? null);
        setSaveFailed(true);
      }
    });
  }

  // 시트에서 보여 준 저장 실패 안내는 시트를 닫을 때 지운다.
  function clearSaveError() {
    setSaveFailed(false);
  }

  const message = saveFailed
    ? "이전 설정을 저장하지 못했어요."
    : loadFailed
      ? "이전 설정을 불러오지 못했어요."
      : null;

  return { value, message, load, save, clearSaveError };
}
