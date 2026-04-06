import { useEffect, useMemo, useState } from "react";
import Button from "../../components/ui/Button";
import BubbleLoader from "../../components/ui/BubbleLoader";
import Card from "../../components/ui/Card";
import EmptyState from "../../components/ui/EmptyState";
import Field from "../../components/ui/Field";
import { useToast } from "../../contexts/ToastContext";
import { useGroupsData } from "./useGroupsData";
import styles from "./GroupsManager.module.css";

const GROUPS_PER_PAGE = 4;
const MEMBERS_PER_PAGE = 4;

function GroupRequestAction({
  reasonField,
  reasonPlaceholder,
  error,
  loading,
  submitLabel,
  onSubmit,
  children,
}) {
  return (
    <div className={styles.requestLayout}>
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

      <form className={styles.formPanel} onSubmit={onSubmit}>
        <div className={styles.fieldGrid}>{children}</div>
        {error ? <p className={styles.error}>{error}</p> : null}
        <div className={styles.actionsRow}>
          <Button disabled={loading} type="submit">
            {loading ? "שולח..." : submitLabel}
          </Button>
        </div>
      </form>
    </div>
  );
}

function GroupsManager() {
  const {
    groups,
    loadingGroups,
    groupsError,
    createForm,
    addUserForm,
    removeUserForm,
    changeOwnerForm,
    createAction,
    addUserAction,
    removeUserAction,
    ownerAction,
    loadGroups,
    withRequiredReason,
  } = useGroupsData();
  const { pushToast } = useToast();
  const [activeActionId, setActiveActionId] = useState("create");
  const [groupPage, setGroupPage] = useState(1);
  const [selectedGroupName, setSelectedGroupName] = useState(null);
  const [memberPage, setMemberPage] = useState(1);
  const [memberSearch, setMemberSearch] = useState("");

  const totalGroupPages = Math.max(1, Math.ceil(groups.length / GROUPS_PER_PAGE));
  const visibleGroups = useMemo(() => {
    const start = (groupPage - 1) * GROUPS_PER_PAGE;
    return groups.slice(start, start + GROUPS_PER_PAGE);
  }, [groupPage, groups]);

  const selectedGroup =
    groups.find((group) => group.name === selectedGroupName) ?? null;
  const selectedGroupMembers = selectedGroup?.members ?? [];
  const filteredMembers = useMemo(() => {
    const normalizedSearch = memberSearch.trim().toLowerCase();

    if (!normalizedSearch) {
      return selectedGroupMembers;
    }

    return selectedGroupMembers.filter((member) =>
      member.toLowerCase().includes(normalizedSearch),
    );
  }, [memberSearch, selectedGroupMembers]);
  const totalMemberPages = Math.max(
    1,
    Math.ceil(filteredMembers.length / MEMBERS_PER_PAGE),
  );
  const visibleMembers = filteredMembers.slice(
    (memberPage - 1) * MEMBERS_PER_PAGE,
    memberPage * MEMBERS_PER_PAGE,
  );
  const memberPlaceholderCount =
    visibleMembers.length > 0 && visibleMembers.length < MEMBERS_PER_PAGE
      ? MEMBERS_PER_PAGE - visibleMembers.length
      : 0;

  useEffect(() => {
    setMemberPage((current) => Math.min(current, totalMemberPages));
  }, [totalMemberPages]);

  useEffect(() => {
    setMemberSearch("");
    setMemberPage(1);
  }, [selectedGroupName]);

  const handleSubmit = (action, form, normalizeValues = (values) => values) => async (event) => {
    event.preventDefault();
    const payload = normalizeValues(form.values, action.setErrorMessage);
    if (!payload) {
      return null;
    }
    const result = await action.execute(payload);
    form.reset();
    if (result?.message) {
      const toastMap = {
        create: "הבקשה ליצירת קבוצה נשלחה.",
        add: "הבקשה להוספת משתמש לקבוצה נשלחה.",
        remove: "הבקשה להסרת משתמש מהקבוצה נשלחה.",
        owner: "הבקשה לשינוי בעלות על הקבוצה נשלחה.",
      };
      pushToast(toastMap[activeActionId] ?? "הבקשה נשלחה.", "info");
    }
    return result;
  };

  const actions = [
    {
      id: "create",
      title: "בקשה ליצירת קבוצה",
      render: () => (
        <GroupRequestAction
          reasonField={createForm.bindField("reason")}
          reasonPlaceholder="הסבר למה צריך ליצור את הקבוצה הזו ומה השימוש שלה."
          error={createAction.error}
          loading={createAction.loading}
          submitLabel="שלח בקשה ליצירת קבוצה"
          onSubmit={handleSubmit(createAction, createForm, withRequiredReason)}
        >
          <Field
            label="שם קבוצה"
            placeholder="bubble-ops"
            dir="ltr"
            required
            {...createForm.bindField("group_name")}
          />
          <Field
            label="בעלים של הקבוצה"
            placeholder="יכול להיות קבוצה או משתמש"
            dir="ltr"
            required
            {...createForm.bindField("group_owner")}
          />
        </GroupRequestAction>
      ),
    },
    {
      id: "add",
      title: "הוספת משתמש לקבוצה",
      render: () => (
        <GroupRequestAction
          reasonField={addUserForm.bindField("reason")}
          reasonPlaceholder="הסבר למה צריך להוסיף את המשתמש לקבוצה."
          error={addUserAction.error}
          loading={addUserAction.loading}
          submitLabel="שלח בקשת הוספה לקבוצה"
          onSubmit={handleSubmit(addUserAction, addUserForm, withRequiredReason)}
        >
          <Field
            label="שם קבוצה"
            placeholder="bubble-ops"
            dir="ltr"
            required
            {...addUserForm.bindField("group_name")}
          />
          <Field
            label="שם משתמש"
            placeholder="jdoe"
            dir="ltr"
            required
            {...addUserForm.bindField("username")}
          />
        </GroupRequestAction>
      ),
    },
    {
      id: "remove",
      title: "הסרת משתמש מקבוצה",
      render: () => (
        <GroupRequestAction
          reasonField={removeUserForm.bindField("reason")}
          reasonPlaceholder="הסבר למה צריך להסיר את המשתמש מהקבוצה."
          error={removeUserAction.error}
          loading={removeUserAction.loading}
          submitLabel="שלח בקשת הסרה מהקבוצה"
          onSubmit={handleSubmit(removeUserAction, removeUserForm, withRequiredReason)}
        >
          <Field
            label="שם קבוצה"
            placeholder="bubble-ops"
            dir="ltr"
            required
            {...removeUserForm.bindField("group_name")}
          />
          <Field
            label="שם משתמש"
            placeholder="jdoe"
            dir="ltr"
            required
            {...removeUserForm.bindField("username")}
          />
        </GroupRequestAction>
      ),
    },
    {
      id: "owner",
      title: "שינוי בעלות על קבוצה",
      render: () => (
        <GroupRequestAction
          reasonField={changeOwnerForm.bindField("reason")}
          reasonPlaceholder="הסבר למה צריך להעביר את הבעלות לבעלים החדש."
          error={ownerAction.error}
          loading={ownerAction.loading}
          submitLabel="שלח בקשת שינוי בעלות"
          onSubmit={handleSubmit(ownerAction, changeOwnerForm, withRequiredReason)}
        >
          <Field
            label="שם קבוצה"
            placeholder="bubble-ops"
            dir="ltr"
            required
            {...changeOwnerForm.bindField("group_name")}
          />
          <Field
            label="בעלים חדש"
            placeholder="mmanager"
            dir="ltr"
            required
            {...changeOwnerForm.bindField("new_owner")}
          />
        </GroupRequestAction>
      ),
    },
  ];

  const activeAction =
    actions.find((action) => action.id === activeActionId) ?? actions[0];

  return (
    <>
      <div className={styles.layout}>
        <Card
          title="הקבוצות הנוכחיות שלך"
          className={styles.explorerCard}
          action={
            <Button variant="secondary" type="button" onClick={loadGroups}>
              רענון
            </Button>
          }
        >
          <div className={styles.explorerContent}>
            <div className={styles.explorerSummary}>
              <strong>{groups.length}</strong>
              <span>קבוצות זמינות לצפייה</span>
            </div>
            {groupsError ? <p className={styles.error}>{groupsError}</p> : null}
            {loadingGroups ? (
              <BubbleLoader
                title="טוען קבוצות"
                subtitle="אוסף את כרטיסי הקבוצות הנוכחיות שלך..."
              />
            ) : null}
            {!loadingGroups && !groups.length ? (
              <EmptyState
                title="עדיין אין קבוצות"
                description="הקבוצות הנוכחיות שלך יופיעו כאן ברגע שהמערכת תחזיר אותן."
              />
            ) : (
              <>
                <div className={styles.groupGrid}>
                  {visibleGroups.map((group) => (
                    <button
                      key={group.name}
                      className={styles.groupTile}
                      onClick={() => {
                        setSelectedGroupName(group.name);
                      }}
                      title={group.name}
                      type="button"
                      dir="ltr"
                    >
                      <strong>{group.name}</strong>
                      <span>{group.members.length} חברים</span>
                    </button>
                  ))}
                </div>
                {groups.length > GROUPS_PER_PAGE ? (
                  <div className={styles.pagination}>
                    <Button
                      type="button"
                      variant="ghost"
                      disabled={groupPage === 1}
                      onClick={() => setGroupPage((current) => current - 1)}
                    >
                      הקודם
                    </Button>
                    <span>
                      עמוד {groupPage} מתוך {totalGroupPages}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      disabled={groupPage === totalGroupPages}
                      onClick={() => setGroupPage((current) => current + 1)}
                    >
                      הבא
                    </Button>
                  </div>
                ) : null}
              </>
            )}
          </div>
        </Card>

        <Card title={activeAction.title} className={styles.workspace}>
          <div className={styles.workspaceInner}>
            <div className={styles.actionBar} role="tablist" aria-label="פעולות על קבוצות">
              {actions.map((action) => (
                <button
                  key={action.id}
                  type="button"
                  className={
                    action.id === activeActionId
                      ? styles.actionPillActive
                      : styles.actionPill
                  }
                  onClick={() => setActiveActionId(action.id)}
                >
                  {action.title}
                </button>
              ))}
            </div>
            {activeAction.render()}
          </div>
        </Card>
      </div>

      {selectedGroup ? (
        <div
          className={styles.modalOverlay}
          onClick={() => setSelectedGroupName(null)}
          role="presentation"
        >
          <div
            className={styles.modalCard}
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={`פרטי ${selectedGroup.name}`}
          >
            <span className={styles.modalBubbleLarge} />
            <span className={styles.modalBubbleSmall} />

            <div className={styles.modalSidebar}>
              <div className={styles.modalTop}>
                <div>
                  <span className={styles.modalEyebrow}>פרטי קבוצה</span>
                  <h3 title={selectedGroup.name} dir="ltr">{selectedGroup.name}</h3>
                  <p>כאן אפשר לראות את הבעלים, מספר החברים ועמוד החברים הנוכחי במקום אחד.</p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setSelectedGroupName(null)}
                >
                  סגור
                </Button>
              </div>

              <div className={styles.modalStats}>
                <div className={styles.modalStat}>
                  <span>בעלים</span>
                  <strong dir="ltr">{selectedGroup.owner}</strong>
                </div>
                <div className={styles.modalStat}>
                  <span>סה"כ חברים</span>
                  <strong>{selectedGroupMembers.length}</strong>
                </div>
                <div className={styles.modalStat}>
                  <span>עמוד נוכחי</span>
                  <strong>
                    {memberPage} / {totalMemberPages}
                  </strong>
                </div>
              </div>
            </div>

            <div className={styles.modalMain}>
              <div className={styles.searchPanel}>
                <label className={styles.searchField}>
                  <span>חיפוש בתוך הקבוצה</span>
                  <input
                    type="text"
                    value={memberSearch}
                    onChange={(event) => {
                      setMemberSearch(event.target.value);
                      setMemberPage(1);
                    }}
                    placeholder="חיפוש שם משתמש..."
                    dir="ltr"
                  />
                </label>
              </div>

              <div className={styles.memberHeader}>
                <strong>חברים בעמוד הזה</strong>
                <span>
                  מוצגים {visibleMembers.length}
                  {memberSearch.trim() ? ` · ${filteredMembers.length} תוצאות` : ""}
                </span>
              </div>

              <div className={styles.memberList}>
                {visibleMembers.length ? (
                  <>
                    {visibleMembers.map((member) => (
                      <div key={member} className={styles.memberRow} title={member} dir="ltr">
                        <span className={styles.memberBubble} />
                        <strong>{member}</strong>
                      </div>
                    ))}
                    {Array.from({ length: memberPlaceholderCount }, (_, index) => (
                      <div
                        key={`member-placeholder-${index}`}
                        aria-hidden="true"
                        className={styles.memberPlaceholder}
                      />
                    ))}
                  </>
                ) : (
                  <div className={styles.searchEmpty}>
                    <strong>לא נמצאו משתמשים תואמים</strong>
                    <span>נסה שם משתמש אחר או נקה את החיפוש.</span>
                  </div>
                )}
              </div>

              <div className={styles.pagination}>
                <Button
                  type="button"
                  variant="ghost"
                  disabled={memberPage === 1 || !filteredMembers.length}
                  onClick={() => setMemberPage((current) => current - 1)}
                >
                  הקודם
                </Button>
                <span>
                  עמוד חברים {filteredMembers.length ? memberPage : 1} מתוך {totalMemberPages}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  disabled={memberPage === totalMemberPages || !filteredMembers.length}
                  onClick={() => setMemberPage((current) => current + 1)}
                >
                  הבא
                </Button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

export default GroupsManager;
