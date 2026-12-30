import courtPlaceholder from "../../assets/images/court-placeholder.png";
import { useSignedImage } from "@/hooks/useSignedImage";

type CourtImageProps = {
  path: string | null | undefined;
  alt?: string;
};

export function CourtImage({ path, alt = "" }: CourtImageProps) {
  const { url, loading, handleError } = useSignedImage(path);
  // 사진이 있는 코트에서 기본 이미지가 잠깐 보이지 않게 한다.
  if (loading) return null;

  return (
    <img
      key={url ?? "placeholder"}
      src={url ?? courtPlaceholder}
      alt={url ? alt : ""}
      onError={url ? handleError : undefined}
      className="absolute inset-0 size-full object-cover"
    />
  );
}
