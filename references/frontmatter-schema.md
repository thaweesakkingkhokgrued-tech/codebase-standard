# Template Frontmatter Schema

Field reference สำหรับ `modules/<module>/template.md`

---

## ตัวอย่างครบ

```yaml
---
module: auth
type: module
status: approved
version: "1.2"
owner: "sa@company.com"
approved_date: 2026-06-13
requirement_refs:
  - "docs/requirements/REQ-001-auth.md#section-3"
ui_reference: ui-reference/login-screen.png
playwright_context: existing
depends_on:
  - module: user
    contract: contracts/auth-user.interface.ts
    contract_version: "1.0"
scope:
  - src/modules/auth/**
forbidden_scope:
  - src/modules/payment/**
  - src/modules/billing/**
playwright_baseline: tests/critical.spec.ts
coverage_tool: istanbul
min_coverage: 80
migration_path: src/modules/auth/migrations/
deployment_checklist:
  - "Migration script exists at migration_path"
  - "AUTH_SECRET env var documented in guide.md"
  - "Rollback procedure defined in guide.md"
---
```

---

## Field Reference

### Required Fields

| Field | Type | Description |
|---|---|---|
| `module` | string | ชื่อ module ตรงกับ directory name |
| `type` | `module` \| `shared` | `module` = feature module, `shared` = shared utilities |
| `status` | `draft` \| `approved` | Dev mode อ่านได้เฉพาะ `approved` เท่านั้น |
| `version` | string (semver) | ต้องตรงกับ `manifest.yaml` |
| `owner` | string | email/ID ของ SA ที่รับผิดชอบ |
| `scope` | string[] | Glob patterns ของไฟล์ที่ module นี้เป็นเจ้าของ |

### Optional Fields

| Field | Type | Description |
|---|---|---|
| `approved_date` | date (YYYY-MM-DD) | วันที่ SA อนุมัติ |
| `requirement_refs` | string[] | Link ไปยัง requirement documents (รวม section anchor) |
| `ui_reference` | string | Path ไปยัง UI screenshot ใน `ui-reference/` |
| `playwright_context` | `existing` \| `greenfield` | ควบคุม Playwright behavior — ดูด้านล่าง |
| `forbidden_scope` | string[] | Glob patterns ที่ห้าม generate code เด็ดขาด |
| `playwright_baseline` | string | Path ไปยัง critical tests file |
| `coverage_tool` | `istanbul` \| `v8` | Coverage measurement tool |
| `min_coverage` | number (0-100) | Coverage threshold — fail ถ้าต่ำกว่านี้ |
| `migration_path` | string | Path ไปยัง DB migration directory |
| `deployment_checklist` | string[] | รายการที่ Dev ต้อง verify ก่อน deploy |

### `depends_on` Field

Array ของ module dependencies:

```yaml
depends_on:
  - module: user                              # ชื่อ module ที่ depend
    contract: contracts/auth-user.interface.ts  # path ไปยัง TypeScript interface
    contract_version: "1.0"                   # version ที่ expect (ต้องตรง manifest)
```

Dev mode CHECK C จะ verify ว่า contract file มีอยู่จริง และ version ตรง manifest

---

## `playwright_context` Values

### `existing`
- App กำลังวิ่งอยู่แล้ว
- SA capture UI screenshots และ run tests ก่อน approve
- Dev run tests หลัง generate เสร็จ — ต้องผ่านทั้งหมด

### `greenfield`
- App ยังไม่มี หรือ module นี้เป็น feature ใหม่ทั้งหมด
- SA เขียน test stubs เป็น commented code
- Dev uncomment ทีละ test หลัง implement ส่วนนั้นเสร็จ
- Dev run tests ที่ uncomment แล้ว ต้องผ่านก่อน commit

---

## Versioning Rules

- version ใช้ format `"MAJOR.MINOR"` (ไม่ใช่ semver เต็ม)
- Bump `MINOR` เมื่อแก้ implementation guide, เพิ่ม/ลด scope
- Bump `MAJOR` เมื่อเปลี่ยน contract interface หรือ forbidden_scope
- ทุกครั้งที่ bump version ต้อง update `manifest.yaml` ด้วย

---

## manifest.yaml Structure (reference)

```yaml
modules:
  auth:
    current_version: "1.2"
    status: approved
    owner: "sa@company.com"
  user:
    current_version: "1.0"
    status: approved
    owner: "sa@company.com"

contracts:
  auth-user:
    current_version: "1.0"
    file: contracts/auth-user.interface.ts

shared:
  current_version: "1.0"
  status: approved
```
