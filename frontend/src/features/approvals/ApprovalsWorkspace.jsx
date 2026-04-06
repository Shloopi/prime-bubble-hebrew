import Card from "../../components/ui/Card";
import BubbleLoader from "../../components/ui/BubbleLoader";
import { useToast } from "../../contexts/ToastContext";
import { useApprovals } from "./useApprovals";
import { ApprovalDetailCard, ApprovalRequestList } from "./ApprovalWidgets";
import styles from "./ApprovalsWorkspace.module.css";

function ApprovalsWorkspace() {
  const {
    pending,
    selectedId,
    selectedRequest,
    loading,
    error,
    approveAction,
    declineAction,
    setSelectedId,
    approveSelected,
    declineSelected,
  } = useApprovals();
  const { pushToast } = useToast();

  return (
    <div className={styles.layout}>
      <Card title="תור ממתינים">
        {loading ? (
          <BubbleLoader
            title="טוען אישורים"
            subtitle="אוסף את תור האישורים הפעיל..."
          />
        ) : null}
        {error ? <p className={styles.error}>{error}</p> : null}
        <ApprovalRequestList
          requests={pending}
          selectedId={selectedId}
          onSelect={setSelectedId}
          emptyTitle="אין בקשות ממתינות"
          emptyDescription="תור האישורים הפעיל ריק כרגע."
        />
      </Card>

      <ApprovalDetailCard
        request={selectedRequest}
        approveAction={approveAction}
        declineAction={declineAction}
        onApprove={async () => {
          await approveSelected();
          pushToast("הבקשה אושרה.", "success");
        }}
        onDecline={async () => {
          await declineSelected();
          pushToast("הבקשה נדחתה.", "info");
        }}
        emptyTitle="בחר בקשה"
        emptyDescription="בחר פריט מתוך התור הממתין כדי לבדוק אותו ולקבל החלטה."
      />
    </div>
  );
}

export default ApprovalsWorkspace;
