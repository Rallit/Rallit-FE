import { useEffect, useRef, useState } from "react";
import { ApiError } from "@/apis/client";
import {
  createSavedTime,
  deleteSavedTime,
  getSavedTimes,
} from "@/apis/homeFilters";
import {
  toSavedTime,
  toSavedTimeRequest,
  type SavedTime,
  type TimeRange,
} from "@/features/home/filters";

export function useSavedTimes() {
  const [times, setTimes] = useState<SavedTime[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [removingCount, setRemovingCount] = useState(0);
  const [loadFailed, setLoadFailed] = useState(false);
  // 저장이나 삭제에 실패했을 때의 안내 문구
  const [changeError, setChangeError] = useState<string | null>(null);
  const request = useRef<AbortController | null>(null);
  const loaded = useRef(false);
  // 삭제한 항목이 늦게 온 조회 결과로 되살아나지 않게 한다.
  const removedIds = useRef(new Set<number>());

  function cancel() {
    request.current?.abort();
    request.current = null;
  }

  // 홈을 벗어나면 진행 중인 조회를 취소한다. 저장과 삭제 요청은 취소하지 않는다.
  useEffect(() => () => cancel(), []);

  // 한 번 불러오면 다시 조회하지 않는다. 실패했으면 다음에 호출할 때 다시 조회한다.
  async function load() {
    if (loaded.current || request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setLoading(true);
    setLoadFailed(false);
    try {
      const saved = await getSavedTimes(controller.signal);
      if (controller.signal.aborted) return;
      loaded.current = true;
      setTimes(
        saved.filter(({ id }) => !removedIds.current.has(id)).map(toSavedTime),
      );
    } catch {
      if (!controller.signal.aborted) setLoadFailed(true);
    } finally {
      if (request.current === controller) {
        request.current = null;
        setLoading(false);
      }
    }
  }

  // 진행 중인 조회가 있으면 바뀌기 전 목록일 수 있어서 버리고 다시 조회한다.
  function reload() {
    cancel();
    loaded.current = false;
    void load();
  }

  // 서버가 id를 정하므로, 저장에 성공한 뒤에 목록에 넣는다.
  async function save(time: TimeRange) {
    setSaving(true);
    setChangeError(null);
    try {
      const saved = toSavedTime(
        await createSavedTime(toSavedTimeRequest(time)),
      );
      // 조회 응답에 이미 들어 있을 수 있어서 같은 id는 빼고 넣는다.
      setTimes((current) => [
        ...current.filter(({ id }) => id !== saved.id),
        saved,
      ]);
      // 목록을 아직 불러오지 못했으면 나머지 시간도 가져온다.
      if (!loaded.current) reload();
    } catch (error) {
      // 중복이나 개수 초과는 화면의 목록이 서버와 다른 것이므로 다시 조회한다.
      if (error instanceof ApiError && error.status === 409) {
        setChangeError(error.message);
        reload();
      } else {
        setChangeError("시간을 저장하지 못했어요.");
      }
    } finally {
      setSaving(false);
    }
  }

  // 누르면 바로 지우고, 실패하면 되돌린다.
  async function remove(time: SavedTime) {
    removedIds.current.add(time.id);
    setRemovingCount((count) => count + 1);
    setChangeError(null);
    setTimes((current) => current.filter(({ id }) => id !== time.id));
    try {
      await deleteSavedTime(time.id);
    } catch (error) {
      // 이미 삭제된 항목이면 성공한 것으로 본다.
      if (error instanceof ApiError && error.code === "SAVED_TIME_NOT_FOUND")
        return;
      removedIds.current.delete(time.id);
      // 목록은 저장한 순서이고 id도 그 순서로 커진다.
      setTimes((current) =>
        [...current.filter(({ id }) => id !== time.id), time].sort(
          (a, b) => a.id - b.id,
        ),
      );
      setChangeError("시간을 삭제하지 못했어요.");
    } finally {
      setRemovingCount((count) => count - 1);
    }
  }

  // 시트에서 보여 준 저장, 삭제 실패 안내를 지운다.
  function clearChangeError() {
    setChangeError(null);
  }

  const message =
    changeError ?? (loadFailed ? "저장한 시간을 불러오지 못했어요." : null);

  return {
    times,
    busy: loading || saving || removingCount > 0,
    message,
    load,
    save,
    remove,
    clearChangeError,
  };
}
