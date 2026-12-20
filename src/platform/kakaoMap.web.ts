const SDK_URL = "https://dapi.kakao.com/v2/maps/sdk.js";
const LOAD_TIMEOUT_MS = 10_000;
const LOAD_ERROR_MESSAGE = "카카오 지도를 불러오지 못했습니다.";

type KakaoLatLng = object;
type KakaoSize = object;
type KakaoPoint = object;
type KakaoMarkerImage = object;

type KakaoMap = {
  relayout: () => void;
  setCenter: (position: KakaoLatLng) => void;
  setCopyrightPosition: (position: number, reverse?: boolean) => void;
};

type KakaoMapOptions = {
  center: KakaoLatLng;
  level: number;
  draggable?: boolean;
  scrollwheel?: boolean;
  disableDoubleClickZoom?: boolean;
  keyboardShortcuts?: boolean;
};

export type KakaoMaps = {
  load: (callback: () => void) => void;
  LatLng: new (latitude: number, longitude: number) => KakaoLatLng;
  Map: new (container: HTMLElement, options: KakaoMapOptions) => KakaoMap;
  Marker: new (options: {
    map: KakaoMap;
    position: KakaoLatLng;
    image?: KakaoMarkerImage;
  }) => object;
  MarkerImage: new (
    src: string,
    size: KakaoSize,
    options?: { offset?: KakaoPoint },
  ) => KakaoMarkerImage;
  Size: new (width: number, height: number) => KakaoSize;
  CopyrightPosition: { BOTTOMRIGHT: number };
  Point: new (x: number, y: number) => KakaoPoint;
};

declare global {
  interface Window {
    kakao?: { maps?: KakaoMaps };
  }
}

let loadPromise: Promise<KakaoMaps> | null = null;

export function loadKakaoMaps(): Promise<KakaoMaps> {
  loadPromise ??= requestKakaoMaps().catch((error: unknown) => {
    loadPromise = null;
    throw error;
  });
  return loadPromise;
}

function requestKakaoMaps(): Promise<KakaoMaps> {
  const appKey: string | undefined =
    import.meta.env.VITE_KAKAO_MAP_JS_KEY?.trim();
  if (!appKey) {
    return Promise.reject(new Error("카카오 지도 키가 설정되지 않았습니다."));
  }

     return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    let finished = false;

    const fail = () => {
      if (finished) return;
      finished = true;
      window.clearTimeout(timer);
      script.onload = null;
      script.onerror = null;
      script.remove();
      delete window.kakao;
      reject(new Error(LOAD_ERROR_MESSAGE));
    };
    const timer = window.setTimeout(fail, LOAD_TIMEOUT_MS);

    const startMaps = () => {
      if (finished) return;
      const maps = window.kakao?.maps;
      if (!maps) {
        fail();
        return;
      }
      maps.load(() => {
        if (finished) return;
        finished = true;
        window.clearTimeout(timer);
        resolve(maps);
      });
    };

    if (window.kakao?.maps) {
      startMaps();
      return;
    }

    script.src = `${SDK_URL}?appkey=${encodeURIComponent(appKey)}&autoload=false`;
    script.async = true;
    script.onload = startMaps;
    script.onerror = fail;
    document.head.append(script);
  });
}