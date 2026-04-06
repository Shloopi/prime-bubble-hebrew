import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import EmptyState from "../../components/ui/EmptyState";
import StatusBadge from "../../components/ui/StatusBadge";
import { formatDateTime } from "../../utils/formatters";
import styles from "./ApprovalWidgets.module.css";

const resultLabels = {
  temporary_password: "סיסמה",
  message: "הודעה",
  created_username: "שם משתמש שנוצר",
  updated_hierarchy: "היררכיה מעודכנת",
  username: "שם משתמש",
  group_name: "שם קבוצה",
  new_owner: "בעלים חדש",
  active: "פעיל",
};

const stepLabels = {
  submitted: "נשלח",
  admin_review: "בדיקת מנהל",
  backend_apply: "יושם במערכת",
};

const statusText = {
  pending: "ממתין",
  approved: "אושר",
  declined: "נדחה",
  completed: "הושלם",
};

const actionDescriptionBuilders = {
  create_user: (request) => `יצירת משתמש ${request.target_name}`,
  change_hierarchy: (request) => `שינוי היררכיה עבור ${request.target_name}`,
  enable_user: (request) => `הפעלת משתמש ${request.target_name}`,
  create_group: (request) => `יצירת קבוצה ${request.target_name}`,
  add_user_to_group: (request) =>
    `הוספת ${request.payload?.username ?? "משתמש"} אל ${request.target_name}`,
  remove_user_from_group: (request) =>
    `הסרת ${request.payload?.username ?? "משתמש"} מתוך ${request.target_name}`,
  change_group_owner: (request) =>
    `שינוי בעלות על ${request.target_name} אל ${request.payload?.new_owner ?? "בעלים חדש"}`,
  create_system_user: (request) => `יצירת משתמש מערכת ${request.target_name}`,
};

function formatResultLabel(key) {
  return resultLabels[key] ?? key.replaceAll("_", " ");
}

function formatResultValue(value) {
  if (value === null || value === undefined || value === "") {
    return "לא זמין";
  }

  if (typeof value === "boolean") {
    return value ? "כן" : "לא";
  }

  if (Array.isArray(value)) {
    return value.join(", ");
  }

  if (typeof value === "object") {
    return JSON.stringify(value);
  }

  return String(value);
}

function formatRequestDescription(request) {
  return actionDescriptionBuilders[request.action]?.(request) ?? request.description;
}

function formatTimelineEntry(entry) {
  return {
    step: stepLabels[entry.step] ?? entry.step,
    status: statusText[entry.status] ?? entry.status,
  };
}

export function ApprovalRequestList({ requests, selectedId, onSelect, emptyTitle, emptyDescription }) {
  if (!requests.length) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div className={styles.requestListWrap}>
      <div className={styles.requestList}>
        {requests.map((request) => (
          <button
            key={request.id}
            type="button"
            className={request.id === selectedId ? styles.requestItemActive : styles.requestItem}
            onClick={() => onSelect(request.id)}
          >
            <div className={styles.requestItemTop}>
              <strong>{formatRequestDescription(request)}</strong>
              <StatusBadge status={request.status} />
            </div>
            <small>
              <span dir="ltr">{request.requester}</span> ← <span dir="ltr">{request.target_name}</span>
            </small>
          </button>
        ))}
      </div>
    </div>
  );
}

export function ApprovalDetailCard({
  request,
  approveAction,
  declineAction,
  onApprove,
  onDecline,
  emptyTitle,
  emptyDescription,
  className,
}) {
  const canResolveRequest =
    request?.status === "pending" && typeof onApprove === "function" && typeof onDecline === "function";

  return (
    <Card
      className={className}
      title="פרטי בקשה"
      action={
        canResolveRequest ? (
          <div className={styles.actions}>
            <Button disabled={approveAction?.loading} onClick={onApprove} type="button">
              אישור
            </Button>
            <Button
              disabled={declineAction?.loading}
              onClick={onDecline}
              type="button"
              variant="danger"
            >
              דחייה
            </Button>
          </div>
        ) : null
      }
    >
      {request ? (
        <div className={styles.detailWrap}>
          <div className={styles.detail}>
            <div className={styles.detailMeta}>
              <div>
                <span>מבקש</span>
                <strong dir="ltr">{request.requester}</strong>
              </div>
              <div>
                <span>יעד</span>
                <strong dir="ltr">{request.target_name}</strong>
              </div>
              <div>
                <span>נוצר בתאריך</span>
                <strong>{formatDateTime(request.created_at)}</strong>
              </div>
              <div>
                <span>סטטוס</span>
                <strong>
                  <StatusBadge status={request.status} />
                </strong>
              </div>
            </div>
            <p className={styles.description}>{formatRequestDescription(request)}</p>
            {request.reason ? (
              <div className={styles.reasonBlock}>
                <span>למה הבקשה הזו נשלחה</span>
                <p>{request.reason}</p>
              </div>
            ) : null}
            {request.result ? (
              <div className={styles.resultBlock}>
                <div className={styles.resultHeader}>
                  <strong>תוצאה לאחר יישום</strong>
                </div>
                <div className={styles.resultGrid}>
                  {Object.entries(request.result)
                    .filter(([key]) => key !== "route")
                    .map(([key, value]) => (
                      <div key={key} className={styles.resultItem}>
                        <span>{formatResultLabel(key)}</span>
                        <strong dir="auto">
                          {formatResultValue(value)}
                        </strong>
                      </div>
                    ))}
                </div>
              </div>
            ) : null}
            <ApprovalTimeline entries={request.timeline ?? []} />
          </div>
        </div>
      ) : (
        <EmptyState title={emptyTitle} description={emptyDescription} />
      )}
    </Card>
  );
}

export function ApprovalTimeline({ entries }) {
  return (
    <ol className={styles.timeline}>
      {entries.map((entry, index) => {
        const translated = formatTimelineEntry(entry);

        return (
          <li key={`${entry.step}-${index}`} className={styles.timelineItem}>
            <span className={styles.timelineDot} />
            <div>
              <strong>{translated.step}</strong>
              <p>
                {translated.status} על ידי <span dir="ltr">{entry.actor}</span> בתאריך{" "}
                {formatDateTime(entry.timestamp)}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
