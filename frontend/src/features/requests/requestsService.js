import { apiRequest } from "../../api/apiClient";

export function fetchCurrentRequests() {
  return apiRequest("/user/current-requests");
}

export function fetchHistoryRequests() {
  return apiRequest("/user/history-requests");
}
