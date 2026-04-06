from fastapi.testclient import TestClient

from mock_api import app, reset_state

client = TestClient(app)


def auth_headers(username: str, password: str) -> dict[str, str]:
    response = client.post("/user/login", json={"username": username, "password": password})
    assert response.status_code == 200
    token = response.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def setup_function() -> None:
    reset_state()


def test_login_and_current_user_flow() -> None:
    headers = auth_headers("jdoe", "Password123!")
    response = client.get("/user/current-user", headers=headers)

    assert response.status_code == 200
    body = response.json()
    assert body["username"] == "jdoe"
    assert body["groups"] == ["bubble-users", "analysts"]
    assert body["hierarchy"] == "Analysts, CorpUsers"


def test_password_reset_updates_credentials() -> None:
    headers = auth_headers("jdoe", "Password123!")
    reset_response = client.post("/user/reset_password", headers=headers)

    assert reset_response.status_code == 200
    new_password = reset_response.json()["new_password"]

    relogin = client.post("/user/login", json={"username": "jdoe", "password": new_password})
    assert relogin.status_code == 200


def test_non_admin_cannot_disable_user() -> None:
    headers = auth_headers("jdoe", "Password123!")
    response = client.post(
        "/user/disable_user",
        json={"username": "mmanager", "reason": "Access should be suspended."},
        headers=headers,
    )

    assert response.status_code == 403


def test_admin_can_approve_create_user_request() -> None:
    requester_headers = auth_headers("jdoe", "Password123!")
    request_response = client.post(
        "/user/create",
        json={
            "username": "new.user",
            "hierarchy": "Operations, CorpUsers",
            "sn": "5678",
            "reason": "A new operator account is needed.",
        },
        headers=requester_headers,
    )

    assert request_response.status_code == 200
    request_id = request_response.json()["request"]["id"]

    admin_headers = auth_headers("aadmin", "Admin123!")
    approve_response = client.post(
        f"/admin/approvals/{request_id}/approve",
        json={},
        headers=admin_headers,
    )

    assert approve_response.status_code == 200

    second_login = client.get("/admin/approvals/history", headers=admin_headers)
    assert second_login.status_code == 200
    history = second_login.json()["requests"]
    matching_request = next(request for request in history if request["id"] == request_id)
    assert matching_request["status"] == "approved"
    assert matching_request["result"]["route"] == "user/create_user"
    assert matching_request["result"]["temporary_password"]


def test_group_request_appears_in_pending_and_decline_moves_it_to_history() -> None:
    requester_headers = auth_headers("mmanager", "Password123!")
    request_response = client.post(
        "/group/create_group",
        json={"group_name": "bubble-reviewers", "reason": "A review queue group is needed."},
        headers=requester_headers,
    )
    request_id = request_response.json()["request"]["id"]

    admin_headers = auth_headers("aadmin", "Admin123!")
    pending_response = client.get("/admin/approvals/pending", headers=admin_headers)
    assert any(request["id"] == request_id for request in pending_response.json()["requests"])

    decline_response = client.post(
        f"/admin/approvals/{request_id}/decline",
        json={"comment": "Not needed"},
        headers=admin_headers,
    )
    assert decline_response.status_code == 200

    history_response = client.get("/admin/approvals/history", headers=admin_headers)
    assert any(request["id"] == request_id and request["status"] == "declined" for request in history_response.json()["requests"])


def test_system_user_creation_goes_through_approval() -> None:
    requester_headers = auth_headers("jdoe", "Password123!")
    request_response = client.post(
        "/user/create_system_user",
        json={"username": "MTRsysU1001", "reason": "Needed for a monitored integration."},
        headers=requester_headers,
    )

    assert request_response.status_code == 200
    assert request_response.json()["request"]["status"] == "pending"

    admin_headers = auth_headers("aadmin", "Admin123!")
    approve_response = client.post(
        f"/admin/approvals/{request_response.json()['request']['id']}/approve",
        json={},
        headers=admin_headers,
    )

    assert approve_response.status_code == 200
    assert approve_response.json()["request"]["result"]["route"] == "user/create_system_user"
    assert approve_response.json()["request"]["result"]["temporary_password"]


def test_user_request_feeds_split_pending_and_history() -> None:
    headers = auth_headers("jdoe", "Password123!")

    pending_response = client.get("/user/current-requests", headers=headers)
    history_response = client.get("/user/history-requests", headers=headers)

    assert pending_response.status_code == 200
    assert history_response.status_code == 200

    pending_requests = pending_response.json()["requests"]
    history_requests = history_response.json()["requests"]

    assert pending_requests
    assert history_requests
    assert all(request["status"] == "pending" for request in pending_requests)
    assert all(request["status"] != "pending" for request in history_requests)
    assert all(request["requester"] == "jdoe" for request in pending_requests + history_requests)
    assert any((request.get("result") or {}).get("route") for request in history_requests)


def test_get_hierarchy_returns_matching_ou_values() -> None:
    headers = auth_headers("jdoe", "Password123!")

    all_response = client.get("/user/get_hierarchy", headers=headers)
    filtered_response = client.get("/user/get_hierarchy?search=cloud", headers=headers)

    assert all_response.status_code == 200
    assert filtered_response.status_code == 200
    assert all_response.json()["hierarchies"]
    assert all("," in item for item in all_response.json()["hierarchies"])
    assert all("cloud" in item.lower() for item in filtered_response.json()["hierarchies"])


def test_request_reason_is_required() -> None:
    headers = auth_headers("jdoe", "Password123!")
    response = client.post(
        "/user/create",
        json={
            "username": "new.user",
            "hierarchy": "Operations, CorpUsers",
            "sn": "5678",
            "reason": "   ",
        },
        headers=headers,
    )

    assert response.status_code == 422
