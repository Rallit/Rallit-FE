import { useEffect, useRef, useState } from "react";
import linkOutIcon from "../../../assets/icons/link-out.svg";
import mapIcon from "../../../assets/icons/map.svg";
import spinnerIcon from "../../../assets/icons/spinner.svg";
import markerImage from "../../../assets/images/map-marker-rallit.png";
import { TextButton } from "@/components/TextButton";
import {
  getKakaoMapUrl,
  type CourtLocation,
} from "@/features/match-detail/kakaoMap";
import { loadKakaoMaps } from "@/platform/kakaoMap.web";

const MAP_LEVEL = 3;
const MARKER_WIDTH = 56;
const MARKER_HEIGHT = 68;

type MapStatus = "loading" | "ready" | "error";

type CourtMapProps = {
  court: CourtLocation;
  className?: string;
};

export function CourtMap({ court, className }: CourtMapProps) {
  const { name, latitude, longitude } = court;
  const containerRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<MapStatus>("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let cancelled = false;
    let resizeObserver: ResizeObserver | undefined;

    loadKakaoMaps()
      .then((maps) => {
        if (cancelled) return;
        const position = new maps.LatLng(latitude, longitude);
        const map = new maps.Map(container, {
          center: position,
          level: MAP_LEVEL,
          draggable: false,
          scrollwheel: false,
          disableDoubleClickZoom: true,
          keyboardShortcuts: false,
        });
        map.setCopyrightPosition(maps.CopyrightPosition.BOTTOMRIGHT);
        new maps.Marker({
          map,
          position,
          image: new maps.MarkerImage(
            markerImage,
            new maps.Size(MARKER_WIDTH, MARKER_HEIGHT),
            { offset: new maps.Point(MARKER_WIDTH / 2, MARKER_HEIGHT) },
          ),
        });
        resizeObserver = new ResizeObserver(() => {
          map.relayout();
          map.setCenter(position);
        });
        resizeObserver.observe(container);
        setStatus("ready");
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      });

    return () => {
      cancelled = true;
      resizeObserver?.disconnect();
      container.replaceChildren();
    };
  }, [latitude, longitude, attempt]);

  const retry = () => {
    setStatus("loading");
    setAttempt((count) => count + 1);
  };

  return (
    <div
      className={[
        "relative h-[136px] overflow-hidden rounded-(--radius-large) bg-(--bg-neutral-weak)",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div
        ref={containerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 isolate"
      />
      {status === "ready" && (
        <a
          href={getKakaoMapUrl(court)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${name} 위치를 카카오맵에서 보기`}
          className="absolute inset-0 box-border flex items-end p-(--spacing-padding-medium) no-underline"
        >
          <span className="flex items-center gap-(--spacing-gap-micro) rounded-(--radius-small) bg-(--bg-layer-overlay) px-(--spacing-padding-small) py-(--spacing-padding-micro)">
            <span className="typography-caption-r-medium whitespace-nowrap text-(color:--fg-neutral-inverse)">
              정보 확인하기
            </span>
            <img
              src={linkOutIcon}
              alt=""
              width={16}
              height={16}
              className="block"
            />
          </span>
        </a>
      )}
      {status === "loading" && (
        <div
          role="status"
          className="absolute inset-0 flex flex-col items-center justify-center gap-(--spacing-gap-micro)"
        >
          <img
            src={spinnerIcon}
            alt=""
            width={32}
            height={32}
            className="block animate-spin"
          />
          <p className="typography-caption-r-medium m-0 text-(color:--fg-neutral-tertiary)">
            불러오는 중...
          </p>
        </div>
      )}
      {status === "error" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="flex flex-col items-center gap-(--spacing-gap-micro)">
            <span className="flex size-5 items-center justify-center">
              <img src={mapIcon} alt="" className="block" />
            </span>
            <p className="typography-caption-r-medium m-0 text-(color:--fg-neutral-tertiary)">
              지도를 불러오지 못했어요
            </p>
          </div>
          <TextButton label="재시도" onClick={retry} className="-my-1.5" />
        </div>
      )}
    </div>
  );
}
