import BubbleLoader from "../../components/ui/BubbleLoader";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Field from "../../components/ui/Field";
import StatusBadge from "../../components/ui/StatusBadge";
import { useToast } from "../../contexts/ToastContext";
import { formatDateTime } from "../../utils/formatters";
import { useSystemUserCreator } from "./useSystemUserCreator";
import styles from "./SystemUserPanel.module.css";

function SystemUserPanel() {
  const { form, action, submit } = useSystemUserCreator();
  const { pushToast } = useToast();
  const namingExamples = ["MTRsysU-America", "MTRsysU-HomeLand", "MTRsysU-PrimeTime"];

  return (
    <div className={styles.layout}>
      <Card title="יצירת משתמש מערכת" className={styles.composerCard}>
        <div className={styles.composerLayout}>
          <div className={styles.requestHero}>
            <span className={styles.eyebrow}>בקשת אישור</span>
            <h3>פתיחת בקשה למשתמש מערכת מנוהל</h3>
            <p>
              משתמשי מערכת נוצרים רק אחרי אישור, לאחר הגשת הבקשה ניתן לראות את הסטטוס ב'בקשות שלי'.
            </p>
            <div className={styles.notes}>
              <span>שימו לב</span>
              <ul>
                <li>יש להשתמש בתבנית השם `MTRsysU-XXXX`.</li>
                <li>יש לשמור על מזהה ייחודי ביחס למשתמשי מערכת קודמים.</li>
                <li>לא יהיה ניתן להתלגן עם משתמש המערכת למחשבים.</li>
              </ul>
            </div>
            <div className={styles.exampleRow}>
              {namingExamples.map((example) => (
                <span key={example} className={styles.exampleChip} dir="ltr">
                  {example}
                </span>
              ))}
            </div>
          </div>

          <form
            className={styles.formPanel}
            onSubmit={async (event) => {
              const result = await submit(event);
              if (result?.message) {
                pushToast("הבקשה ליצירת משתמש מערכת נשלחה.", "info");
              }
            }}
          >
            <Field
              label="שם משתמש מערכת"
              placeholder="MTRsysU-XXXX :פורמט"
              hint="פורמט: MTRsysU-XXXX"
              dir="ltr"
              required
              {...form.bindField("username")}
            />
            <Field
              label="שם המערכת"
              placeholder="PrimeTime :לדוגמה"
              dir="ltr"
              required
              {...form.bindField("systemname")}
            />
            <Field
              as="textarea"
              className={styles.textarea}
              label="למה הפעולה הזו נדרשת?"
              placeholder="הסבר למה ישמש משתמש המערכת הזה ולמה צריך ליצור אותו."
              dir="rtl"
              required
              rows={4}
              {...form.bindField("reason")}
            />
            {action.error ? <p className={styles.error}>{action.error}</p> : null}
            <div className={styles.formFooter}>
              <Button disabled={action.loading} type="submit">
                {action.loading ? "שולח..." : "שלח בקשה ליצירת משתמש מערכת"}
              </Button>
            </div>
          </form>
        </div>
      </Card>

      <div className={styles.sideColumn}>
        <Card title="סטטוס הבקשה" className={styles.statusCard}>
          {action.loading ? (
            <BubbleLoader
              title="שולח בקשה למשתמש מערכת"
              subtitle="הבקשה נשלחת ותוכל לראות את אנימציית הבועות בזמן ההמתנה."
            />
          ) : action.data?.request ? (
            <div className={styles.credentialPanel}>
              <span className={styles.label}>שם משתמש מבוקש</span>
              <strong dir="ltr">{action.data.request.target_name}</strong>
              <span className={styles.label}>סטטוס</span>
              <StatusBadge status={action.data.request.status} />
              <span className={styles.label}>נוצר בתאריך</span>
              <strong>{formatDateTime(action.data.request.created_at)}</strong>
              <span className={styles.label}>מזהה בקשה</span>
              <strong dir="ltr">{action.data.request.id}</strong>
            </div>
          ) : (
            <p className={styles.placeholder}>
              שלח בקשה למשתמש מערכת כדי לעקוב כאן אחר מצב האישור שלה.
            </p>
          )}
        </Card>

        <Card title="תהליך האישור" className={styles.statusCard}>
          <div className={styles.approvalFlow}>
            <div className={styles.flowStep}>
              <span>1</span>
              <div>
                <strong>הבקשה נשלחה</strong>
                <p>שם המשתמש נרשם וממתין בתור האישורים.</p>
              </div>
            </div>
            <div className={styles.flowStep}>
              <span>2</span>
              <div>
                <strong>בדיקת מנהל</strong>
                <p>מנהל מאשר או דוחה לאחר בדיקת פרטי הבקשה.</p>
              </div>
            </div>
            <div className={styles.flowStep}>
              <span>3</span>
              <div>
                <strong>יצירה במערכת</strong>
                <p>בקשות שאושרו יוצרות את משתמש המערכת והסיסמה שנוצרה עבורו.</p>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

export default SystemUserPanel;
