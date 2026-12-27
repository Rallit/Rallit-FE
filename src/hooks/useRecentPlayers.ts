import { useEffect, useState } from "react";
import { getRecentPlayers } from "@/apis/players";
import type { RecentPlayer } from "@/apis/players.types";

// 최근 함께한 사람 중 제안을 받을 수 있는 사람만 돌려줍니다.
// 불러오는 중이거나 실패하면 빈 목록입니다.
export function useRecentPlayers() {
  const [players, setPlayers] = useState<RecentPlayer[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    getRecentPlayers(signal)
      .then((result) => {
        if (signal.aborted) return;
        setPlayers(result.filter(({ proposalAvailable }) => proposalAvailable));
      })
      .catch(() => {
        // 추천 플레이어는 볼 수 있도록 이 영역만 숨깁니다.
      });

    return () => controller.abort();
  }, []);

  return players;
}
