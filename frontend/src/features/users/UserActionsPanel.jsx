import { useEffect, useMemo, useRef, useState } from "react";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Field from "../../components/ui/Field";
import { useToast } from "../../contexts/ToastContext";
import { useUserActions } from "./useUserActions";
import styles from "./UserActionsPanel.module.css";

function HierarchySelector({
  label,
  placeholder,
  selectedValue,
  searchValue,
  onSearchChange,
  onSelect,
  options,
  loading,
  error,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const handlePointerDown = (event) => {
      if (!containerRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [isOpen]);

  return (
    <div ref={containerRef} className={styles.lookupShell}>
      <span className={styles.lookupLabel}>{label}</span>
      <button
        type="button"
        className={styles.lookupTrigger}
        aria-label={label}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        onClick={() => {
          setIsOpen((current) => !current);
          if (!isOpen) {
            onSearchChange("");
          }
        }}
      >
        <span className={selectedValue ? styles.lookupValue : styles.lookupPlaceholder}>
          {selectedValue || placeholder}
        </span>
        <span className={isOpen ? styles.lookupChevronOpen : styles.lookupChevron} />
      </button>

      {isOpen ? (
        <div className={styles.lookupDropdown}>
          <label className={styles.lookupField}>
            <span>חיפוש אפשרויות היררכיה</span>
            <input
              type="text"
              value={searchValue}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="חפש היררכיה..."
              dir="ltr"
            />
          </label>
          <div className={styles.lookupMeta}>
            <span>{loading ? "מחפש היררכיות..." : `נמצאו ${options.length} אפשרויות`}</span>
          </div>
          {error ? <p className={styles.lookupError}>{error}</p> : null}
          <div className={styles.lookupResults} role="listbox">
            {options.map((option) => (
              <button
                key={option}
                type="button"
                className={option === selectedValue ? styles.lookupOptionActive : styles.lookupOption}
                onClick={() => {
                  onSelect(option);
                  onSearchChange("");
                  setIsOpen(false);
                }}
                title={option}
                dir="ltr"
              >
                {option}
              </button>
            ))}
            {!loading && !options.length ? (
              <div className={styles.lookupEmpty}>לא נמצאו היררכיות תואמות.</div>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function RequestAction({
  reasonField,
  reasonPlaceholder,
  error,
  loading,
  submitLabel,
  onSubmit,
  children,
  variant = "primary",
}) {
  return (
    <div className={reasonField ? styles.requestLayout : styles.requestLayoutSingle}>
      {reasonField ? (
        <div className={styles.reasonPanel}>
          <Field
            as="textarea"
            className={styles.reasonTextarea}
            label="למה הפעולה הזו נדרשת?"
            placeholder={reasonPlaceholder}
            dir="rtl"
            required
            rows={8}
            {...reasonField}
          />
        </div>
      ) : null}

      <form className={styles.formPanel} onSubmit={onSubmit}>
        <div className={styles.fieldGrid}>{children}</div>
        {error ? <p className={styles.error}>{error}</p> : null}
        <div className={styles.actionsRow}>
          <Button disabled={loading} type="submit" variant={variant}>
            {loading ? "שולח..." : submitLabel}
          </Button>
        </div>
      </form>
    </div>
  );
}

function UserActionsPanel() {
  const {
    isAdmin,
    createForm,
    hierarchyForm,
    enableForm,
    disableForm,
    createHierarchyLookup,
    changeHierarchyLookup,
    createAction,
    resetAction,
    hierarchyAction,
    enableAction,
    disableAction,
    submitCreateUser,
    submitHierarchyChange,
    submitEnableUser,
    submitDisableUser,
    submitPasswordReset,
  } = useUserActions();
  const { pushToast } = useToast();

  const actions = useMemo(() => {
    const baseActions = [
      {
        id: "create",
        title: "בקשה ליצירת משתמש",
        tag: "דורש אישור",
        render: () => (
          <RequestAction
            reasonField={createForm.bindField("reason")}
            reasonPlaceholder="הסבר למה צריך ליצור את המשתמש הזה ואיזה תהליך או גישה הוא אמור לשרת."
            error={createAction.error}
            loading={createAction.loading}
            submitLabel="שלח בקשה ליצירת משתמש"
            onSubmit={async (event) => {
              const result = await submitCreateUser(event);
              if (result?.message) {
                pushToast("הבקשה ליצירת משתמש נשלחה.", "info");
              }
            }}
          >
            <Field
              label="שם משתמש"
              placeholder=" mtr{cnet-username} :פורמט"
              hint={'דוגמה: mtr828idang'}
              dir="ltr"
              required
              {...createForm.bindField("username")}
            />
            <HierarchySelector
              label="היררכיה"
              placeholder="בחר היררכיה"
              selectedValue={createForm.values.hierarchy}
              searchValue={createHierarchyLookup.search}
              onSearchChange={createHierarchyLookup.setSearch}
              onSelect={(option) => createForm.updateField("hierarchy", option)}
              options={createHierarchyLookup.options}
              loading={createHierarchyLookup.loading}
              error={createHierarchyLookup.error}
            />
            <Field label="מספר תעודת זהות" placeholder="123456789" dir="ltr" required {...createForm.bindField("sn")} />
          </RequestAction>
        ),
      },
      {
        id: "hierarchy",
        title: "שינוי היררכיה נוכחית",
        tag: "דורש אישור",
        render: () => (
          <RequestAction
            reasonField={hierarchyForm.bindField("reason")}
            reasonPlaceholder="הסבר למה המשתמש הנוכחי צריך שינוי היררכיה."
            error={hierarchyAction.error}
            loading={hierarchyAction.loading}
            submitLabel="שלח בקשה לשינוי היררכיה"
            onSubmit={async (event) => {
              const result = await submitHierarchyChange(event);
              if (result?.message) {
                pushToast("הבקשה לשינוי היררכיה נשלחה.", "info");
              }
            }}
          >
            <HierarchySelector
              label="היררכיה"
              placeholder="בחר היררכיה"
              selectedValue={hierarchyForm.values.hierarchy}
              searchValue={changeHierarchyLookup.search}
              onSearchChange={changeHierarchyLookup.setSearch}
              onSelect={(option) => hierarchyForm.updateField("hierarchy", option)}
              options={changeHierarchyLookup.options}
              loading={changeHierarchyLookup.loading}
              error={changeHierarchyLookup.error}
            />
          </RequestAction>
        ),
      },
      {
        id: "enable",
        title: "בקשה להפעלת משתמש",
        tag: "דורש אישור",
        render: () => (
          <RequestAction
            reasonField={enableForm.bindField("reason")}
            reasonPlaceholder="הסבר למה צריך להפעיל מחדש את המשתמש הזה."
            error={enableAction.error}
            loading={enableAction.loading}
            submitLabel="שלח בקשת הפעלה"
            onSubmit={async (event) => {
              const result = await submitEnableUser(event);
              if (result?.message) {
                pushToast("הבקשה להפעלת המשתמש נשלחה.", "info");
              }
            }}
          >
            <Field
              label="שם משתמש"
              placeholder="שם המשתמש החסום"
              dir="ltr"
              required
              {...enableForm.bindField("username")}
            />
          </RequestAction>
        ),
      },
      {
        id: "reset",
        title: "איפוס סיסמה נוכחית",
        tag: "מיידי",
        render: () => (
          <div className={styles.resetLayout}>
            <div className={styles.resetHero}>
              <span className={styles.resetEyebrow}>פעולה מיידית</span>
              <h3>יצירת סיסמה חדשה למשתמש הנוכחי</h3>
              <p>
                הפעולה מתבצעת מיד ומחזירה לך את הסיסמה החדשה בלי ליצור בקשת אישור.
              </p>
              <div className={styles.requestNotes}>
                <span>מה קורה בהמשך</span>
                <ul>
                  <li>המערכת מחזירה מיד סיסמה חדשה שנוצרה.</li>
                  <li>יש לשתף אותה רק דרך ערוץ מאובטח ומאושר.</li>
                  <li>אפשר לבצע איפוס נוסף אם צריך לבטל את הערך הזה.</li>
                </ul>
              </div>
              <div className={styles.actionsRow}>
                <Button
                  disabled={resetAction.loading}
                  onClick={async () => {
                    const result = await submitPasswordReset();
                    pushToast("הסיסמה אופסה בהצלחה.", "success");
                  }}
                  type="button"
                >
                  {resetAction.loading ? "יוצר..." : "אפס סיסמה"}
                </Button>
              </div>
            </div>
            {resetAction.error ? <p className={styles.error}>{resetAction.error}</p> : null}
            <div className={styles.secretPanel}>
              <span>סיסמה שנוצרה</span>
              <strong dir="auto">{resetAction.data?.new_password ?? "ממתין לאיפוס..."}</strong>
            </div>
          </div>
        ),
      },
    ];

    if (isAdmin) {
      baseActions.push({
        id: "disable",
        title: "חסימת משתמש",
        tag: "מנהל בלבד",
        render: () => (
          <RequestAction
            reasonField={disableForm.bindField("reason")}
            reasonPlaceholder="הסבר למה צריך לחסום את המשתמש הזה ואיזה סיכון או מדיניות הפעולה הזו מטפלת בהם."
            error={disableAction.error}
            loading={disableAction.loading}
            submitLabel="חסום משתמש"
            onSubmit={async (event) => {  
              const result = await submitDisableUser(event);
              if (result?.message) {
                pushToast("המשתמש הושבת בהצלחה.", "success");
              }
            }}
            variant="danger"
          >
            <Field
              label="שם משתמש"
              placeholder="שם משתמש לחסימה"
              dir="ltr"
              required
              {...disableForm.bindField("username")}
            />
          </RequestAction>
        ),
      });
    }

    return baseActions;
  }, [
    createAction.error,
    createAction.loading,
    createForm,
    disableAction.error,
    disableAction.loading,
    disableForm,
    changeHierarchyLookup.error,
    changeHierarchyLookup.loading,
    changeHierarchyLookup.options,
    changeHierarchyLookup.search,
    createHierarchyLookup.error,
    createHierarchyLookup.loading,
    createHierarchyLookup.options,
    createHierarchyLookup.search,
    enableAction.error,
    enableAction.loading,
    enableForm,
    hierarchyAction.error,
    hierarchyAction.loading,
    hierarchyForm,
    isAdmin,
    pushToast,
    resetAction.data,
    resetAction.error,
    resetAction.loading,
    submitCreateUser,
    submitDisableUser,
    submitEnableUser,
    submitHierarchyChange,
    submitPasswordReset,
  ]);

  const [activeActionId, setActiveActionId] = useState(actions[0].id);

  useEffect(() => {
    if (!actions.some((action) => action.id === activeActionId)) {
      setActiveActionId(actions[0].id);
    }
  }, [actions, activeActionId]);

  const activeAction =
    actions.find((action) => action.id === activeActionId) ?? actions[0];

  return (
    <div className={styles.layout}>
      <div className={styles.actionBar} role="tablist" aria-label="פעולות משתמש">
        {actions.map((action) => (
          <button
            key={action.id}
            type="button"
            className={
              action.id === activeActionId ? styles.actionPillActive : styles.actionPill
            }
            onClick={() => setActiveActionId(action.id)}
          >
            {action.title}
          </button>
        ))}
      </div>

      <Card
        title={activeAction.title}
        className={styles.workspace}
        action={<span className={styles.tag}>{activeAction.tag}</span>}
      >
        {activeAction.render()}
      </Card>
    </div>
  );
}

export default UserActionsPanel;
