import { useFormState } from "../../hooks/useFormState";
import { useAsyncAction } from "../../hooks/useAsyncAction";
import { createSystemUser } from "./systemUsersService";

function withRequiredReason(values, setErrorMessage) {
  const trimmedReason = values.reason?.trim();

  if (!trimmedReason) {
    setErrorMessage("יש למלא את השדה 'למה הפעולה הזו נדרשת?' לפני השליחה.");
    return null;
  }

  return { ...values, reason: trimmedReason };
}

export function useSystemUserCreator() {
  const form = useFormState({ username: "", systemname: "",reason: "" });
  const action = useAsyncAction(createSystemUser);

  const submit = async (event) => {
    event.preventDefault();
    const payload = withRequiredReason(form.values, action.setErrorMessage);
    if (!payload) {
      return null;
    }
    const result = await action.execute(payload);
    form.reset();
    return result;
  };

  return { form, action, submit };
}
