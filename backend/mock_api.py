from datetime import datetime, timedelta, timezone
import secrets
from typing import Annotated, Any
from uuid import uuid4

import jwt
from fastapi import Body, Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel, ConfigDict, StringConstraints

SECRET_KEY = "bubble-local-dev-secret"
ALGORITHM = "HS256"
ACCESS_TOKEN_MINUTES = 60 * 8
ADMIN_USERNAME = "aadmin"

app = FastAPI(title="Bubble Mock API", version="0.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

security = HTTPBearer(auto_error=False)

state: dict[str, Any] = {}

ReasonText = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1)]


class LoginRequest(BaseModel):
    username: str
    password: str


class UserCreateRequest(BaseModel):
    username: str
    hierarchy: str
    sn: str
    reason: ReasonText


class HierarchyChangeRequest(BaseModel):
    hierarchy: str
    reason: ReasonText


class UsernameRequest(BaseModel):
    username: str
    reason: ReasonText


class CreateSystemUserRequest(BaseModel):
    username: str
    reason: ReasonText


class GroupCreateRequest(BaseModel):
    group_name: str
    reason: ReasonText


class GroupMembershipRequest(BaseModel):
    group_name: str
    username: str
    reason: ReasonText


class GroupOwnerRequest(BaseModel):
    group_name: str
    new_owner: str
    reason: ReasonText


class DecisionRequest(BaseModel):
    comment: str | None = None


class ApprovalRequestModel(BaseModel):
    model_config = ConfigDict(extra="allow")

    id: str
    action: str
    description: str
    requester: str
    target_type: str
    target_name: str
    status: str
    created_at: str
    decided_at: str | None
    approver: str | None
    timeline: list[dict[str, Any]]
    payload: dict[str, Any]
    result: dict[str, Any] | None = None
    reason: str | None = None


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def generate_password(prefix: str = "Bubble") -> str:
    return f"{prefix}{secrets.token_urlsafe(8)}!"


def make_name(username: str) -> str:
    return " ".join(part.capitalize() for part in username.replace(".", " ").split())


def create_token(user: dict[str, Any]) -> str:
    payload = {
        "sub": user["username"],
        "role": user["role"],
        "exp": datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_MINUTES),
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def serialize_user(user: dict[str, Any]) -> dict[str, Any]:
    return {
        "username": user["username"],
        "name": user["name"],
        "hierarchy": user["hierarchy"],
        "sn": user["sn"],
        "role": user["role"],
        "active": user["active"],
        "groups": list(user["groups"]),
    }


def require_user(username: str) -> dict[str, Any]:
    user = state["users"].get(username)
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")
    return user


def require_group(group_name: str) -> dict[str, Any]:
    group = state["groups"].get(group_name)
    if not group:
        raise HTTPException(status_code=404, detail="Group not found.")
    return group


def build_request(
    *,
    action: str,
    description: str,
    requester: str,
    target_type: str,
    target_name: str,
    payload: dict[str, Any],
    reason: str | None = None,
) -> dict[str, Any]:
    request = ApprovalRequestModel(
        id=str(uuid4())[:8],
        action=action,
        description=description,
        requester=requester,
        target_type=target_type,
        target_name=target_name,
        status="pending",
        created_at=now_iso(),
        decided_at=None,
        approver=ADMIN_USERNAME,
        payload=payload,
        reason=reason,
        timeline=[
            {
                "step": "submitted",
                "status": "completed",
                "actor": requester,
                "timestamp": now_iso(),
            },
            {
                "step": "admin_review",
                "status": "pending",
                "actor": ADMIN_USERNAME,
                "timestamp": now_iso(),
            },
        ],
    ).model_dump()
    state["approvals"].append(request)
    return request


def recent_first(requests: list[dict[str, Any]]) -> list[dict[str, Any]]:
    return sorted(requests, key=lambda request: request["created_at"], reverse=True)


def apply_request_effect(request: dict[str, Any]) -> dict[str, Any]:
    payload = request["payload"]
    action = request["action"]

    if action == "create_user":
        username = payload["username"]
        if username in state["users"]:
            raise HTTPException(status_code=409, detail="User already exists.")
        temp_password = generate_password("User")
        state["users"][username] = {
            "username": username,
            "password": temp_password,
            "name": make_name(username),
            "hierarchy": payload["hierarchy"],
            "sn": payload["sn"],
            "role": "user",
            "active": True,
            "groups": [],
        }
        return {
            "route": "user/create_user",
            "message": f"User {username} created successfully.",
            "created_username": username,
            "temporary_password": temp_password,
        }

    if action == "change_hierarchy":
        user = require_user(request["requester"])
        user["hierarchy"] = payload["hierarchy"]
        return {
            "route": "user/change_hierarchy",
            "message": f"Hierarchy updated for {user['username']}.",
            "updated_hierarchy": payload["hierarchy"],
        }

    if action == "enable_user":
        user = require_user(payload["username"])
        user["active"] = True
        return {
            "route": "user/enable_user",
            "message": f"User {user['username']} enabled successfully.",
            "username": user["username"],
            "active": user["active"],
        }

    if action == "create_group":
        group_name = payload["group_name"]
        if group_name in state["groups"]:
            raise HTTPException(status_code=409, detail="Group already exists.")
        requester = require_user(request["requester"])
        state["groups"][group_name] = {
            "name": group_name,
            "owner": requester["username"],
            "members": [requester["username"]],
        }
        if group_name not in requester["groups"]:
            requester["groups"].append(group_name)
        return {
            "route": "group/create_group",
            "message": f"Group {group_name} created successfully.",
            "group_name": group_name,
            "owner": requester["username"],
        }

    if action == "add_user_to_group":
        group = require_group(payload["group_name"])
        user = require_user(payload["username"])
        if user["username"] not in group["members"]:
            group["members"].append(user["username"])
        if group["name"] not in user["groups"]:
            user["groups"].append(group["name"])
        return {
            "route": "group/add_user",
            "message": f"Added {user['username']} to {group['name']}.",
            "group_name": group["name"],
            "username": user["username"],
        }

    if action == "remove_user_from_group":
        group = require_group(payload["group_name"])
        user = require_user(payload["username"])
        group["members"] = [member for member in group["members"] if member != user["username"]]
        user["groups"] = [group_name for group_name in user["groups"] if group_name != group["name"]]
        return {
            "route": "group/remove_user",
            "message": f"Removed {user['username']} from {group['name']}.",
            "group_name": group["name"],
            "username": user["username"],
        }

    if action == "change_group_owner":
        group = require_group(payload["group_name"])
        user = require_user(payload["new_owner"])
        group["owner"] = user["username"]
        if group["name"] not in user["groups"]:
            user["groups"].append(group["name"])
        if user["username"] not in group["members"]:
            group["members"].append(user["username"])
        return {
            "route": "group/change_owner",
            "message": f"Owner updated for {group['name']}.",
            "group_name": group["name"],
            "new_owner": user["username"],
        }

    if action == "create_system_user":
        username = payload["username"]
        if any(item["username"] == username for item in state["system_users"]):
            raise HTTPException(status_code=409, detail="System user already exists.")
        temp_password = generate_password("Svc")
        state["system_users"].append(
            {
                "username": username,
                "password": temp_password,
                "created_at": now_iso(),
                "created_by": request["requester"],
            }
        )
        return {
            "route": "user/create_system_user",
            "message": f"System user {username} created successfully.",
            "username": username,
            "temporary_password": temp_password,
        }

    raise HTTPException(status_code=400, detail="Unsupported approval action.")


def resolve_request(request_id: str, admin_user: dict[str, Any], approved: bool, comment: str | None) -> dict[str, Any]:
    request = next((item for item in state["approvals"] if item["id"] == request_id), None)
    if not request:
        raise HTTPException(status_code=404, detail="Request not found.")
    if request["status"] != "pending":
        raise HTTPException(status_code=400, detail="Request is already resolved.")

    decided_at = now_iso()
    next_status = "approved" if approved else "declined"
    next_timeline = {
        "step": "admin_review",
        "status": next_status,
        "actor": admin_user["username"],
        "timestamp": decided_at,
        "comment": comment,
    }

    request["status"] = next_status
    request["decided_at"] = decided_at
    request["approver"] = admin_user["username"]
    request["timeline"][-1] = next_timeline

    if approved:
        result = apply_request_effect(request)
        request["result"] = result
        request["timeline"].append(
            {
                "step": "backend_apply",
                "status": "completed",
                "actor": "backend",
                "timestamp": decided_at,
                "comment": result["message"],
            }
        )
    else:
        request["result"] = None

    return request


def seed_resolved_request(
    *,
    action: str,
    description: str,
    requester: str,
    target_type: str,
    target_name: str,
    payload: dict[str, Any],
    approved: bool,
    comment: str | None = None,
    reason: str | None = None,
) -> None:
    request = build_request(
        action=action,
        description=description,
        requester=requester,
        target_type=target_type,
        target_name=target_name,
        payload=payload,
        reason=reason,
    )
    resolve_request(request["id"], state["users"][ADMIN_USERNAME], approved=approved, comment=comment)


def reset_state() -> None:
    hierarchy_options = [
        "Analysts, CorpUsers",
        "Operations, CorpUsers",
        "ServiceDesk, CorpUsers",
        "Engineering, CorpUsers",
        "Finance, CorpUsers",
        "HR, CorpUsers",
        "IdentityAdmins, Privileged",
        "ProjectDelivery, CorpUsers",
        "SecurityReview, CorpUsers",
        "CloudOps, CorpUsers",
        "Platform, CorpUsers",
        "DataServices, CorpUsers",
    ]
    manager_extra_groups = [f"mgr-bubble-{index:02d}" for index in range(1, 21)]
    demo_users = {
        f"buser{index:02d}": {
            "username": f"buser{index:02d}",
            "password": "Password123!",
            "name": f"Bubble User {index:02d}",
            "hierarchy": hierarchy_options[index % len(hierarchy_options)],
            "sn": f"30{index:02d}",
            "role": "user",
            "active": True,
            "groups": ["bubble-users"],
        }
        for index in range(1, 65)
    }
    long_named_demo_users = {
        f"bubblemember{index:02d}": {
            "username": f"bubblemember{index:02d}",
            "password": "Password123!",
            "name": f"Bubble Member Extended {index:02d}",
            "hierarchy": hierarchy_options[(index + 4) % len(hierarchy_options)],
            "sn": f"41{index:02d}",
            "role": "user",
            "active": True,
            "groups": ["bubble-users"],
        }
        for index in range(1, 51)
    }

    state["users"] = {
        "jdoe": {
            "username": "jdoe",
            "password": "Password123!",
            "name": "Jordan Doe",
            "hierarchy": "Analysts, CorpUsers",
            "sn": "1001",
            "role": "user",
            "active": True,
            "groups": ["bubble-users", "analysts"],
        },
        "mmanager": {
            "username": "mmanager",
            "password": "Password123!",
            "name": "Maya Manager",
            "hierarchy": "Operations, CorpUsers",
            "sn": "2001",
            "role": "user",
            "active": True,
            "groups": ["bubble-users", "ops-leads", *manager_extra_groups],
        },
        ADMIN_USERNAME: {
            "username": ADMIN_USERNAME,
            "password": "Admin123!",
            "name": "Ariel Admin",
            "hierarchy": "IdentityAdmins, Privileged",
            "sn": "9001",
            "role": "admin",
            "active": True,
            "groups": ["bubble-admins", "ops-leads"],
        },
        **demo_users,
        **long_named_demo_users,
    }
    state["groups"] = {
        "bubble-users": {
            "name": "bubble-users",
            "owner": "mmanager",
            "members": ["jdoe", "mmanager", *demo_users.keys(), *long_named_demo_users.keys()],
        },
        "analysts": {
            "name": "analysts",
            "owner": "mmanager",
            "members": ["jdoe"],
        },
        "ops-leads": {
            "name": "ops-leads",
            "owner": ADMIN_USERNAME,
            "members": ["mmanager", ADMIN_USERNAME],
        },
        "bubble-admins": {
            "name": "bubble-admins",
            "owner": ADMIN_USERNAME,
            "members": [ADMIN_USERNAME],
        },
        **{
            group_name: {
                "name": group_name,
                "owner": "mmanager",
                "members": ["mmanager"],
            }
            for group_name in manager_extra_groups
        },
    }
    state["hierarchies"] = hierarchy_options
    state["system_users"] = []
    state["approvals"] = []
    build_request(
        action="create_group",
        description="Create group bubble-archive",
        requester="mmanager",
        target_type="group",
        target_name="bubble-archive",
        payload={"group_name": "bubble-archive"},
        reason="Archive older project data in a separate group.",
    )
    build_request(
        action="change_hierarchy",
        description="Change hierarchy for jdoe to Operations, CorpUsers",
        requester="jdoe",
        target_type="user",
        target_name="jdoe",
        payload={"hierarchy": "Operations, CorpUsers"},
        reason="User needs temporary elevated access for a project rollout.",
    )
    build_request(
        action="create_system_user",
        description="Create system user MTRsysU1042",
        requester="jdoe",
        target_type="system_user",
        target_name="MTRsysU1042",
        payload={"username": "MTRsysU1042"},
        reason="Needed for a monitored integration account.",
    )

    for index in range(1, 19):
        requester = "jdoe" if index % 2 else "mmanager"
        approved = index % 3 != 0

        if index % 4 == 1:
            username = f"hist.user{index:02d}"
            seed_resolved_request(
                action="create_user",
                description=f"Create user {username}",
                requester=requester,
                target_type="user",
                target_name=username,
                payload={
                    "username": username,
                    "hierarchy": hierarchy_options[index % len(hierarchy_options)],
                    "sn": f"80{index:02d}",
                },
                approved=approved,
                comment="Seeded historical request.",
                reason=f"Seeded reason for creating {username}.",
            )
        elif index % 4 == 2:
            seed_resolved_request(
                action="change_hierarchy",
                description=f"Change hierarchy for {requester} to {hierarchy_options[(index + 2) % len(hierarchy_options)]}",
                requester=requester,
                target_type="user",
                target_name=requester,
                payload={"hierarchy": hierarchy_options[(index + 2) % len(hierarchy_options)]},
                approved=approved,
                comment="Seeded historical request.",
                reason=f"Seeded reason for changing hierarchy on {requester}.",
            )
        elif index % 4 == 3:
            seed_resolved_request(
                action="enable_user",
                description=f"Enable user {'jdoe' if requester == 'mmanager' else 'mmanager'}",
                requester=requester,
                target_type="user",
                target_name="jdoe" if requester == "mmanager" else "mmanager",
                payload={"username": "jdoe" if requester == "mmanager" else "mmanager"},
                approved=approved,
                comment="Seeded historical request.",
                reason="Seeded reason for restoring access.",
            )
        else:
            system_username = f"MTRsysU5{index:03d}"
            seed_resolved_request(
                action="create_system_user",
                description=f"Create system user {system_username}",
                requester=requester,
                target_type="system_user",
                target_name=system_username,
                payload={"username": system_username},
                approved=approved,
                comment="Seeded historical request.",
                reason=f"Seeded reason for creating {system_username}.",
            )


reset_state()


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(security),
) -> dict[str, Any]:
    if not credentials:
        raise HTTPException(status_code=401, detail="Missing authentication token.")

    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
    except jwt.InvalidTokenError as exc:
        raise HTTPException(status_code=401, detail="Invalid authentication token.") from exc

    username = payload.get("sub")
    if not username or username not in state["users"]:
        raise HTTPException(status_code=401, detail="Invalid authentication token.")

    user = state["users"][username]
    if not user["active"]:
        raise HTTPException(status_code=403, detail="User is disabled.")
    return user


def get_admin_user(current_user: dict[str, Any] = Depends(get_current_user)) -> dict[str, Any]:
    if current_user["role"] != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin access required.")
    return current_user


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/user/login")
def login(payload: LoginRequest) -> dict[str, Any]:
    user = state["users"].get(payload.username)
    if not user or user["password"] != payload.password:
        raise HTTPException(status_code=401, detail="Invalid username or password.")
    if not user["active"]:
        raise HTTPException(status_code=403, detail="User is disabled.")

    return {
        "access_token": create_token(user),
        "token_type": "bearer",
        "user": serialize_user(user),
    }


@app.get("/user/current-user")
async def current_user(current_user: dict[str, Any] = Depends(get_current_user)) -> dict[str, Any]:
    return serialize_user(current_user)


@app.get("/user/get_hierarchy")
async def get_hierarchy(
    search: str = "",
    current_user: dict[str, Any] = Depends(get_current_user),
) -> dict[str, Any]:
    del current_user
    normalized_search = search.strip().lower()
    hierarchies = state.get("hierarchies", [])

    if normalized_search:
        hierarchies = [
            hierarchy
            for hierarchy in hierarchies
            if normalized_search in hierarchy.lower()
        ]

    return {"hierarchies": hierarchies}


@app.get("/user/current-requests")
async def current_requests(current_user: dict[str, Any] = Depends(get_current_user)) -> dict[str, Any]:
    requests = [
        request
        for request in state["approvals"]
        if request["requester"] == current_user["username"] and request["status"] == "pending"
    ]
    return {"requests": recent_first(requests)}


@app.get("/user/history-requests")
async def history_requests(current_user: dict[str, Any] = Depends(get_current_user)) -> dict[str, Any]:
    requests = [
        request
        for request in state["approvals"]
        if request["requester"] == current_user["username"] and request["status"] != "pending"
    ]
    return {"requests": recent_first(requests)}


@app.post("/user/reset_password")
def reset_password(current_user: dict[str, Any] = Depends(get_current_user)) -> dict[str, Any]:
    new_password = generate_password("Reset")
    current_user["password"] = new_password
    return {"message": "Password reset completed.", "new_password": new_password}


@app.post("/user/create")
def create_user_request(
    payload: UserCreateRequest,
    current_user: dict[str, Any] = Depends(get_current_user),
) -> dict[str, Any]:
    if payload.username in state["users"]:
        raise HTTPException(status_code=409, detail="User already exists.")
    request = build_request(
        action="create_user",
        description=f"Create user {payload.username}",
        requester=current_user["username"],
        target_type="user",
        target_name=payload.username,
        payload=payload.model_dump(),
        reason=payload.reason,
    )
    return {"message": "User creation request submitted.", "request": request}


@app.post("/user/change_hierarchy")
def change_hierarchy_request(
    payload: HierarchyChangeRequest,
    current_user: dict[str, Any] = Depends(get_current_user),
) -> dict[str, Any]:
    request = build_request(
        action="change_hierarchy",
        description=f"Change hierarchy for {current_user['username']} to {payload.hierarchy}",
        requester=current_user["username"],
        target_type="user",
        target_name=current_user["username"],
        payload=payload.model_dump(),
        reason=payload.reason,
    )
    return {"message": "Hierarchy change request submitted.", "request": request}


@app.post("/user/enable_user")
def enable_user_request(
    payload: UsernameRequest,
    current_user: dict[str, Any] = Depends(get_current_user),
) -> dict[str, Any]:
    require_user(payload.username)
    request = build_request(
        action="enable_user",
        description=f"Enable user {payload.username}",
        requester=current_user["username"],
        target_type="user",
        target_name=payload.username,
        payload=payload.model_dump(),
        reason=payload.reason,
    )
    return {"message": "Enable user request submitted.", "request": request}


@app.post("/user/disable_user")
def disable_user(
    payload: UsernameRequest,
    admin_user: dict[str, Any] = Depends(get_admin_user),
) -> dict[str, Any]:
    user = require_user(payload.username)
    user["active"] = False
    return {
        "message": f"User {payload.username} disabled by {admin_user['username']}.",
        "status": "disabled",
    }


@app.post("/user/create_system_user")
async def create_system_user(
    payload: CreateSystemUserRequest,
    current_user: dict[str, Any] = Depends(get_current_user),
) -> dict[str, Any]:
    if any(item["username"] == payload.username for item in state["system_users"]):
        raise HTTPException(status_code=409, detail="System user already exists.")
    request = build_request(
        action="create_system_user",
        description=f"Create system user {payload.username}",
        requester=current_user["username"],
        target_type="system_user",
        target_name=payload.username,
        payload=payload.model_dump(),
        reason=payload.reason,
    )
    return {"message": "System user request submitted.", "request": request}


@app.post("/group/create_group")
def create_group_request(
    payload: GroupCreateRequest,
    current_user: dict[str, Any] = Depends(get_current_user),
) -> dict[str, Any]:
    if payload.group_name in state["groups"]:
        raise HTTPException(status_code=409, detail="Group already exists.")
    request = build_request(
        action="create_group",
        description=f"Create group {payload.group_name}",
        requester=current_user["username"],
        target_type="group",
        target_name=payload.group_name,
        payload=payload.model_dump(),
        reason=payload.reason,
    )
    return {"message": "Group creation request submitted.", "request": request}


@app.post("/group/add_user")
def add_user_to_group_request(
    payload: GroupMembershipRequest,
    current_user: dict[str, Any] = Depends(get_current_user),
) -> dict[str, Any]:
    require_group(payload.group_name)
    require_user(payload.username)
    request = build_request(
        action="add_user_to_group",
        description=f"Add {payload.username} to {payload.group_name}",
        requester=current_user["username"],
        target_type="group",
        target_name=payload.group_name,
        payload=payload.model_dump(),
        reason=payload.reason,
    )
    return {"message": "Add-to-group request submitted.", "request": request}


@app.post("/group/remove_user")
def remove_user_from_group_request(
    payload: GroupMembershipRequest,
    current_user: dict[str, Any] = Depends(get_current_user),
) -> dict[str, Any]:
    require_group(payload.group_name)
    require_user(payload.username)
    request = build_request(
        action="remove_user_from_group",
        description=f"Remove {payload.username} from {payload.group_name}",
        requester=current_user["username"],
        target_type="group",
        target_name=payload.group_name,
        payload=payload.model_dump(),
        reason=payload.reason,
    )
    return {"message": "Remove-from-group request submitted.", "request": request}


@app.post("/group/change_owner")
def change_group_owner_request(
    payload: GroupOwnerRequest,
    current_user: dict[str, Any] = Depends(get_current_user),
) -> dict[str, Any]:
    require_group(payload.group_name)
    require_user(payload.new_owner)
    request = build_request(
        action="change_group_owner",
        description=f"Change owner of {payload.group_name} to {payload.new_owner}",
        requester=current_user["username"],
        target_type="group",
        target_name=payload.group_name,
        payload=payload.model_dump(),
        reason=payload.reason,
    )
    return {"message": "Group owner change request submitted.", "request": request}


@app.get("/group/show-groups")
async def show_groups(current_user: dict[str, Any] = Depends(get_current_user)) -> dict[str, Any]:
    groups = [
        state["groups"][group_name]
        for group_name in current_user["groups"]
        if group_name in state["groups"]
    ]
    return {"groups": groups}


@app.get("/admin/approvals/pending")
async def pending_approvals(admin_user: dict[str, Any] = Depends(get_admin_user)) -> dict[str, Any]:
    del admin_user
    requests = [request for request in state["approvals"] if request["status"] == "pending"]
    return {"requests": recent_first(requests)}


@app.get("/admin/approvals/history")
async def approval_history(admin_user: dict[str, Any] = Depends(get_admin_user)) -> dict[str, Any]:
    del admin_user
    requests = [request for request in state["approvals"] if request["status"] != "pending"]
    return {"requests": recent_first(requests)}


@app.post("/admin/approvals/{request_id}/approve")
def approve_approval_request(
    request_id: str,
    payload: DecisionRequest = Body(default_factory=DecisionRequest),
    admin_user: dict[str, Any] = Depends(get_admin_user),
) -> dict[str, Any]:
    request = resolve_request(request_id, admin_user, approved=True, comment=payload.comment)
    return {"message": "Request approved.", "request": request}


@app.post("/admin/approvals/{request_id}/decline")
def decline_approval_request(
    request_id: str,
    payload: DecisionRequest = Body(default_factory=DecisionRequest),
    admin_user: dict[str, Any] = Depends(get_admin_user),
) -> dict[str, Any]:
    request = resolve_request(request_id, admin_user, approved=False, comment=payload.comment)
    return {"message": "Request declined.", "request": request}
