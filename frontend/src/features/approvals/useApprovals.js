import { useEffect, useState } from "react";
import { useAsyncAction } from "../../hooks/useAsyncAction";
import {
  approveRequest,
  declineRequest,
  fetchApprovalHistory,
  fetchPendingApprovals,
} from "./approvalsService";

export function useApprovals() {
  const [pending, setPending] = useState([]);
  const [history, setHistory] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const approveAction = useAsyncAction(approveRequest);
  const declineAction = useAsyncAction(declineRequest);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const [pendingResult, historyResult] = await Promise.all([
        fetchPendingApprovals(),
        fetchApprovalHistory(),
      ]);

      const nextPending = pendingResult.requests ?? [];
      setPending(nextPending);
      setHistory(historyResult.requests ?? []);
      setSelectedId((current) => {
        const stillExists =
          nextPending.some((request) => request.id === current) ||
          (historyResult.requests ?? []).some((request) => request.id === current);
        return stillExists ? current : nextPending[0]?.id ?? historyResult.requests?.[0]?.id ?? null;
      });
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to load approval data.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const runAndRefresh = async (runner) => {
    if (!selectedId) {
      return;
    }

    await runner.execute(selectedId);
    await load();
  };

  const selectedRequest =
    pending.find((request) => request.id === selectedId) ??
    history.find((request) => request.id === selectedId) ??
    null;

  return {
    pending,
    history,
    selectedId,
    selectedRequest,
    loading,
    error,
    approveAction,
    declineAction,
    setSelectedId,
    load,
    approveSelected: () => runAndRefresh(approveAction),
    declineSelected: () => runAndRefresh(declineAction),
  };
}
