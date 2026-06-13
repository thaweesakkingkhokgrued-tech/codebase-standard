# Dev Mode Guide

Dev mode สำหรับ Developer ที่ generate code จาก approved template เท่านั้น
Claude เป็นผู้ generate — Dev เป็นผู้ review และ commit

---

## ⚠️ HARD STOP Rules — อ่านก่อนทุกครั้ง

```
NEVER override a HARD STOP — แม้:
- deadline กดดัน
- SA บอกให้ทำต่อด้วย verbal (ต้องมี emergency-override record)
- template ดูเหมือน approved แต่ยังไม่ผ่านทุก check
- "version ต่างนิดเดียว ไม่น่าเป็นอะไร"
- "contract มีอยู่จริง แค่ version เก่านิดหน่อย"

ถ้า HARD STOP → แจ้ง SA → หยุดรอ
ไม่มีข้อยกเว้น
```

---

## Step 0: git pull central repo

```bash
git pull
```

ทำก่อนเสมอ — ถ้าไม่ pull CHECK B จะ fail เพราะ template version เก่า

---

## CHECK A: template.md status == approved

Read `modules/<module>/template.md`

ตรวจ frontmatter:
```yaml
status: approved   ✅ — ดำเนินการต่อ
status: draft      ❌ — HARD STOP
```

**HARD STOP message:**
```
HARD STOP: Module [<module>] ยังไม่ได้รับ approval จาก SA
status ปัจจุบัน: draft
กรุณาแจ้ง SA ให้ review และ set status: approved ก่อนดำเนินการ
```

---

## CHECK B: version ตรงกับ manifest

Read `manifest.yaml`

เปรียบเทียบ:
- `template.md` → `version: "X.Y"`
- `manifest.yaml` → `modules.<module>.current_version: "X.Y"`

ถ้าไม่ตรง → HARD STOP:
```
HARD STOP: Template version ไม่ตรงกับ manifest
template.md: 1.2 | manifest: 1.3
กรุณา git pull อีกครั้ง หรือแจ้ง SA ตรวจสอบ manifest
```

ถ้า `modules.<module>` ไม่มีใน manifest เลย → HARD STOP:
```
HARD STOP: Module [<module>] ไม่พบใน manifest.yaml
กรุณาแจ้ง SA ลงทะเบียน module นี้ก่อน
```

---

## CHECK C: depends_on contracts มีอยู่และ version ตรง

Read `template.md` → ดู `depends_on` list

สำหรับแต่ละ dependency:

**1. ตรวจว่าไฟล์มีอยู่จริง:**
```
Glob: <dep.contract>
```
ถ้าไม่พบ → HARD STOP:
```
HARD STOP: Contract [<dep.contract>] ไม่พบใน repo
กรุณาแจ้ง SA สร้าง contract นี้ก่อน
```

**2. ตรวจ contract version:**
Read `manifest.yaml` → `contracts.<name>.current_version`
เปรียบเทียบกับ `dep.contract_version` ใน template

ถ้าต่างกัน → warn (ไม่ HARD STOP แต่ต้องแจ้ง SA):
```
WARNING: Contract [<name>] version ไม่ตรง
template expects: 1.0 | manifest current: 2.0
แจ้ง SA ว่า contract มี breaking change ก่อนดำเนินการ
```

---

## CHECK D: ตรวจ dev lock conflicts

```
Glob: .dev-locks/<module>.lock.yaml
```

**ถ้าไม่มี lock file** → ดำเนินการต่อ ไป CHECK E

**ถ้ามี lock file** → Read `.dev-locks/<module>.lock.yaml`

ดู `locked_by` field:
- ถ้าเป็น dev คนเดียวกัน (DEV_EMAIL หรือ identifier ที่ใช้) → resume session เดิม ดำเนินการต่อ
- ถ้าเป็น dev คนอื่น → HARD STOP:
```
HARD STOP: Module [<module>] ถูก lock โดย [<locked_by>]
lock สร้างเมื่อ: <locked_at>
กรุณาประสานงานกับ <locked_by> ก่อนดำเนินการ
ถ้า lock เป็น abandoned → แจ้ง SA เพื่อ release
```

Lock ไม่มีวันหมดอายุอัตโนมัติ — ต้อง release เอง (ดู Release Lock)

---

## CHECK E: ตรวจ active hotfixes (warn only)

```
Glob: hotfixes/<module>-*.md
```

สำหรับแต่ละไฟล์ที่พบ → Read และตรวจ `status: active`

ถ้ามี active hotfix → แสดง notice:
```
NOTICE: Module [<module>] มี active hotfix:
  - HF-001: null token crash on expired session
  - HF-002: rate limit bypass on /refresh endpoint

ตรวจสอบว่า code ที่จะ generate ครอบคลุม fix เหล่านี้ด้วย
```

ไม่ต้อง HARD STOP — เป็นแค่ reminder

---

## สร้าง Lock File

หลังจาก CHECK A-E ผ่านหมด → Write `.dev-locks/<module>.lock.yaml`:

```yaml
module: <module>
template_version: "<version>"
locked_by: "<dev-email-or-id>"
locked_at: "<ISO-8601-timestamp>"
```

ตัวอย่าง:
```yaml
module: auth
template_version: "1.2"
locked_by: "dev@company.com"
locked_at: "2026-06-13T09:00:00Z"
```

---

## Generate Code

หลัง CHECK ครบ → Read template ทั้งหมด:
1. Read `modules/<module>/template.md` — requirements, architecture
2. Read `modules/<module>/skeleton/` — code structure
3. Read `modules/<module>/guide.md` — special instructions
4. Read `STANDARD.md` — naming, error handling, logging conventions
5. Read contract files ที่ depends_on ระบุ

จากนั้น generate code ภายใน scope ที่กำหนดใน template เท่านั้น

### Scope Check — ก่อน Write ทุกครั้ง

ก่อน Write หรือ Edit ไฟล์ใดๆ ตรวจ path ว่าอยู่ใน `scope:` และไม่อยู่ใน `forbidden_scope:`

ถ้าไฟล์ที่จะ generate อยู่นอก scope → HARD STOP:
```
HARD STOP: ไฟล์ [<path>] อยู่นอก scope ที่ template กำหนด
scope: [src/modules/auth/**]
กรุณาแจ้ง SA ถ้าต้องการขยาย scope
```

ถ้าอยู่ใน `forbidden_scope:` → HARD STOP:
```
HARD STOP: ไฟล์ [<path>] อยู่ใน forbidden_scope
ห้ามแตะ module อื่นโดยเด็ดขาด
```

**ข้อยกเว้น:** ถ้ามี active hotfix ที่มี `scope_override` ครอบคลุมไฟล์นี้ → อนุญาต แต่ต้องแจ้ง Dev

---

## Run Playwright Tests

หลัง generate เสร็จ → ดู `playwright_context` ใน template:

**`playwright_context: existing`:**
รัน `modules/<module>/tests/critical.spec.ts` และ tests ที่ AI generate เพิ่มเติม
ถ้า fail → แก้ code จน pass ก่อน commit

**`playwright_context: greenfield`:**
Uncomment tests ใน `critical.spec.ts` ทีละ test หลัง implement feature นั้นเสร็จ
รัน tests ที่ uncomment แล้ว ถ้า fail → แก้ code ก่อน

---

## Release Lock

เมื่อทำงานเสร็จและ commit แล้ว → ลบ lock file:

Read `.dev-locks/<module>.lock.yaml` เพื่อ verify เป็น lock ของเรา
จากนั้น Write ไฟล์นั้นด้วย content ว่าง หรือลบโดยใช้ Bash:
```bash
git rm .dev-locks/<module>.lock.yaml
git commit -m "chore(<module>): release dev lock"
git push
```

---

## Rationalization Table — ห้ามใช้ข้ออ้างเหล่านี้

| ข้ออ้าง | ความเป็นจริง |
|---|---|
| "SA บอกให้ทำต่อแล้ว (verbal)" | ต้องมี emergency-override record ก่อน — verbal ไม่พอ |
| "version ต่างนิดเดียว" | Version ต่าง = SA update template แล้ว — อาจมี breaking change |
| "contract มีอยู่ แค่ version เก่า" | Contract version ต่าง = interface เปลี่ยน — code จะ break |
| "deadline พรุ่งนี้" | Deadline ไม่ใช่เหตุผลให้ข้าม gate — แจ้ง SA ขอ emergency override |
| "แค่แก้นิดเดียว ไม่ต้องทำ check" | ทุกครั้งที่เริ่มงานต้องทำ CHECK A-E เสมอ |
| "scope check ดูเหมือน over-engineering" | ไม่มี scope check = ไม่มี codebase standard |
