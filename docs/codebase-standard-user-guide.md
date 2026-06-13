# Codebase Standard Skill — User Guide
# คู่มือการใช้งาน `/codebase-standard` Skill

> Version: 1.0 | Last updated: 2026-06-13

---

## 1. Overview — ภาพรวมและปัญหาที่แก้ได้

### ปัญหาที่เกิดขึ้นใน Large Codebase

เมื่อทีม dev หลายคนใช้ AI (Claude) ช่วยเขียนโค้ดในโปรเจกต์ขนาดใหญ่ มักเกิดปัญหาเหล่านี้:

- AI เขียนโค้ดที่ขัดกับ architecture ที่วางไว้
- โค้ดข้ามไปแตะ module อื่นที่ไม่ควรแตะ
- ไม่มี contract ชัดเจนระหว่าง module
- Dev หลายคนทำงาน module เดียวกันพร้อมกัน เกิด conflict
- ไม่มี standard ว่า AI ต้องรู้อะไรก่อนเขียนโค้ด

### วิธีที่ Skill นี้แก้ปัญหา

`/codebase-standard` แบ่งบทบาทออกเป็น 2 roles:

| Role | Command | หน้าที่ |
|------|---------|---------|
| **SA (Senior Architect)** | `/codebase-standard sa` | สร้าง template, กำหนด scope, อนุมัติ |
| **Dev** | `/codebase-standard dev <module>` | ดึง template ที่อนุมัติแล้ว, สร้างโค้ดภายใน scope |

Central repository (`.codebase-standard/`) ทำหน้าที่เป็น "source of truth" ระหว่าง SA และ Dev

### ใครใช้ Skill นี้

- **SA / Tech Lead**: ใช้ SA mode เพื่อออกแบบและควบคุม module structure
- **Dev**: ใช้ Dev mode เพื่อ implement ตาม template ที่ SA อนุมัติแล้ว
- **Team ที่มี Dev หลายคน** ทำงานบน codebase เดียวกัน

---

## 2. Setup — การติดตั้งและตั้งค่า

### 2.1 ติดตั้ง Skill

```bash
# ใน Claude Code session
/init
```

จากนั้นเพิ่ม skill ผ่าน Claude Code skill manager หรือวาง skill file ไว้ที่:
```
~/.claude/skills/codebase-standard.md
```

### 2.2 สร้าง Central Repository

Central repo คือ git repo แยกต่างหาก (หรือ subdirectory) ที่เก็บ templates, contracts, และ manifests

```bash
# สร้าง central repo
mkdir my-project-standards
cd my-project-standards
git init

# สร้าง structure พื้นฐาน
mkdir -p .codebase-standard/modules
mkdir -p .codebase-standard/contracts
mkdir -p .codebase-standard/references
mkdir -p .codebase-standard/.dev-locks
mkdir -p .codebase-standard/hotfixes
mkdir -p .codebase-standard/emergency-override
```

### 2.3 สร้างไฟล์ Manifest

สร้าง `.codebase-standard/manifest.yaml`:

```yaml
# manifest.yaml — Version registry (source of truth)
version: "1.0"
project: "my-project"
created: "2026-06-13"

modules:
  # จะเพิ่มตอน SA สร้าง module template
  # auth:
  #   version: "1.2"
  #   status: approved
  #   owner: "sa-team"

contracts:
  # จะเพิ่มตอนสร้าง contract interfaces
```

### 2.4 กำหนด STANDARD.md

สร้าง `.codebase-standard/STANDARD.md` — นี่คือ global coding conventions ที่ Claude จะต้องปฏิบัติตามทุก module:

```markdown
# STANDARD.md — Global Coding Conventions

## Naming Conventions
- Functions: camelCase (e.g., `getUserById`)
- Classes: PascalCase (e.g., `UserService`)
- Files: kebab-case (e.g., `user-service.ts`)
- Constants: UPPER_SNAKE_CASE (e.g., `MAX_RETRY_COUNT`)

## Error Handling
- ใช้ Result type หรือ throw typed errors เสมอ
- ห้าม swallow errors โดยไม่ log
- Log format: `[MODULE][FUNCTION] message | context`

## Logging
- ใช้ structured logging (JSON)
- ระดับ: debug, info, warn, error
- ต้องมี correlationId ใน every log entry

## TypeScript
- strict mode เสมอ
- ห้ามใช้ `any` โดยไม่มี comment อธิบาย
- Export interfaces แยกจาก implementation
```

### 2.5 สร้าง SKILL.md

สร้าง `.codebase-standard/SKILL.md` — entry point ของ skill:

```markdown
# SKILL.md

This skill manages AI-assisted development in large codebases.

## Modes
- SA mode: `/codebase-standard sa`
- Dev mode: `/codebase-standard dev <module-name>`

## Central Repo Path
[path to .codebase-standard directory]
```

### 2.6 Commit Initial Setup

```bash
git add .
git commit -m "chore: initialize codebase-standard central repo"
git push origin main
```

---

## 3. SA Mode — Getting Started

### เริ่มต้น: สร้าง Module Template ครั้งแรก

สมมติว่าต้องการสร้าง template สำหรับ `auth` module

#### Step 1: เปิด SA Mode

```
/codebase-standard sa
```

Claude จะถามข้อมูลเกี่ยวกับ module ที่ต้องการสร้าง

#### Step 2: ให้ข้อมูล Requirements

คุณสามารถให้ข้อมูลในรูปแบบใดก็ได้:
- คำอธิบายธรรมดา
- UI screenshot
- Figma link
- Existing API spec

ตัวอย่าง input:

```
Module: auth
Purpose: JWT-based authentication with refresh tokens
Scope: src/modules/auth/**
Must NOT touch: src/modules/payment/**, src/database/migrations/**
Dependencies: UserService (contract needed), TokenService (internal)
Tests: Must test login, logout, refresh token flows
```

#### Step 3: Claude สร้าง Template Files

Claude จะสร้างไฟล์ต่อไปนี้ใน central repo:

```
.codebase-standard/
├── modules/
│   └── auth/
│       ├── template.md          ← YAML frontmatter + description
│       ├── guide.md             ← Dev instructions
│       ├── tests/
│       │   └── critical.spec.ts ← Playwright tests
│       └── skeleton/
│           ├── auth.service.ts  ← Code skeleton
│           └── auth.types.ts    ← Type definitions
└── contracts/
    └── user.interface.ts        ← Cross-module interface
```

**ตัวอย่าง template.md ที่ Claude สร้าง:**

```markdown
---
module: auth
version: "1.0"
status: draft
owner: sa-team
created: 2026-06-13
scope:
  - src/modules/auth/**
  - src/types/auth.types.ts
forbidden_scope:
  - src/modules/payment/**
  - src/database/migrations/**
playwright_context: greenfield
contracts:
  - user.interface.ts
---

# Auth Module Template

## Purpose
JWT-based authentication with refresh token support.

## What Dev Must Implement
1. `AuthService.login(credentials)` — validate and issue tokens
2. `AuthService.logout(userId)` — invalidate refresh token
3. `AuthService.refresh(refreshToken)` — rotate tokens

## Constraints
- Token expiry: access=15m, refresh=7d
- Store refresh tokens in Redis, not database
- ห้าม implement payment logic ใน module นี้
```

#### Step 4: Review และ Approve Template

**สำคัญมาก**: Status เริ่มต้นเสมอคือ `draft` — Dev ไม่สามารถใช้ได้จนกว่า SA จะเปลี่ยนเป็น `approved`

หลัง review แล้ว ให้ SA แก้ไข template.md:

```yaml
status: approved   # เปลี่ยนจาก draft → approved
```

และอัปเดต manifest.yaml:

```yaml
modules:
  auth:
    version: "1.0"
    status: approved
    owner: sa-team
    approved_date: "2026-06-13"
```

#### Step 5: Commit และ Push

```bash
cd [central-repo-path]
git add .codebase-standard/modules/auth/
git add .codebase-standard/manifest.yaml
git commit -m "feat(auth): add approved module template v1.0"
git push origin main
```

Dev สามารถเริ่มทำงานได้ทันทีหลัง push

---

## 4. SA Mode — Change Management

### 4.1 อัปเดต Template (Version Bump)

เมื่อต้องแก้ requirement หลัง approve แล้ว:

```
/codebase-standard sa
> Update auth module template — add email verification flow
```

Claude จะ:
1. อ่าน template.md ปัจจุบัน
2. แสดง diff ของการเปลี่ยนแปลง
3. Bump version (1.0 → 1.1)
4. ตั้ง status กลับเป็น `draft` ระหว่าง review

**อัปเดต manifest.yaml ด้วยเสมอ:**

```yaml
modules:
  auth:
    version: "1.1"    # ← bump version
    status: approved
    changelog:
      - version: "1.1"
        date: "2026-06-13"
        change: "Added email verification flow"
```

**หมายเหตุ**: Dev ที่กำลัง implement อยู่จะพบ CHECK B fail — ต้อง communicate กับ Dev ก่อน bump version

### 4.2 Hotfix Fast-Track

เมื่อพบ critical bug ที่ต้อง fix เร่งด่วน โดยไม่ผ่าน normal workflow:

```
/codebase-standard sa
> Hotfix: auth module has SQL injection in login endpoint — critical
```

Claude จะสร้าง `.codebase-standard/hotfixes/auth-HF001.md`:

```markdown
---
module: auth
hotfix_id: HF001
severity: critical
created: 2026-06-13
status: active
---

# Hotfix: SQL Injection in Login

## Problem
Login endpoint concatenates user input directly into query string.

## Fix Required
Use parameterized queries in `AuthService.login()`.

## Fast-Track Approval
Approved by: [SA name]
Bypass normal review: YES
Dev must apply before: 2026-06-14T00:00:00Z
```

Dev จะเห็น hotfix นี้ใน CHECK E (warn only — ไม่ block แต่ต้องรับรู้)

### 4.3 Emergency Override

กรณีที่ต้องการให้ Dev เขียนโค้ดออกนอก scope ที่กำหนด (เช่น hotfix ฉุกเฉิน):

SA ต้องสร้าง override record ด้วยตนเองใน `.codebase-standard/emergency-override/`:

```bash
# สร้างไฟล์ override
cat > .codebase-standard/emergency-override/auth-2026-06-13T1430.md << 'EOF'
---
module: auth
timestamp: 2026-06-13T14:30:00Z
authorized_by: [SA name]
expires: 2026-06-13T18:00:00Z
---

# Emergency Override

## Reason
Critical production outage — payment callback hitting auth endpoints.

## Permitted Scope Extension
- src/modules/payment/auth-bridge.ts (ONE FILE ONLY)

## Restrictions
- Read-only access to payment module
- Must revert within 4 hours
- Requires post-mortem
EOF

git add .
git commit -m "emergency: auth override for payment bridge [expires 18:00]"
git push
```

---

## 5. Dev Mode — Getting Started

### เริ่มต้น: Pull Template และ Generate Code

#### Step 1: ตรวจสอบว่า Template Approved แล้ว

```bash
# ดู manifest.yaml ก่อน
cat [central-repo-path]/.codebase-standard/manifest.yaml
```

#### Step 2: เปิด Dev Mode

```
/codebase-standard dev auth
```

Claude จะรัน CHECK A-E โดยอัตโนมัติ (ดูรายละเอียดใน Section 6)

#### Step 3: ดู Check Results

ถ้าทุก check ผ่าน จะเห็น output แบบนี้:

```
[CHECK A] ✓ Template status: approved
[CHECK B] ✓ Version match: manifest=1.0, template=1.0
[CHECK C] ✓ Contract files: user.interface.ts (v1.0) ✓
[CHECK D] ✓ No active dev lock
[CHECK E] ⚠ Active hotfixes: HF001 (critical) — please review before proceeding

Proceeding with code generation...
Creating dev lock: .codebase-standard/.dev-locks/auth.lock.yaml
```

#### Step 4: Claude Generate Code

Claude อ่าน template.md, guide.md, skeleton/, และ contracts/ แล้วสร้างโค้ดเฉพาะภายใน scope ที่กำหนด:

```
Generating files in scope:
  ✓ src/modules/auth/auth.service.ts
  ✓ src/modules/auth/auth.types.ts
  ✓ src/modules/auth/auth.controller.ts

Forbidden scope check:
  src/modules/payment/** — NOT TOUCHED ✓
```

#### Step 5: Playwright Tests รัน

```
Running Playwright tests...
[tests/critical.spec.ts]
  ✓ login with valid credentials
  ✓ login with invalid credentials returns 401
  ✓ logout invalidates token
  ✓ refresh token rotates successfully
  ✗ refresh with expired token (FAILED)

1 test failed — reviewing generated code...
```

Claude จะแก้ไขโค้ดจนกว่าทุก test ผ่าน

#### Step 6: Release Dev Lock

เมื่อ generation เสร็จและ tests ผ่านทั้งหมด:

```
Releasing dev lock: .codebase-standard/.dev-locks/auth.lock.yaml
✓ Lock released. Files ready for review.
```

---

## 6. Dev Mode — Understanding the Checks

### CHECK A: Template Status

**ตรวจสอบ**: `template.md` frontmatter field `status == approved`

**ถ้า FAIL:**
```
[CHECK A] ✗ Template status: draft
STOP: Template has not been approved by SA.
Contact your SA to approve the auth module template.
```

**วิธีแก้**: ติดต่อ SA ให้เปลี่ยน `status: draft` → `status: approved` แล้ว push

---

### CHECK B: Version Match

**ตรวจสอบ**: version ใน `template.md` frontmatter ตรงกับ `manifest.yaml`

**ถ้า FAIL:**
```
[CHECK B] ✗ Version mismatch
  template.md: version="1.0"
  manifest.yaml: auth.version="1.1"
STOP: Template is out of date. Pull latest from central repo.
```

**วิธีแก้**:
```bash
cd [central-repo-path]
git pull origin main
# แล้วรัน /codebase-standard dev auth อีกครั้ง
```

ถ้ายังไม่ตรง แสดงว่า template.md ถูกแก้ไขโดยไม่ได้อัปเดต manifest — แจ้ง SA

---

### CHECK C: Contract Files

**ตรวจสอบ**: ไฟล์ contract ที่ระบุใน `template.md` frontmatter มีอยู่จริง และ version ตรงกัน

**ถ้า FAIL:**
```
[CHECK C] ✗ Contract file missing: user.interface.ts
STOP: Required contract not found in .codebase-standard/contracts/
```

หรือ:
```
[CHECK C] ✗ Contract version mismatch: user.interface.ts
  required: v1.2
  found: v1.0
STOP: Contract is outdated.
```

**วิธีแก้**:
1. Pull latest central repo: `git pull origin main`
2. ถ้ายังไม่มี — SA ต้องสร้าง contract ก่อน
3. ถ้า version ไม่ตรง — SA ต้องอัปเดต contract หรืออัปเดต template ให้ reference version ที่ถูกต้อง

---

### CHECK D: Dev Lock

**ตรวจสอบ**: ไม่มีไฟล์ `.codebase-standard/.dev-locks/auth.lock.yaml` ที่ยังไม่หมดอายุ

**ถ้า FAIL:**
```
[CHECK D] ✗ Active dev lock detected
  Locked by: jane@company.com
  Started: 2026-06-13T09:00:00Z
  Expected completion: 2026-06-13T12:00:00Z
STOP: Another developer is currently working on auth module.
Contact jane@company.com before proceeding.
```

**วิธีแก้**:
1. ติดต่อ developer ที่ hold lock
2. รอให้ lock ถูก release (หลัง generation เสร็จ)
3. ถ้า developer หยุดทำงานแล้วแต่ลืม release — SA สามารถ delete lock file ได้:
   ```bash
   rm [central-repo-path]/.codebase-standard/.dev-locks/auth.lock.yaml
   git add . && git commit -m "fix: release stale lock for auth module" && git push
   ```

---

### CHECK E: Active Hotfixes

**ตรวจสอบ**: ดู hotfix files สำหรับ module นี้

**พฤติกรรม**: เป็นเพียง **warning** — ไม่ block การทำงาน

```
[CHECK E] ⚠ Active hotfixes for auth:
  - HF001 (critical): SQL Injection in Login — must apply before: 2026-06-14
  
WARNING: Review hotfix requirements before generating code.
Proceeding in 5 seconds... (Ctrl+C to abort)
```

**สิ่งที่ต้องทำ**: อ่าน hotfix file และตรวจสอบว่า code ที่ generate จะ address หรือไม่ขัดกับ hotfix

---

## 7. Playwright Integration

### 7.1 สองโหมดของ Playwright

**`playwright_context: greenfield`** (default สำหรับ module ใหม่)
- สร้าง test environment ใหม่จาก scratch
- ไม่ต้อง depend on existing app state
- เหมาะสำหรับ module ที่เพิ่งสร้างใหม่

**`playwright_context: existing`**
- ใช้ existing running app
- Tests expect app to be running ที่ specific URL
- เหมาะสำหรับการแก้ไข module ที่มีอยู่แล้ว

### 7.2 เมื่อไหร่ Tests รัน

```
Code Generation → [auto] Playwright Tests → [if fail] Auto-fix → [if pass] Release Lock
```

Tests รัน **อัตโนมัติ** หลัง code generation เสมอ — ไม่สามารถ skip ได้

### 7.3 ตัวอย่าง critical.spec.ts

```typescript
// .codebase-standard/modules/auth/tests/critical.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Auth Module — Critical Paths', () => {
  test('login with valid credentials returns tokens', async ({ request }) => {
    const response = await request.post('/api/auth/login', {
      data: { email: 'test@example.com', password: 'ValidPass123!' }
    });
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body).toHaveProperty('accessToken');
    expect(body).toHaveProperty('refreshToken');
  });

  test('login with invalid credentials returns 401', async ({ request }) => {
    const response = await request.post('/api/auth/login', {
      data: { email: 'test@example.com', password: 'wrong' }
    });
    expect(response.status()).toBe(401);
  });

  test('refresh token rotates successfully', async ({ request }) => {
    // ... test implementation
  });
});
```

### 7.4 ถ้า Tests Fail

Claude จะพยายาม auto-fix สูงสุด 3 รอบ ถ้ายังไม่ผ่าน:

```
[PLAYWRIGHT] Tests failed after 3 fix attempts
Remaining failures:
  ✗ refresh with expired token — expected 401, got 500

Dev lock maintained. Inspect generated code and fix manually:
  src/modules/auth/auth.service.ts:89
  
Run manually: npx playwright test tests/critical.spec.ts
```

Dev lock ยังคงอยู่จนกว่าคุณจะ release เอง:

```bash
rm [central-repo-path]/.codebase-standard/.dev-locks/auth.lock.yaml
git add . && git commit -m "fix: release lock after manual intervention" && git push
```

---

## 8. FAQ / Troubleshooting

### Q1: SA อนุมัติแล้ว แต่ Dev CHECK A ยังบอก draft อยู่

**สาเหตุ**: Dev ยังไม่ได้ pull latest จาก central repo

**แก้:**
```bash
cd [central-repo-path]
git pull origin main
# ตรวจสอบ
grep "status:" .codebase-standard/modules/auth/template.md
```

---

### Q2: CHECK B fail แม้จะ pull แล้ว

**สาเหตุ**: SA แก้ไข manifest.yaml แต่ลืมอัปเดต version ใน template.md ด้วย (หรือกลับกัน)

**แก้**: SA ต้องตรวจสอบและทำให้ตรงกัน:

```bash
# ดู version ใน manifest
grep -A3 "auth:" .codebase-standard/manifest.yaml

# ดู version ใน template
grep "^version:" .codebase-standard/modules/auth/template.md
```

---

### Q3: Lock ค้างอยู่ เจ้าของไม่อยู่แล้ว

**แก้**: SA delete lock file:

```bash
cat .codebase-standard/.dev-locks/auth.lock.yaml  # ดูข้อมูลก่อน
rm .codebase-standard/.dev-locks/auth.lock.yaml
git add . && git commit -m "fix: remove stale lock (owner unreachable)" && git push
```

---

### Q4: Claude พยายามเขียนไฟล์นอก scope

**พฤติกรรมที่ถูกต้อง**: Claude จะ HARD STOP และ report:

```
FORBIDDEN SCOPE VIOLATION DETECTED
Attempted write: src/modules/payment/payment.service.ts
This path matches forbidden_scope pattern: src/modules/payment/**
Generation halted. No files were written.
```

ถ้า Claude เขียนออกนอก scope ได้ — นี่คือ bug ของ skill ให้แจ้ง SA ทันที

---

### Q5: Playwright tests ไม่รันเลย

**ตรวจสอบ:**
```bash
# ตรวจว่า Playwright ติดตั้งแล้ว
npx playwright --version

# ตรวจว่าไฟล์ test มีอยู่
ls .codebase-standard/modules/auth/tests/
```

ถ้าไม่มีไฟล์ test — SA ต้องสร้างก่อน template จะใช้ได้

---

### Q6: ต้องการเพิ่ม scope หลัง template approved แล้ว

**วิธีที่ถูกต้อง (SA):**
1. แก้ไข `template.md` — เพิ่ม path ใน `scope:`
2. Bump version: 1.0 → 1.1
3. อัปเดต `manifest.yaml`
4. ตั้ง `status: approved` (ถ้า minor change ไม่ต้อง re-review)
5. Push

**ห้ามทำ**: Dev แก้ไข scope เอง — template.md อยู่ใน central repo ที่ SA ควบคุม

---

### Q7: Dev สองคน checkout module เดียวกันพร้อมกัน

คนแรกที่รัน `/codebase-standard dev auth` จะได้ lock
คนที่สองจะเจอ CHECK D fail พร้อมชื่อคนแรก

```
[CHECK D] ✗ Active dev lock detected
  Locked by: alice@company.com
  Started: 2026-06-13T10:00:00Z
```

ติดต่อ alice เพื่อ coordinate หรือรอให้ lock release

---

### Q8: ต้องการ rollback template เป็น version เก่า

```bash
# ดู git history ของ template
cd [central-repo-path]
git log --oneline .codebase-standard/modules/auth/

# Restore version เก่า
git checkout [commit-hash] -- .codebase-standard/modules/auth/template.md

# แก้ manifest ให้ตรงกัน
# ... edit manifest.yaml

git add . && git commit -m "revert(auth): rollback template to v1.0" && git push
```

---

## 9. Quick Reference — Cheat Sheet

### Commands

```bash
# SA Mode
/codebase-standard sa                    # เปิด SA mode (สร้าง/แก้ template)

# Dev Mode
/codebase-standard dev <module>         # เปิด Dev mode สำหรับ module นั้น
/codebase-standard dev auth             # ตัวอย่าง: module auth
```

### Key Files

| File | ใครเป็นเจ้าของ | หน้าที่ |
|------|---------------|---------|
| `.codebase-standard/SKILL.md` | SA | Skill entry point |
| `.codebase-standard/STANDARD.md` | SA | Global coding conventions |
| `.codebase-standard/manifest.yaml` | SA | Version registry (source of truth) |
| `.codebase-standard/modules/<m>/template.md` | SA | Module spec + frontmatter gate |
| `.codebase-standard/modules/<m>/guide.md` | SA | Dev implementation guide |
| `.codebase-standard/modules/<m>/skeleton/` | SA | Code skeleton |
| `.codebase-standard/modules/<m>/tests/critical.spec.ts` | SA | Playwright tests |
| `.codebase-standard/contracts/<name>.interface.ts` | SA | Cross-module interfaces |
| `.codebase-standard/.dev-locks/<m>.lock.yaml` | Dev (auto) | Active session lock |
| `.codebase-standard/hotfixes/<m>-<id>.md` | SA | Emergency fix records |
| `.codebase-standard/emergency-override/<m>-<ts>.md` | SA | Scope override records |

### Template Frontmatter Fields

```yaml
module: auth                          # Module name (required)
version: "1.0"                        # Must match manifest.yaml (required)
status: draft | approved              # draft=blocked, approved=open (required)
owner: sa-team                        # SA owner (required)
scope:                                # Paths Claude CAN write (required)
  - src/modules/auth/**
forbidden_scope:                      # Paths Claude CANNOT write — HARD STOP (optional)
  - src/modules/payment/**
playwright_context: greenfield | existing  # Test environment type (required)
contracts:                            # Required contract files (optional)
  - user.interface.ts
```

### CHECK A-E Summary

| Check | ตรวจสอบอะไร | ถ้า Fail |
|-------|-------------|---------|
| **A** | `status == approved` | STOP — ติดต่อ SA |
| **B** | version ใน template == manifest | STOP — pull latest |
| **C** | contract files มีอยู่ + version ตรง | STOP — ติดต่อ SA |
| **D** | ไม่มี active dev lock | STOP — ติดต่อ Dev ที่ hold lock |
| **E** | แสดง active hotfixes | WARN only — อ่านและดำเนินการต่อ |

### SA Workflow Summary

```
Input (requirements/screenshot)
  → /codebase-standard sa
  → Claude สร้าง template (status: draft)
  → SA review
  → SA เปลี่ยน status: approved
  → SA อัปเดต manifest.yaml
  → git push
  → Dev สามารถทำงานได้
```

### Dev Workflow Summary

```
/codebase-standard dev <module>
  → [CHECK A] template approved?
  → [CHECK B] version match?
  → [CHECK C] contracts exist?
  → [CHECK D] no active lock?
  → [CHECK E] show hotfixes (warn)
  → Create dev lock
  → Claude generates code (within scope only)
  → Playwright tests run
  → [if pass] Release lock
  → [if fail] Auto-fix (3 attempts) → manual intervention
```

### ติดต่อเมื่อต้องการความช่วยเหลือ

- **CHECK A/B/C fail**: ติดต่อ SA
- **CHECK D fail**: ติดต่อ Dev ที่ hold lock
- **Playwright fail ซ้ำ**: แก้ไขโค้ด manually แล้ว release lock
- **Scope violation**: หยุดทันที ติดต่อ SA เพื่อขอ emergency override

---

*คู่มือนี้ครอบคลุม codebase-standard skill v1.0 | สำหรับ version ใหม่กว่า ดู SKILL.md ใน central repo*
