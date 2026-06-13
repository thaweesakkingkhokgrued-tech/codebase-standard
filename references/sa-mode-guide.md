# SA Mode Guide

SA mode สำหรับ Senior Programmer/Architect เท่านั้น ใช้เพื่อสร้างและอนุมัติ template ก่อนที่ Dev จะ generate code ได้

---

## ก่อนเริ่ม: Manifest Consistency Check

Read `manifest.yaml` แล้วตรวจว่า:
- ทุก module ที่ list ใน `manifest.yaml` มีไฟล์ `modules/<module>/template.md` จริง → ถ้าไม่มี warn SA
- ทุก contract ที่ list มีไฟล์ตาม `contracts[].file` จริง → ถ้าไม่มี warn SA

ไม่ต้อง HARD STOP — เป็นแค่ health check ก่อนเริ่มงาน

---

## Workflow A: สร้าง Module Template ใหม่

### Step 1: รับ input จาก SA
รับ input ในรูปแบบใดก็ได้:
- Requirement document → อ่านด้วย Read tool
- UI screenshot → วิเคราะห์ visual
- Verbal description → ใช้ข้อความที่ SA ให้มา

### Step 2: วิเคราะห์ scope
จาก input ระบุ:
- **Module boundary**: ไฟล์ใดบ้างที่ module นี้เป็นเจ้าของ (`scope:`)
- **Forbidden boundary**: ไฟล์ใดที่ห้ามแตะ (`forbidden_scope:`)
- **Dependencies**: module อื่นที่ต้องพึ่งพา และ contract interface ที่ต้องใช้

### Step 3: ตรวจ depends_on contracts มีอยู่จริงมั้ย
สำหรับแต่ละ dependency ใน `depends_on`:
```
Glob: contracts/<contract-file>
```
ถ้าไม่พบ → SA ต้องสร้าง contract ก่อน (ดู Step 4b)

### Step 4a: สร้าง template.md
Write ไฟล์ `modules/<module>/template.md` โดย:
- Set `status: draft` ก่อนเสมอ (ห้าม approved ตั้งแต่แรก)
- กรอก frontmatter ครบตาม [Frontmatter Schema](frontmatter-schema.md)
- เขียน requirements summary, architecture notes, และ implementation guide ในส่วน body

### Step 4b: สร้าง contract (ถ้าจำเป็น)
Write ไฟล์ `contracts/<name>.interface.ts`:
```typescript
// contracts/auth-user.interface.ts
// contract_version: "1.0"
export interface IAuthUser {
  id: string;
  email: string;
  roles: string[];
}
```
แล้ว update `manifest.yaml` เพิ่ม contract entry

### Step 5: สร้าง skeleton
Write ไฟล์ใน `modules/<module>/skeleton/` — โครงสร้างเท่านั้น ไม่มี business logic:
```typescript
// skeleton/auth.service.ts
export class AuthService {
  async login(email: string, password: string): Promise<IAuthToken> {
    throw new Error('Not implemented');
  }
}
```

### Step 6: สร้าง guide.md
Write `modules/<module>/guide.md` อธิบาย:
- เป้าหมายของ module นี้
- ข้อกำหนดพิเศษที่ Dev ต้องรู้
- Environment variables ที่ต้องมี
- Deployment checklist items อธิบาย

### Step 7: Playwright — ตาม `playwright_context`

**ถ้า `playwright_context: existing`** (มี app วิ่งอยู่แล้ว):
1. ใช้ `mcp__playwright__*` capture UI ที่ SA ระบุ → บันทึกไว้ใน `modules/<module>/ui-reference/`
2. Write `modules/<module>/tests/critical.spec.ts` — SA เขียน critical path tests ที่ครอบคลุม behavior หลัก
3. รัน tests เพื่อ verify ว่า tests ผ่านบน existing system ก่อน approve

**ถ้า `playwright_context: greenfield`** (app ยังไม่มี):
1. Write `modules/<module>/tests/critical.spec.ts` เป็น commented stub:
```typescript
// GREENFIELD STUB — Dev uncomments หลัง implement
// test('auth login returns token', async ({ page }) => {
//   await page.goto('/login');
//   await page.fill('[name=email]', 'test@example.com');
//   await page.fill('[name=password]', 'password');
//   await page.click('[type=submit]');
//   await expect(page.locator('.dashboard')).toBeVisible();
// });
```

### Step 8: Approve template
เมื่อทุกอย่างพร้อม — แก้ template.md:
- `status: draft` → `status: approved`
- `approved_date: YYYY-MM-DD`

จากนั้น update `manifest.yaml`:
```yaml
modules:
  <module>:
    current_version: "1.0"
    status: approved
    owner: "sa@company.com"
```

### Step 9: Commit และ Push
```bash
git add modules/<module>/ contracts/ manifest.yaml
git commit -m "feat(<module>): add approved template v1.0"
git push
```

---

## Workflow B: แก้ไข Template ที่มีอยู่แล้ว

### Step 1: ตรวจ active dev locks ก่อน
```
Glob: .dev-locks/<module>.lock.yaml
```
ถ้าพบ → Read lock file → แจ้ง SA ว่า Dev กำลังทำงานอยู่

SA ตัดสินใจ:
- รอให้ Dev เสร็จก่อน → หยุด
- แจ้ง Dev โดยตรง แล้วค่อย update → ดำเนินการต่อ (Dev จะเห็น version mismatch เมื่อ start session ใหม่)

### Step 2: Bump version ใน template.md
- เพิ่ม version: "1.0" → "1.1"
- แก้ `approved_date`
- ถ้า status เป็น approved อยู่แล้ว → ยัง approved (ไม่ต้อง reset เป็น draft)

### Step 3: Update manifest.yaml
```yaml
modules:
  <module>:
    current_version: "1.1"   # bump ด้วยเสมอ
```

### Step 4: Commit และ Push เหมือน Workflow A

---

## Workflow C: สร้าง Hotfix Record (Emergency MA)

ใช้เมื่อมี production bug ที่ต้องแก้ด่วน โดยไม่ต้อง bump template version

### Step 1: สร้าง hotfix file
Write `hotfixes/<module>-<id>.md`:
```yaml
---
module: auth
hotfix_id: HF-001
issue: "null token crash on expired session"
approved_date: 2026-06-13
backport_deadline: 2026-06-20
status: active
scope_override:
  - src/middleware/auth-guard.ts
---

## Problem
Session token ไม่ถูก invalidate เมื่อ expire ทำให้ middleware crash

## Fix Guidance
แก้ `auth-guard.ts` ให้ handle null token case ก่อน validate

## Backport Plan
SA ต้อง update template.md ก่อน 2026-06-20 เพื่อสะท้อน fix นี้
```

### Step 2: แจ้ง Dev ว่ามี hotfix พร้อมให้ดำเนินการ

---

## Workflow D: Emergency Override (เมื่อ SA ไม่อยู่)

สำหรับกรณีที่ production incident เกิดขึ้นและ SA ไม่สามารถ approve ได้ทัน

Dev ที่ได้รับ verbal approval จาก SA (เช่น ทาง Slack/โทรศัพท์) สามารถ:

Write `emergency-override/<module>-<timestamp>.md`:
```yaml
---
module: auth
override_by: "dev@company.com"
sa_verbal_approval: "sa@company.com"
reason: "Production crash — null token bug, SA approved via Slack at 02:15"
override_date: 2026-06-13
review_deadline: 2026-06-14
status: pending-review
---
```

**SA ต้อง review ภายใน `review_deadline`** — Read ไฟล์นี้แล้ว:
- ถ้า override ถูกต้อง → `status: reviewed`, สร้าง hotfix record อย่างเป็นทางการ
- ถ้าไม่ถูกต้อง → แจ้ง Dev และ revert
