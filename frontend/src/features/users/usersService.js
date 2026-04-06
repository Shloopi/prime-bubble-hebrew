import { apiRequest } from "../../api/apiClient";

export function requestCreateUser(payload) {
  return apiRequest("/user/create", { method: "POST", body: payload });
}

export function fetchHierarchyOptions(search = "") {
  const params = new URLSearchParams();
  if (search.trim()) {
    params.set("search", search.trim());
  }

  const suffix = params.toString() ? `?${params.toString()}` : "";
  return apiRequest(`/user/get_hierarchy${suffix}`);
}

export function resetCurrentPassword() {
  return apiRequest("/user/reset_password", { method: "POST" });
}

export function requestChangeHierarchy(payload) {
  return apiRequest("/user/change_hierarchy", { method: "POST", body: payload });
}

export function requestEnableUser(payload) {
  return apiRequest("/user/enable_user", { method: "POST", body: payload });
}

export function disableUser(payload) {
  return apiRequest("/user/disable_user", { method: "POST", body: payload });
}
