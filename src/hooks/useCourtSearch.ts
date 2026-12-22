import { useEffect, useState } from "react";
import { getCourts } from "@/apis/courts";
import type { CourtPlace, CourtSearchParams } from "@/apis/courts.types";

type SearchState = {
  request: { page: number };
  items: CourtPlace[];
  status: "loading" | "success" | "error";
  hasNext: boolean;
};

function initialSearch(): SearchState {
  return { request: { page: 0 }, items: [], status: "loading", hasNext: false };
}

export function useCourtSearch(initialKeyword = "") {
  const [keyword, setKeyword] = useState(initialKeyword);
  const [location, setLocation] = useState<
    | NonNullable<CourtSearchParams["location"]>
    | "locating"
    | "denied"
    | "unsupported"
    | "unavailable"
  >("locating");
  const [search, setSearch] = useState(initialSearch);
  const query = keyword.trim();
  const nearby = !query && typeof location === "object" ? location : undefined;
  const { request, items, status, hasNext } = search;

  useEffect(() => {
    let active = true;
    function unavailable(error?: GeolocationPositionError) {
      if (active)
        setLocation(
          error && error.code === error.PERMISSION_DENIED
            ? "denied"
            : "unavailable",
        );
    }
    queueMicrotask(() => {
      if (!active) return;
      try {
        if (!navigator.geolocation) return setLocation("unsupported");
        navigator.geolocation.getCurrentPosition(
          ({ coords: { latitude, longitude } }) => {
            if (active) setLocation({ latitude, longitude });
          },
          unavailable,
          { timeout: 10000 },
        );
      } catch {
        unavailable();
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!query && !nearby) return;

    const controller = new AbortController();
    const { signal } = controller;
    const timer = window.setTimeout(
      async () => {
        try {
          const result = await getCourts(
            {
              ...(query
                ? { keyword: query }
                : { location: nearby ?? undefined }),
              page: request.page,
              size: 15,
            },
            signal,
          );
          if (signal.aborted) return;
          setSearch((current) =>
            current.request !== request
              ? current
              : {
                  request,
                  items: [...current.items, ...result.items],
                  hasNext: result.hasNext,
                  status: "success",
                },
          );
        } catch {
          if (signal.aborted) return;
          setSearch((current) =>
            current.request !== request
              ? current
              : { ...current, status: "error" },
          );
        }
      },
      query && request.page === 0 ? 300 : 0,
    );

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, nearby, request]);

  function changeKeyword(value: string) {
    setKeyword(value);
    if (value.trim() !== query) setSearch(initialSearch());
  }

  function loadPage() {
    setSearch((current) => {
      if (current.status === "loading") return current;
      const retry = current.status === "error";
      if (!retry && !current.hasNext) return current;
      return {
        ...current,
        request: { page: current.request.page + (retry ? 0 : 1) },
        status: "loading",
      };
    });
  }

  return {
    keyword,
    changeKeyword,
    items,
    hasNext,
    loadPage,
    isNearby: !query && !!nearby,
    status: !query && typeof location === "string" ? location : status,
  } as const;
}
