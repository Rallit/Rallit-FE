import { useRef, useState } from "react";
import { setFavoritePlayer } from "@/apis/players";

// 누르면 바로 반영하고, 실패하면 서버에 저장된 상태로 되돌립니다.
export function useFavoritePlayer(
  userId: number,
  initialFavorite: boolean,
  onFailed: () => void,
) {
  const [favorite, setFavorite] = useState(initialFavorite);
  const saved = useRef(initialFavorite);
  const latestChange = useRef(0);

  const toggle = async () => {
    const next = !favorite;
    const change = ++latestChange.current;
    setFavorite(next);

    try {
      await setFavoritePlayer(userId, next);
      saved.current = next;
    } catch {
      // 뒤이어 누른 변경이 있으면 그 결과를 따릅니다.
      if (change !== latestChange.current) return;
      setFavorite(saved.current);
      onFailed();
    }
  };

  return { favorite, toggle };
}
