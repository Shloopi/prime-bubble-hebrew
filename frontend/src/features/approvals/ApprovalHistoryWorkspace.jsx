import { useEffect, useState } from "react";
import BubbleLoader from "../../components/ui/BubbleLoader";
import Card from "../../components/ui/Card";
import { fetchApprovalHistory } from "./approvalsService";
import { ApprovalDetailCard, ApprovalRequestList } from "./ApprovalWidgets";
import styles from "./ApprovalsWorkspace.module.css";

function ApprovalHistoryWorkspace() {
  const [history, setHistory] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadHistory = async () => {
      setLoading(true);
      setError("");
      try {
        const result = await fetchApprovalHistory();
        const requests = result.requests ?? [];
        setHistory(requests);
        setSelectedId((current) =>
          requests.some((request) => request.id === current) ? current : requests[0]?.id ?? null,
        );
      } catch (caughtError) {
        setError(
          caughtError instanceof Error
            ? caughtError.message
            : "לא ניתן לטעון את היסטוריית האישורים.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadHistory();
  }, []);

  const selectedRequest =
    history.find((request) => request.id === selectedId) ?? null;

  return (
    <div className={styles.layout}>
      <Card title="בקשות שטופלו">
        {loading ? (
          <BubbleLoader
            title="טוען היסטוריה"
            subtitle="אוסף בקשות אישור שטופלו..."
          />
        ) : null}
        {error ? <p className={styles.error}>{error}</p> : null}
        <ApprovalRequestList
          requests={history}
          selectedId={selectedId}
          onSelect={setSelectedId}
          emptyTitle="עדיין אין היסטוריה"
          emptyDescription="בקשות שטופלו יופיעו כאן אחרי שמנהל יאשר או ידחה אותן."
        />
      </Card>
      <ApprovalDetailCard
        request={selectedRequest}
        emptyTitle="בחר בקשה מההיסטוריה"
        emptyDescription="בחר בקשה שטופלה כדי לראות את הציר שלה ואת פרטי הביקורת."
      />
    </div>
  );
}

export default ApprovalHistoryWorkspace;
