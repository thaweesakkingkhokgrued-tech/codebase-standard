---
module: auth
type: module
status: approved
version: "1.0"
owner: "sa@company.com"
approved_date: 2026-06-13
requirement_refs:
  - "docs/requirements/REQ-001-authentication.md#section-3"
playwright_context: existing
depends_on:
  - module: user
    contract: contracts/auth-user.interface.ts
    contract_version: "1.0"
scope:
  - src/modules/auth/**
  - src/middleware/auth-guard.ts
forbidden_scope:
  - src/modules/payment/**
  - src/modules/user/**
playwright_baseline: tests/critical.spec.ts
coverage_tool: istanbul
min_coverage: 80
deployment_checklist:
  - "AUTH_SECRET env var set in .env.production"
  - "JWT_EXPIRY env var set (default: 24h)"
  - "Migration in migration_path runs without error"
---

# Auth Module

## Purpose
จัดการ authentication: login, logout, token refresh, session management

## Architecture
- `AuthService` — business logic (login, validate, refresh)
- `AuthController` — HTTP handlers (POST /auth/login, POST /auth/logout, POST /auth/refresh)
- `AuthGuard` — middleware ตรวจ JWT ทุก protected route

## Key Constraints
- ใช้ JWT (Bearer token) — ห้ามใช้ session cookies
- Token expiry: 24h (configurable ผ่าน JWT_EXPIRY env)
- ต้อง hash password ด้วย bcrypt (cost factor 12)
- ห้าม log password หรือ raw token ในทุกกรณี
- Error response ต้องไม่เปิดเผยว่า email มีอยู่ในระบบหรือไม่

## Interfaces
- Input: `ILoginRequest { email: string, password: string }`
- Output: `IAuthToken { accessToken: string, expiresAt: Date }`
- Depends on: `IAuthUser` จาก `contracts/auth-user.interface.ts`

## Implementation Notes
- `AuthService.login()` → verify email exists → compare password hash → generate JWT → return token
- `AuthService.refresh()` → verify existing token (allow expired) → generate new token
- `AuthGuard` → extract Bearer token → verify signature → attach user to request context
