import { useEffect, useMemo, useState } from "react";
import BubbleLoader from "../../components/ui/BubbleLoader";
import Card from "../../components/ui/Card";
import {
  ApprovalDetailCard,
  ApprovalRequestList,
} from "../approvals/ApprovalWidgets";
import { fetchCurrentRequests, fetchHistoryRequests } from "./requestsService";
import styles from "./UserRequestsWorkspace.module.css";

const modeConfig = {
  current: {
    listTitle: "בקשות ממתינות",
    loaderTitle: "טוען את הבקשות הממתינות שלך",
    loaderSubtitle: "אוסף את הבקשות שעדיין מחכות לאישור...",
    emptyTitle: "אין בקשות ממתינות",
    emptyDescription: "הבקשות הפעילות שלך יישארו כאן עד שתהליך האישור יטפל בהן.",
    detailEmptyTitle: "בחר בקשה ממתינה",
    detailEmptyDescription: "בחר אחת מהבקשות הפעילות שלך כדי לראות את הפרטים והציר שלה.",
    fetcher: fetchCurrentRequests,
  },
  history: {
    listTitle: "היסטוריית בקשות",
    loaderTitle: "טוען את היסטוריית הבקשות שלך",
    loaderSubtitle: "אוסף בקשות קודמות שכבר טופלו...",
    emptyTitle: "אין בקשות היסטוריות",
    emptyDescription: "בקשות שטופלו יופיעו כאן לאחר שהן אושרו או נדחו.",
    detailEmptyTitle: "בחר בקשה מההיסטוריה",
    detailEmptyDescription: "בחר אחת מהבקשות הקודמות שלך כדי לראות את ציר הביקורת שלה.",
    fetcher: fetchHistoryRequests,
  },
};

function UserRequestsWorkspace({ mode = "current" }) {
  const config = useMemo(() => modeConfig[mode] ?? modeConfig.current, [mode]);
  const [requests, setRequests] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadRequests = async () => {
      setLoading(true);
      setError("");
      try {
        const result = await config.fetcher();
        const nextRequests = result.requests ?? [];
        setRequests(nextRequests);
        setSelectedId((current) =>
          nextRequests.some((request) => request.id === current)
            ? current
            : nextRequests[0]?.id ?? null,
        );
      } catch (caughtError) {
        setError(
          caughtError instanceof Error
            ? caughtError.message
            : "לא ניתן לטעון את רשימת הבקשות.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadRequests();
  }, [config]);

  const selectedRequest =
    requests.find((request) => request.id === selectedId) ?? null;

  return (
    <div className={styles.layout}>
      <Card title={config.listTitle}>
        {loading ? (
          <BubbleLoader
            title={config.loaderTitle}
            subtitle={config.loaderSubtitle}
          />
        ) : null}
        {error ? <p className={styles.error}>{error}</p> : null}
        <ApprovalRequestList
          requests={requests}
          selectedId={selectedId}
          onSelect={setSelectedId}
          emptyTitle={config.emptyTitle}
          emptyDescription={config.emptyDescription}
        />
      </Card>

      <ApprovalDetailCard
        request={selectedRequest}
        emptyTitle={config.detailEmptyTitle}
        emptyDescription={config.detailEmptyDescription}
      />
    </div>
  );
}

export default UserRequestsWorkspace;
