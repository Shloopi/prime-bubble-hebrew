import { apiRequest } from "../../api/apiClient";

export function fetchGroups() {
  return apiRequest("/group/show-groups");
}

export function requestCreateGroup(payload) {
  return apiRequest("/group/create_group", { method: "POST", body: payload });
}

export function requestAddUserToGroup(payload) {
  return apiRequest("/group/add_user", { method: "POST", body: payload });
}

export function requestRemoveUserFromGroup(payload) {
  return apiRequest("/group/remove_user", { method: "POST", body: payload });
}

export function requestChangeGroupOwner(payload) {
  return apiRequest("/group/change_owner", { method: "POST", body: payload });
}
