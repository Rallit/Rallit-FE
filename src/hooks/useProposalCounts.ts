import { useEffect, useState } from "react";
import { getReceivedProposals, getSentProposalPage } from "@/apis/proposals";

type ProposalCounts = { received?: number; sent?: number };

// 불러오는 중이거나 실패한 건수는 undefined입니다.
export function useProposalCounts() {
  const [counts, setCounts] = useState<ProposalCounts>({});

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    // 한쪽을 못 불러와도 다른 쪽 건수는 표시합니다.
    async function load(
      key: keyof ProposalCounts,
      getCount: () => Promise<number>,
    ) {
      try {
        const count = await getCount();
        if (!signal.aborted)
          setCounts((current) => ({ ...current, [key]: count }));
      } catch {
        // 건수만 비우고, 목록 화면에서 다시 조회합니다.
      }
    }

    void load(
      "received",
      async () => (await getReceivedProposals(signal)).length,
    );
    // 전체 건수만 필요해 한 건만 받습니다.
    void load(
      "sent",
      async () => (await getSentProposalPage(0, 1, signal)).totalElements,
    );

    return () => controller.abort();
  }, []);

  return counts;
}
