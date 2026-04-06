import { apiRequest } from "../../api/apiClient";

export function fetchPendingApprovals() {
  return apiRequest("/admin/approvals/pending");
}

export function fetchApprovalHistory() {
  return apiRequest("/admin/approvals/history");
}

export function approveRequest(requestId) {
  return apiRequest(`/admin/approvals/${requestId}/approve`, {
    method: "POST",
    body: {},
  });
}

export function declineRequest(requestId) {
  return apiRequest(`/admin/approvals/${requestId}/decline`, {
    method: "POST",
    body: {},
  });
}
