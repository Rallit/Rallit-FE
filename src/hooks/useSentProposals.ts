import { useCallback, useEffect, useState } from "react";
import { getSentProposalPage } from "@/apis/proposals";
import type { SentProposal } from "@/apis/proposals.types";

const PAGE_SIZE = 6;

type SentProposalsState = {
  items: SentProposal[];
  // 첫 페이지를 받기 전에는 undefined입니다.
  totalCount?: number;
  nextPage: number;
  hasNext: boolean;
  status: "loading" | "success" | "error";
};

export function useSentProposals() {
  const [state, setState] = useState<SentProposalsState>({
    items: [],
    nextPage: 0,
    hasNext: false,
    status: "loading",
  });

  useEffect(() => {
    if (state.status !== "loading") return;

    const controller = new AbortController();
    const { signal } = controller;

    async function load() {
      try {
        const result = await getSentProposalPage(
          state.nextPage,
          PAGE_SIZE,
          signal,
        );
        if (signal.aborted) return;

        // 조회하는 사이 새 제안을 보내면 다음 페이지에 같은 제안이 다시 올 수 있습니다.
        const ids = new Set(state.items.map(({ proposalId }) => proposalId));
        setState({
          items: [
            ...state.items,
            ...result.items.filter(({ proposalId }) => !ids.has(proposalId)),
          ],
          totalCount: result.totalElements,
          nextPage: state.nextPage + 1,
          hasNext: result.hasNext,
          status: "success",
        });
      } catch {
        if (!signal.aborted) setState({ ...state, status: "error" });
      }
    }

    void load();
    return () => controller.abort();
  }, [state]);

  // 다음 페이지를 조회하거나, 실패한 조회를 다시 시도합니다.
  const loadMore = useCallback(() => {
    setState((current) =>
      current.status === "error" ||
      (current.status === "success" && current.hasNext)
        ? { ...current, status: "loading" }
        : current,
    );
  }, []);

  return {
    proposals: state.items,
    totalCount: state.totalCount,
    hasNext: state.hasNext,
    status: state.status,
    loadMore,
  };
}
