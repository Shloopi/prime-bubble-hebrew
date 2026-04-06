import { apiRequest } from "../../api/apiClient";

export function createSystemUser(payload) {
  return apiRequest("/user/create_system_user", { method: "POST", body: payload });
}
