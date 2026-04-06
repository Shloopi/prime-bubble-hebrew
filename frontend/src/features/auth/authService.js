import { apiRequest } from "../../api/apiClient";

export function loginUser(credentials) {
  return apiRequest("/user/login", {
    method: "POST",
    body: credentials,
  });
}

export function fetchCurrentUser(token) {
  return apiRequest("/user/current-user", {
    token,
  });
}
