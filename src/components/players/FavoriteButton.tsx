import type { PlayerProfile } from "@/apis/players.types";
import { IconButton } from "@/components/IconButton";
import { useFavoritePlayer } from "@/hooks/useFavoritePlayer";
import likeFilledIcon from "../../../assets/icons/like-filled.svg";
import likeIcon from "../../../assets/icons/like.svg";

type FavoriteButtonProps = {
  player: Pick<PlayerProfile, "userId" | "favorite">;
  onFailed: () => void;
};

export function FavoriteButton({ player, onFailed }: FavoriteButtonProps) {
  const { favorite, toggle } = useFavoritePlayer(
    player.userId,
    player.favorite,
    onFailed,
  );

  return (
    <IconButton
      aria-label="관심 플레이어"
      aria-pressed={favorite}
      icon={favorite ? likeFilledIcon : likeIcon}
      onClick={() => void toggle()}
      className="-m-2.5"
    />
  );
}
