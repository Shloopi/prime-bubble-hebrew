import { useAuth } from "../../contexts/AuthContext";
import { useAsyncAction } from "../../hooks/useAsyncAction";
import { useFormState } from "../../hooks/useFormState";
import {
  disableUser,
  requestChangeHierarchy,
  requestCreateUser,
  requestEnableUser,
  resetCurrentPassword,
} from "./usersService";
import { useHierarchyLookup } from "./useHierarchyLookup";

function withRequiredReason(values, setErrorMessage) {
  const trimmedReason = values.reason?.trim();

  if (!trimmedReason) {
    setErrorMessage("יש למלא את השדה 'למה הפעולה הזו נדרשת?' לפני השליחה.");
    return null;
  }

  return { ...values, reason: trimmedReason };
}

export function useUserActions() {
  const { isAdmin } = useAuth();
  const createForm = useFormState({ username: "", hierarchy: "", sn: "", reason: "" });
  const hierarchyForm = useFormState({ hierarchy: "", reason: "" });
  const enableForm = useFormState({ username: "", reason: "" });
  const disableForm = useFormState({ username: "", reason: "" });
  const createHierarchyLookup = useHierarchyLookup();
  const changeHierarchyLookup = useHierarchyLookup();

  const createAction = useAsyncAction(requestCreateUser);
  const resetAction = useAsyncAction(resetCurrentPassword);
  const hierarchyAction = useAsyncAction(requestChangeHierarchy);
  const enableAction = useAsyncAction(requestEnableUser);
  const disableAction = useAsyncAction(disableUser);

  const submitCreateUser = async (event) => {
    event.preventDefault();
    const payload = withRequiredReason(createForm.values, createAction.setErrorMessage);
    if (!payload) {
      return null;
    }
    if (!payload.hierarchy.trim()) {
      createAction.setErrorMessage("יש לבחור היררכיה לפני השליחה.");
      return null;
    }
    if (!/^\d{9}$/.test(payload.sn.trim())) {
      createAction.setErrorMessage("מספר סידורי חייב להכיל 9 ספרות.");
      return null;
    }
    const result = await createAction.execute({
      ...payload,
      sn: payload.sn.trim(),
    });
    createForm.reset();
    return result;
  };

  const submitHierarchyChange = async (event) => {
    event.preventDefault();
    const payload = withRequiredReason(
      {
        hierarchy: hierarchyForm.values.hierarchy.trim(),
        reason: hierarchyForm.values.reason,
      },
      hierarchyAction.setErrorMessage,
    );
    if (!payload) {
      return null;
    }
    if (!payload.hierarchy) {
      hierarchyAction.setErrorMessage("יש לבחור את ההיררכיה שאליה רוצים לעבור לפני השליחה.");
      return null;
    }
    return hierarchyAction.execute(payload);
  };

  const submitEnableUser = async (event) => {
    event.preventDefault();
    const payload = withRequiredReason(enableForm.values, enableAction.setErrorMessage);
    if (!payload) {
      return null;
    }
    const result = await enableAction.execute(payload);
    enableForm.reset();
    return result;
  };

  const submitDisableUser = async (event) => {
    event.preventDefault();
    const payload = withRequiredReason(disableForm.values, disableAction.setErrorMessage);
    if (!payload) {
      return null;
    }
    const result = await disableAction.execute(payload);
    disableForm.reset();
    return result;
  };

  const submitPasswordReset = async () => resetAction.execute();

  return {
    isAdmin,
    createForm,
    hierarchyForm,
    enableForm,
    disableForm,
    createAction,
    resetAction,
    hierarchyAction,
    enableAction,
    disableAction,
    createHierarchyLookup,
    changeHierarchyLookup,
    submitCreateUser,
    submitHierarchyChange,
    submitEnableUser,
    submitDisableUser,
    submitPasswordReset,
  };
}
