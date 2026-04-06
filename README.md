# Bubble

Bubble is a React + FastAPI foundation for managing users, groups, system users, and admin approvals.

## Structure

- `frontend/`: React SPA built with Vite
- `backend/`: FastAPI mock backend for local development

## Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend reads `VITE_API_BASE_URL` and defaults to `http://localhost:8000`.

Demo accounts:

- `jdoe` / `Password123!`
- `mmanager` / `Password123!`
- `aadmin` / `Admin123!`

## Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn mock_api:app --reload
```

## Tests

Frontend:

```bash
cd frontend
npm test
```

Backend:

```bash
cd backend
pytest
```

## Real Backend Integration

When replacing the mock API with your real backend, these are the main things to check.

### Main integration points

- Set `VITE_API_BASE_URL` for the real backend base URL.
- The frontend currently stores the JWT in a browser cookie and sends it as `Authorization: Bearer <token>`.
- If your backend uses `HttpOnly` cookies instead of returning a token in the body, update the frontend auth flow to use `credentials: "include"` instead.
- The frontend expects hierarchy values in display format like `Operations, CorpUsers`, not raw AD strings with `OU=` / `DC=`.
- The create-group form currently sends `group_owner`. If your backend does not support that field, either add support or remove it from the frontend request.

### Auth contract

#### `POST /user/login`

Request:

```json
{
  "username": "string",
  "password": "string"
}
```

Response expected by frontend:

```json
{
  "access_token": "string",
  "token_type": "bearer",
  "user": {
    "username": "string",
    "name": "string",
    "hierarchy": "string",
    "sn": "string",
    "role": "string",
    "active": true,
    "groups": ["string"]
  }
}
```

#### `GET /user/current-user`

Response expected:

```json
{
  "username": "string",
  "name": "string",
  "hierarchy": "string",
  "sn": "string",
  "role": "string",
  "active": true,
  "groups": ["string"]
}
```

Notes:

- `role === "admin"` enables admin screens and admin-only actions.
- `active` is used for status display.

### User routes

#### `GET /user/get_hierarchy?search=...`

Response expected:

```json
{
  "hierarchies": ["Operations, CorpUsers", "CloudOps, CorpUsers"]
}
```

Notes:

- Blank search should return all hierarchy options.
- Backend should ideally return cleaned display values.

#### `POST /user/create`

Request:

```json
{
  "username": "string",
  "hierarchy": "string",
  "sn": "123456789",
  "reason": "string"
}
```

Frontend rules:

- `sn` must be exactly 9 digits.
- `reason` is required.

Expected response:

```json
{
  "message": "string",
  "request": {
    "id": "string",
    "status": "pending",
    "created_at": "ISO datetime",
    "target_name": "string"
  }
}
```

#### `POST /user/reset_password`

Expected response:

```json
{
  "message": "string",
  "new_password": "string"
}
```

#### `POST /user/change_hierarchy`

Request:

```json
{
  "hierarchy": "string",
  "reason": "string"
}
```

Expected response:

```json
{
  "message": "string",
  "request": {
    "id": "string",
    "status": "pending",
    "created_at": "ISO datetime"
  }
}
```

#### `POST /user/enable_user`

Request:

```json
{
  "username": "string",
  "reason": "string"
}
```

Expected response:

```json
{
  "message": "string",
  "request": {
    "id": "string",
    "status": "pending",
    "created_at": "ISO datetime"
  }
}
```

#### `POST /user/disable_user`

Request:

```json
{
  "username": "string",
  "reason": "string"
}
```

Expected response:

```json
{
  "message": "string"
}
```

Note:

- The frontend currently treats disable-user as an immediate admin action, not an approval request.

#### `POST /user/create_system_user`

Request:

```json
{
  "username": "MTRsysU1234",
  "reason": "string"
}
```

Frontend rules:

- Must match `MTRsysUXXXX` exactly, where `X` is a digit.
- `reason` is required.

Expected response:

```json
{
  "message": "string",
  "request": {
    "id": "string",
    "status": "pending",
    "created_at": "ISO datetime",
    "target_name": "string"
  }
}
```

#### `GET /user/current-requests`

#### `GET /user/history-requests`

Both routes should return:

```json
{
  "requests": [
    {
      "id": "string",
      "description": "string",
      "requester": "string",
      "target_name": "string",
      "status": "pending | approved | declined",
      "created_at": "ISO datetime",
      "reason": "string",
      "timeline": [
        {
          "step": "string",
          "status": "string",
          "actor": "string",
          "timestamp": "ISO datetime"
        }
      ],
      "result": {
        "temporary_password": "string"
      }
    }
  ]
}
```

Notes:

- `result` is optional, but if a request was applied and created a user or system user, returning the created password there allows the history screen to show it.
- The UI displays `temporary_password` as `Password`.

### Group routes

#### `GET /group/show-groups`

Response expected:

```json
{
  "groups": [
    {
      "name": "string",
      "owner": "string",
      "members": ["string"]
    }
  ]
}
```

#### `POST /group/create_group`

Request:

```json
{
  "group_name": "string",
  "group_owner": "string",
  "reason": "string"
}
```

Expected response:

```json
{
  "message": "string",
  "request": {
    "id": "string",
    "status": "pending",
    "created_at": "ISO datetime"
  }
}
```

#### `POST /group/add_user`

Request:

```json
{
  "group_name": "string",
  "username": "string",
  "reason": "string"
}
```

#### `POST /group/remove_user`

Request:

```json
{
  "group_name": "string",
  "username": "string",
  "reason": "string"
}
```

#### `POST /group/change_owner`

Request:

```json
{
  "group_name": "string",
  "new_owner": "string",
  "reason": "string"
}
```

For all three routes above, expected response:

```json
{
  "message": "string",
  "request": {
    "id": "string",
    "status": "pending",
    "created_at": "ISO datetime"
  }
}
```

### Admin approval routes

The current frontend expects these routes:

- `GET /admin/approvals/pending`
- `GET /admin/approvals/history`
- `POST /admin/approvals/:id/approve`
- `POST /admin/approvals/:id/decline`

List route response expected:

```json
{
  "requests": [
    {
      "id": "string",
      "description": "string",
      "requester": "string",
      "target_name": "string",
      "status": "pending | approved | declined",
      "created_at": "ISO datetime",
      "reason": "string",
      "timeline": [],
      "result": {}
    }
  ]
}
```

Approve and decline response can be minimal, for example:

```json
{
  "message": "string"
}
```

If your backend already exposes approval routes under different URLs, update:

- `frontend/src/features/approvals/approvalsService.js`

### Frontend files most likely to update during merge

- `frontend/src/api/config.js`
- `frontend/src/api/apiClient.js`
- `frontend/src/contexts/AuthContext.jsx`
- `frontend/src/utils/tokenStorage.js`
- `frontend/src/features/auth/authService.js`
- `frontend/src/features/users/usersService.js`
- `frontend/src/features/groups/groupsService.js`
- `frontend/src/features/systemUsers/systemUsersService.js`
- `frontend/src/features/requests/requestsService.js`
- `frontend/src/features/approvals/approvalsService.js`

### Error handling

The frontend error handling prefers these fields from failed responses:

- `detail`
- `message`

If neither exists, the frontend falls back to a generic error message.
