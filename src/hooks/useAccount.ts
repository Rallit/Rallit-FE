import { useCallback, useEffect, useState } from "react";
import { getAccount, type Account } from "@/apis/account";

type AccountState =
  { status: "loading" | "error" } | { status: "success"; account: Account };

export function useAccount() {
  const [state, setState] = useState<AccountState>({ status: "loading" });

  useEffect(() => {
    if (state.status !== "loading") return;

    const controller = new AbortController();
    const { signal } = controller;

    getAccount(signal)
      .then((account) => {
        if (!signal.aborted) setState({ status: "success", account });
      })
      .catch(() => {
        if (!signal.aborted) setState({ status: "error" });
      });

    return () => controller.abort();
  }, [state.status]);

  const retry = useCallback(() => setState({ status: "loading" }), []);

  return { state, retry };
}
