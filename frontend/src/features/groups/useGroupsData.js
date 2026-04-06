import { useEffect, useState } from "react";
import { useAsyncAction } from "../../hooks/useAsyncAction";
import { useFormState } from "../../hooks/useFormState";
import {
  fetchGroups,
  requestAddUserToGroup,
  requestChangeGroupOwner,
  requestCreateGroup,
  requestRemoveUserFromGroup,
} from "./groupsService";

function withRequiredReason(values, setErrorMessage) {
  const trimmedReason = values.reason?.trim();

  if (!trimmedReason) {
    setErrorMessage("יש למלא את השדה 'למה הפעולה הזו נדרשת?' לפני השליחה.");
    return null;
  }

  return { ...values, reason: trimmedReason };
}

export function useGroupsData() {
  const [groups, setGroups] = useState([]);
  const [loadingGroups, setLoadingGroups] = useState(true);
  const [groupsError, setGroupsError] = useState("");

  const createForm = useFormState({ group_name: "", group_owner: "", reason: "" });
  const addUserForm = useFormState({ group_name: "", username: "", reason: "" });
  const removeUserForm = useFormState({ group_name: "", username: "", reason: "" });
  const changeOwnerForm = useFormState({ group_name: "", new_owner: "", reason: "" });

  const createAction = useAsyncAction(requestCreateGroup);
  const addUserAction = useAsyncAction(requestAddUserToGroup);
  const removeUserAction = useAsyncAction(requestRemoveUserFromGroup);
  const ownerAction = useAsyncAction(requestChangeGroupOwner);

  const loadGroups = async () => {
    setLoadingGroups(true);
    setGroupsError("");
    try {
      const result = await fetchGroups();
      setGroups(result.groups ?? []);
    } catch (caughtError) {
      setGroupsError(
        caughtError instanceof Error ? caughtError.message : "לא ניתן לטעון את הקבוצות.",
      );
    } finally {
      setLoadingGroups(false);
    }
  };

  useEffect(() => {
    loadGroups();
  }, []);

  return {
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
  };
}
