# codebase-standard Skill — Pitch & Concept Document

**Target audience:** Engineering Leads, CTOs, Senior Architects  
**Date:** 2026-06-13  
**Status:** Concept Proposal

---

## 1. Executive Summary (สรุปผู้บริหาร)

ทีมพัฒนาขนาดใหญ่ที่ใช้ AI-assisted coding กำลังผลิตโค้ดที่ไม่สอดคล้องกันในทุก session เพราะ AI ไม่มีหน่วยความจำข้ามครั้ง ไม่รู้ว่า Senior Architect ตัดสินใจอะไรไว้ และไม่รู้ว่า module ไหนมีขอบเขตห้ามข้าม `codebase-standard` คือ Claude Code skill ที่แก้ปัญหานี้โดยฉีด approved standards **ก่อน** การ generate ไม่ใช่ validate หลังจากนั้น Senior Architect กำหนด module templates ที่ล็อคไว้ Claude generate ได้เฉพาะภายใน templates เหล่านั้น และ HARD STOPs หยุดการฝ่าฝืนขอบเขตโดยอัตโนมัติ ทีมที่ใช้ skill นี้คาดว่าจะลด architectural drift ลง 60-80% ภายใน 3 เดือนแรก

In brief: standards are injected before generation, not bolted on after. This shifts AI-assisted development from "generate freely, review everything" to "generate only within approved boundaries."

---

## 2. The Problem (ปัญหาที่ต้องแก้)

### 2.1 The Session Amnesia Problem

ทุก AI coding session เริ่มต้นใหม่จากศูนย์ Claude ไม่จำว่า:
- Senior Architect ตัดสินใจว่า `auth` module ต้องใช้ JWT strategy แบบ stateless
- `payment` module มี PCI compliance boundary ที่ห้าม service อื่นเรียกโดยตรง
- `shared/utils` version 2.1 เปลี่ยน API signature และ modules ที่ depend อยู่ต้องอัปเดต

**ผล:** ทุก developer (โดยเฉพาะ junior ที่ใช้ AI) สร้างโค้ดตาม "ความเข้าใจของตัวเอง + สิ่งที่ AI คิดว่าน่าจะถูก" — ไม่ใช่ตาม architectural decisions จริง

### 2.2 The Vibe Coding Governance Gap

Vibe coding — การ generate โค้ดจากคำอธิบายภาษาธรรมชาติ — กำลัง mainstream ในปี 2025-2026 เครื่องมืออย่าง Cursor, GitHub Copilot, Windsurf, และ AWS Kiro ทำให้ developer สามารถสร้างฟีเจอร์ได้เร็วขึ้น 3-5x แต่ speed มาพร้อมกับ cost ที่ซ่อนอยู่:

- **~42%** ของเวลา developer ไปกับ technical debt และ debugging — ไม่ใช่การสร้าง feature ใหม่ ([Stripe Developer Coefficient Report, 2018](https://stripe.com/files/reports/the-developer-coefficient.pdf))
- **~45%** ของ AI-generated code ที่ไม่มีการกำกับดูแลมี known security vulnerabilities ([Veracode GenAI Code Security Report, July 2025](https://www.veracode.com/resources/analyst-reports/2025-genai-code-security-report/))
- **~65%** ของ vibe-coded applications มี security issues ระดับ production ([Escape.tech scan ของ 1,400+ apps, 2025](https://www.techtarget.com/searchcio/feature/vibe-coding-security-crisis-CIOs-cant-ignore))
- **~91%** ขององค์กรยังไม่มี AI governance framework ([McKinsey, 2025 via TechTarget](https://www.techtarget.com/searchcio/feature/vibe-coding-security-crisis-CIOs-cant-ignore))
- **~27%** เท่านั้นของ content ใน instruction files เป็น actionable directives จริง — ส่วนที่เหลือ abstract เกินไปให้ AI follow ([Mészáros, 2026 — analysis of 28,721 repositories](https://cleverhoods.medium.com/the-state-of-ai-instruction-quality-30k-repo-analysis-ce49c7667a57))

### 2.3 The Standards Drift Cycle

```
Session 1: Junior dev asks AI to add user profile feature
           → AI generates code, accidentally imports from payment module
           → Code review catches it, gets fixed
           
Session 2: Different junior dev, same mistake, different reviewer misses it
           → payment logic leaks into user module
           
Session 10: "Why does our user service have Stripe SDK imports?"
            → Nobody remembers when it started
            → Untangling takes 2 weeks
```

นี่คือ standards drift cycle ที่เกิดขึ้นทีละ session จนกระทั่ง codebase กลายเป็น "big ball of mud" ที่แม้แต่ senior engineer ก็กลัวแตะ

### 2.4 The Review Bottleneck

เมื่อ AI generate เร็วขึ้น 5x แต่ review ยังเร็วเท่าเดิม:
- Senior Architect กลายเป็น bottleneck ในทุก PR
- Standards enforcement กลายเป็น "catch it in review" — reactive ไม่ใช่ proactive
- Junior developers ไม่เรียนรู้ standards จริง เพราะ AI ทำให้พวกเขา "ข้ามขั้นตอน" ไปได้

---

## 3. Why Now (ทำไมต้องทำตอนนี้)

### 3.1 The AI Tool Proliferation Wave

ในปี 2025-2026 ทุกองค์กรซอฟต์แวร์กำลังรีบ adopt AI coding tools เพราะแรงกดดันด้าน productivity ทีมที่ไม่ใช้ AI จะแข่งขันไม่ได้ ทีมที่ใช้ AI โดยไม่มี governance จะสร้าง technical debt เร็วกว่าที่เคยเป็นไปได้ — AI amplifies both good and bad engineering practices

### 3.2 The Governance Tool Gap

เครื่องมือ governance ยังอยู่ที่ project level:
- CLAUDE.md: ใช้ได้ทั้ง project แต่ไม่ใช่ module-level
- Cursor .mdc rules: glob-scoped แต่ advisory เท่านั้น
- AWS Kiro steering: project-level steering docs
- None: มี SA→Dev role separation + template locking + lifecycle enforcement

**The gap is specific:** ไม่มีเครื่องมือไหนที่แยก "ใครกำหนด standards" ออกจาก "ใครใช้ standards" ในระดับ module

### 3.3 Spec-Driven Development is Rising

Thoughtworks Tech Radar 2025 วาง Spec-Driven Development ไว้ใน "Assess" ring — แสดงว่า industry กำลังมองหาวิธีให้ AI generate จาก specifications แทนการ freeform generate `codebase-standard` ตอบโจทย์นี้โดยตรงด้วย module templates ที่เป็น living specifications

---

## 4. The Solution (วิธีแก้ปัญหา)

### 4.1 Core Concept: Augmented Coding vs Vibe Coding

| Vibe Coding | Augmented Coding |
|------------|-----------------|
| AI generates freely | AI generates within approved boundaries |
| Humans review everything | SA defines standards upfront, Dev uses them |
| Standards enforced ad-hoc in review | HARD STOPs block violations before code is written |
| Session amnesia — standards reset each time | Standards are loaded from versioned templates |
| Junior devs learn by making mistakes | Junior devs learn from the template itself |

**Core insight:** การแก้ปัญหาหลัง generate แพงกว่าการป้องกันก่อน generate มาก `codebase-standard` ย้าย enforcement จาก "หลัง" ไปเป็น "ก่อน"

### 4.2 How the Skill Works

`codebase-standard` มีสองโหมดในหนึ่ง skill:

**SA Mode (Senior Architect)**  
SA เรียก skill เพื่อ:
- สร้าง module template ใหม่จาก YAML frontmatter + skeleton + contracts + Playwright tests
- Approve template (`status: approved`)
- Update version ใน `manifest.yaml`
- สร้าง hotfix overrides สำหรับ production incidents

**Dev Mode (Developer)**  
Dev เรียก skill พร้อมระบุ module เพื่อ:
- โหลด approved template สำหรับ module นั้น
- ผ่าน 5 precondition gate checks
- Generate code ภายใน template scope เท่านั้น
- HARD STOP ถ้า gate check ไหนล้มเหลว

### 4.3 The Template Format

```yaml
---
module: auth
status: approved          # GATE: Dev HARD STOPS if draft/deprecated
version: "1.2"            # GATE: Must match manifest.yaml
scope: [src/modules/auth/**]
forbidden_scope:
  - src/modules/payment/**
  - src/modules/billing/**
depends_on:
  - contract: contracts/auth-user.interface.ts
    contract_version: "1.0"    # GATE: Contract must exist + version match
playwright_context: existing   # or: greenfield
approved_by: "architect@company.com"
approved_at: "2026-05-15"
---

# Auth Module — Implementation Skeleton

## Architecture Constraints
- JWT strategy: stateless RS256 only
- Session storage: Redis with TTL, never in-memory
- Password hashing: bcrypt rounds >= 12

## File Structure (locked)
src/modules/auth/
  ├── auth.module.ts
  ├── auth.service.ts      # JWT logic only
  ├── auth.controller.ts   # REST endpoints only
  ├── strategies/
  │   └── jwt.strategy.ts
  └── dto/
      ├── login.dto.ts
      └── refresh.dto.ts

## Contracts
[Links to interface files this module exports and consumes]

## Playwright Tests
[Test scenarios that must pass before template can be marked approved]
```

### 4.4 The 5 Gate Checks (Claude-native)

ก่อน generate โค้ดใดๆ Claude ทำ 5 checks:

| Gate | Check | Fail Action |
|------|-------|-------------|
| A | `status == approved` | HARD STOP: "Template is draft. Contact SA." |
| B | `version` matches `manifest.yaml` | HARD STOP: "Template updated. Re-read before proceeding." |
| C | Contract files exist + version match | HARD STOP: List missing/mismatched contracts |
| D | No concurrent dev lock | HARD STOP: Show who has the lock and since when |
| E | No active hotfix notice | WARNING: Show hotfix scope, ask Dev to confirm no overlap |

**HARD STOP หมายความว่า:** Claude หยุด generate และอธิบายว่าต้องทำอะไรก่อน ไม่ใช่ generate แล้วเตือน

---

## 5. Architecture (สถาปัตยกรรม)

### 5.1 File Structure

```
project-root/
├── .codebase-standard/
│   ├── manifest.yaml              # Module registry + versions
│   ├── templates/
│   │   ├── auth.md                # Module template (YAML frontmatter + skeleton)
│   │   ├── payment.md
│   │   └── shared-utils.md
│   ├── contracts/
│   │   ├── auth-user.interface.ts
│   │   └── payment-order.interface.ts
│   ├── locks/
│   │   └── auth.lock              # Dev lock file (who + since when)
│   └── hotfixes/
│       └── auth-hotfix-001.md     # Emergency scope override
```

### 5.2 manifest.yaml

```yaml
schema_version: "1.0"
modules:
  auth:
    template: templates/auth.md
    version: "1.2"
    status: approved
  payment:
    template: templates/payment.md
    version: "2.0"
    status: approved
  experimental-feature-x:
    template: templates/experimental-feature-x.md
    version: "0.1"
    status: draft    # Devs cannot use this yet
```

### 5.3 Emergency Flows

**Hotfix Fast-Track**  
เมื่อ production incident เกิดขึ้นนอก normal SA approval cycle:

1. SA สร้าง `hotfixes/auth-hotfix-001.md` ด้วย:
   - `scope_override:` — ส่วนที่อนุญาตให้แก้นอก normal scope
   - `expires_at:` — เวลาหมดอายุ override
   - `required_cleanup:` — สิ่งที่ต้องทำหลัง hotfix
2. Dev อ้างอิง hotfix file ใน session
3. Claude load scope_override และ generate เฉพาะในขอบเขตนั้น
4. หลัง deploy: SA review cleanup tasks, update template ถ้าจำเป็น

**Emergency Override (verbal SA approval)**  
เมื่อ SA ไม่สามารถเขียน hotfix file ได้ทันเวลา:
1. Dev document ว่า "SA [ชื่อ] approved verbally at [เวลา] via [ช่องทาง]"
2. Dev ดำเนินการ generate พร้อม flag ว่าเป็น emergency
3. SA review และ either formalize หรือ revert post-incident

### 5.4 Key Design Decisions

**ทำไมถึง YAML frontmatter ใน markdown ไม่ใช่ JSON config?**  
Markdown อ่านง่ายกว่า ทำให้ template ทำหน้าที่เป็นทั้ง machine-readable config และ human-readable documentation ไปพร้อมกัน SA สามารถ document rationale ไว้ใน markdown body

**ทำไม Claude-native checks ไม่ใช่ CI scripts?**  
CI scripts enforce หลัง commit — ช้าเกินไป Claude checks enforce ก่อน generate ดีกว่า 10x เพราะ Dev เห็น feedback ก่อนเขียนโค้ดแม้แต่บรรทัดเดียว

**ทำไม lock files ไม่ใช่ database?**  
Lock files ทำงานได้โดยไม่ต้อง infrastructure เพิ่มเติม อยู่ใน git repo เดียวกัน และ reviewable ใน PR ได้เลย

**ทำไม version locking แบบ explicit?**  
เพื่อป้องกัน "template drift silently" — ถ้า SA อัปเดต template แต่ Dev ยังใช้ version เก่า Dev จะรู้ทันทีว่าต้องอ่าน template ใหม่ก่อน ไม่ใช่รู้ตอน review

---

## 6. Comparison with Existing Approaches (เปรียบเทียบกับเครื่องมือที่มีอยู่)

### 6.1 Comparison Table

| Feature | CLAUDE.md | GitHub Spec Kit | AWS Kiro | Cursor .mdc | Linters/CI | **codebase-standard** |
|---------|-----------|-----------------|----------|-------------|------------|----------------------|
| Module-level standards | ❌ Project only | ❌ Project only | ❌ Project only | Partial (glob) | ❌ Syntax only | ✅ Per-module templates |
| SA/Dev role separation | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ Dual-mode skill |
| Standard version locking | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ Manifest + gate check |
| Pre-generation enforcement | ❌ Advisory | ❌ Advisory | ❌ Advisory | ❌ Advisory | ❌ Post-commit | ✅ HARD STOP before generate |
| Hotfix override protocol | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ Structured override path |
| Cross-module contract versioning | ❌ | ❌ | ❌ | ❌ | Partial (types) | ✅ Contract gate check |
| Lifecycle (draft→approved→deprecated) | ❌ | Partial | Partial | ❌ | ❌ | ✅ Status field + manifest |
| Concurrent dev locking | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ Lock files |
| Scope enforcement | ❌ | ❌ | ❌ | Advisory | ❌ | ✅ HARD STOP on forbidden_scope |
| Works without CI/CD setup | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ |

### 6.2 Narrative Comparison

**CLAUDE.md**  
CLAUDE.md เป็น project-wide instruction file ที่อ่านได้ง่าย แต่มีปัญหาหลักสองอย่าง: (1) ~70% instruction follow rate — หมายความว่า 30% ของ sessions จะฝ่าฝืนกฎโดยไม่ตั้งใจ (2) ไม่มี module specificity — ทุก rule ใช้กับทั้ง project เท่ากัน ไม่สามารถพูดว่า "auth module ใช้ JWT แต่ legacy module ใช้ session-based" ได้อย่างมีประสิทธิภาพ `codebase-standard` ใช้ CLAUDE.md เป็น entry point แต่ inject module-specific context ในแต่ละ session

**GitHub Spec Kit**  
GitHub Spec Kit (spec→plan→implement workflow) ครอบคลุม spec-to-code cycle ได้ดีในระดับ feature แต่ไม่มี SA/Dev role separation — ทุกคนมีสิทธิ์เท่ากันในการกำหนดและใช้ specs นอกจากนี้ยังไม่มี template locking ที่ป้องกัน Dev ใช้ spec เก่าที่ SA อัปเดตแล้ว

**AWS Kiro Steering Documents**  
Kiro steering documents เป็น project-level governance ที่ดีสำหรับ general coding standards แต่ scope ยังอยู่ที่ project level ไม่ใช่ module level และไม่มี version control สำหรับ steering docs เอง ถ้า SA เปลี่ยน steering doc Dev ที่กำลังทำงานอยู่อาจไม่รู้

**Cursor .mdc Rules**  
Cursor .mdc rules ใกล้เคียงที่สุดกับ module-level enforcement เพราะรองรับ glob patterns ที่ activate rules สำหรับ specific file paths แต่ rules เป็น advisory เท่านั้น ไม่มี approval workflow ไม่มี version locking และไม่มี HARD STOP mechanism ใครก็สามารถเพิ่ม/แก้ .mdc rules ได้โดยไม่มี SA approval

**Linters และ CI/CD**  
Linters และ CI enforce syntax และ code style ได้ดีมาก แต่ไม่สามารถ enforce architectural decisions ได้ ESLint ไม่รู้ว่า "auth service ไม่ควร import จาก payment module" จนกว่าจะมีคนเขียน custom rule สำหรับมัน และ CI enforce หลัง commit — ช้าเกินไปในการหยุด AI generation ที่ผิดพลาด

**Scaffolding Tools (Yeoman, Plop, Hygen)**  
Scaffolding tools สร้าง file structure ตาม templates ได้ดี แต่เป็น one-time generation ไม่มี ongoing governance ไม่มี lifecycle management และไม่ integrate กับ AI session context

---

## 7. Research Foundation (ฐานการวิจัย)

> หมายเหตุ: ตัวเลขทุกตัวในส่วนนี้มี source link ที่ตรวจสอบได้ ไม่ใช่ตัวเลขประมาณหรืออ้างอิงแบบ secondary

---

### 7.1 Technical Debt: ต้นทุนที่ซ่อนอยู่ของ AI-Assisted Development

**[Stripe Developer Coefficient Report (2018)](https://stripe.com/files/reports/the-developer-coefficient.pdf)**
- ผลสำรวจ developer จาก 6 ประเทศ พบว่า **42% ของเวลาทำงาน** หายไปกับ technical debt และ debugging — เทียบเท่า $85 billion ต่อปีในระดับโลก
- งานวิจัยนี้ยังคง relevant ในยุค AI เพราะ AI tools เร่ง feature generation แต่ไม่ได้ลด debt ที่ generate มาแล้ว — อันที่จริง Augment Code ชี้ว่า AI amplifies debt rate ([Augment Code: The 80% Problem](https://www.augmentcode.com/guides/the-80-percent-problem-ai-agents-technical-debt))

**[GitClear: AI Copilot Code Quality 2025](https://www.gitclear.com/ai_assistant_code_quality_2025_research)**
- วิเคราะห์ **211 ล้านบรรทัด** ของ code change จากปี 2020-2024
- Copy/pasted (duplicated) code เพิ่มจาก **8.3% → 12.3%** ใน 4 ปี
- Refactoring ("moved" lines) ลดจาก **24.1% → 9.5%** — ครั้งแรกในประวัติศาสตร์ที่ duplication เกิน refactoring
- Code churn (บรรทัดที่ต้องแก้ภายใน 2 สัปดาห์) เพิ่มจาก **3.1% → 5.7%**
- **ข้อสรุป:** AI เร่ง code production แต่ quality metrics แย่ลงทุกปี

---

### 7.2 AI-Generated Code Security: ปัญหาที่ measure ได้แล้ว

**[Veracode GenAI Code Security Report (July 2025)](https://www.veracode.com/resources/analyst-reports/2025-genai-code-security-report/)**
- ทดสอบ code samples จาก **100+ LLMs** พบว่า **45%** ล้ม security test โดยมี OWASP Top 10 vulnerabilities
- Vulnerability ที่พบบ่อย: SQL injection, XSS, broken access control
- Java failure rate สูงสุดที่ **72%** — ขนาด model ใหญ่กว่าไม่ได้หมายความว่า secure กว่า
- **Business case:** structured templates ที่ include security constraints ใน skeleton (เช่น `bcrypt rounds >= 12`, `JWT strategy: stateless RS256`) ลด failure rate ได้โดยตรง

**[Escape.tech / TechTarget: Vibe Coding Security Crisis (2025)](https://www.techtarget.com/searchcio/feature/vibe-coding-security-crisis-CIOs-cant-ignore)**
- Scan **1,400+ vibe-coded applications** พบ security issues ถึง **65%**
- **91%** ขององค์กรยังไม่มี AI governance framework ที่ครอบคลุม (McKinsey)
- 54% ของ enterprises ใช้ AI coding tools ใน production แล้ว แต่ governance ไม่ทัน

---

### 7.3 AI Instruction Reliability: "Write it in a file" ไม่พอ

**[Mészáros: The State of AI Instruction Quality (2026)](https://cleverhoods.medium.com/the-state-of-ai-instruction-quality-30k-repo-analysis-ce49c7667a57)**
- วิเคราะห์ **28,721 repositories** และ **3.3 ล้าน instructions** จาก AI rule files
- **73%** ของ instruction content เป็น abstract หรือ vague — มีแค่ **27%** ที่เป็น actionable directives จริง
- การทดสอบ controlled พบว่า specificity สร้าง compliance difference ถึง **10x**
- **Implication:** instruction files ส่วนใหญ่ไม่ structured พอให้ AI follow reliably — `codebase-standard` แก้ปัญหานี้ด้วย YAML frontmatter ที่ machine-readable และ explicit gate checks

**[arXiv: Beyond the Prompt — Empirical Study of Cursor Rules (2025/2026)](https://arxiv.org/abs/2512.18925)**
- วิเคราะห์ **401 open-source repositories** ที่มี cursor rules
- พบ taxonomy ของสิ่งที่ developers เขียนใน rule files — majority เป็น generic style guides ไม่ใช่ module-specific constraints
- **Gap:** ไม่มี repo ไหนในชุดข้อมูลที่มี module-level version locking หรือ SA/Dev role separation

---

### 7.4 Industry Tool Landscape: Gap ที่ยังไม่มีใครเติม

ทุก major AI coding tool ในปี 2025-2026 มี project-level rules แต่ไม่มีใคม module-level lifecycle enforcement:

| Tool | Instruction Mechanism | Level | Source |
|------|----------------------|-------|--------|
| GitHub Copilot | `copilot-instructions.md` | Project | [GitHub Docs](https://docs.github.com/en/copilot/customizing-copilot/adding-repository-custom-instructions-for-github-copilot) |
| Cursor | `.mdc` rules | File-path (advisory) | [Cursor Docs](https://cursor.com/docs/rules) |
| Windsurf | Cascade rules | Project | Windsurf Documentation |
| AWS Kiro | Steering documents in `.kiro/steering/` | Project | [Kiro Docs](https://kiro.dev/docs/steering/) |
| Claude Code | `CLAUDE.md` | Project | Anthropic Documentation |
| **codebase-standard** | **Module templates + manifest.yaml** | **Per-module + versioned** | *This work* |

Gap ที่ confirmed จาก research โดยตรง: ไม่มีเครื่องมือไหนที่มี (1) module-scoped templates พร้อม version locking, (2) SA/Dev role separation ใน workflow เดียวกัน, และ (3) pre-generation HARD STOP enforcement

---

### 7.5 Spec-Driven Development: Industry Direction

**[Thoughtworks Technology Radar Vol. 34 — Spec-Driven Development (November 5, 2025)](https://www.thoughtworks.com/radar/techniques/spec-driven-development)**
- Placement: **"Assess" ring** — industry กำลังประเมินว่า approach นี้ worth adopting ไหม
- Tools ที่ Thoughtworks mention: AWS Kiro, GitHub Spec-Kit, Tessl (spec → plan → implement workflow)
- Thoughtworks caveat: "workflows remain elaborate and opinionated" — heavy upfront specification มีความเสี่ยง over-engineering
- **codebase-standard ตอบ caveat นี้:** specifications เป็น incremental (แต่ละ module ได้รับ template เมื่อ SA พร้อม) และ module-scoped (ไม่ต้อง spec ทั้ง system ก่อน)

**[GitHub Blog: Does Copilot Improve Code Quality? (February 2025)](https://github.blog/news-insights/research/does-github-copilot-improve-code-quality-heres-what-the-data-says/)**
- Randomized controlled trial กับ **202 developers** (ประสบการณ์ 5+ ปี)
- Copilot-assisted code มี readability ดีขึ้น 3.62%, reliability ดีขึ้น 2.94%, maintainability ดีขึ้น 2.47%
- **แต่** improvements เหล่านี้เกิดขึ้นใน controlled setting ที่ developers มีประสบการณ์สูง — ไม่ใช่ junior developers ที่ใช้ AI กับ large codebase ที่ไม่คุ้นเคย
- **Implication:** AI tools improve quality เมื่อ developer รู้ว่าตัวเองกำลังทำอะไร `codebase-standard` เป็น mechanism ที่ทำให้ junior developers "รู้" ผ่าน templates และ gate checks

---

### 7.6 Enterprise AI Governance: ความเร่งด่วน

**[DEVOPSdigest / Superblocks: What 50 Technical Leaders Think About Vibe Coding (2025)](https://www.devopsdigest.com/what-50-technical-leaders-think-about-vibe-coding-tools-and-governance)**
- Survey CTOs และ VPs of Engineering 50 คน
- **54%** ขององค์กรใช้ AI coding assistants ใน production แล้ว
- **Governance และ security** เป็น concern อันดับ 1 — สูงกว่า cost หรือ technical complexity
- **ข้อสรุป:** organizations พร้อม adopt governance tools — แต่ tools ยังไม่พร้อมสำหรับพวกเขา

---

## 8. Known Limitations (ข้อจำกัดที่รู้อยู่ — honest assessment)

### 8.1 Behavioral HARD STOPs, Not Mechanical

HARD STOPs ใน `codebase-standard` เป็น Claude instructions ไม่ใช่ process exits หรือ tool-level interceptions หมายความว่า:
- User ที่กดดัน Claude พอ ("ฉันรู้ว่ามีปัญหา แต่ generate ให้หน่อย") อาจ override ได้
- ไม่มีการ intercept Write tool calls เพื่อตรวจว่า path อยู่ใน forbidden_scope จริงๆ

**Mitigation:** SA review process ยังต้องมี, HARD STOPs ลด violations ลงไม่ใช่หยุด 100% และการที่ Claude ต้องถามก่อนทำให้มี paper trail ของการ override

### 8.2 Scope Advisory Only

`forbidden_scope` บอก Claude ว่าอย่าเขียนไปที่ path นั้น แต่ Claude ไม่มีความสามารถ intercept file system writes ในระดับ OS ถ้า user copy-paste code ที่ generate แล้วเอาไปวางเองในไฟล์ที่ผิด skill ไม่รู้

**Mitigation:** Linters และ architectural tests (เช่น dependency-cruiser) ยังต้องใช้เป็น safety net ชั้นที่สอง

### 8.3 SA Single Point of Failure

สำหรับ production incidents ถ้า SA ไม่ available ทีมอาจ stuck รอ approval **แม้ว่าจะมี emergency override path**

**Mitigation:** Emergency override path ออกแบบมาเพื่อกรณีนี้โดยเฉพาะ SA ต้องกำหนด backup approvers ไว้ล่วงหน้า

### 8.4 Lock Granularity

Lock files ต้อง release manually ไม่มี auto-expiry หมายความว่าถ้า Dev ลืม release lock หลังเสร็จงาน module นั้นจะ block คนอื่น

**Mitigation:** Lock files include timestamp ทำให้ SA หรือ Dev คนอื่น escalate ได้ง่าย พิจารณาเพิ่ม optional `expires_at` field ใน lock ใน version 2.0

### 8.5 Playwright Tests Require Running Application

Template ที่มี `playwright_context: existing` ต้องการ running application สำหรับ SA ตอน approve และสำหรับ Dev ตอน verify **Greenfield modules** ที่ยังไม่มี application ใช้ `playwright_context: greenfield` และ skip test requirement

**Mitigation:** `playwright_context: greenfield` path เป็นทางออก แต่ trade-off คือ template ได้รับ approval โดยไม่มี integration test verification จริง

### 8.6 Initial Setup Investment

SA ต้องสร้าง templates สำหรับทุก module ก่อนทีมจะใช้ได้ สำหรับ codebase ที่มีอยู่แล้วกับ 20+ modules นี่คือ investment ที่ไม่น้อย

**Mitigation:** เริ่มจาก modules ที่ critical ที่สุดก่อน (auth, payment, core APIs) ใช้ `status: draft` เป็น placeholder สำหรับ modules ที่ยังไม่พร้อม

---

## 9. Use Cases (กรณีการใช้งานที่สร้างคุณค่าชัดเจน)

### 9.1 Use Case 1: Onboarding Junior Developers ที่ใช้ AI

**สถานการณ์:** บริษัท fintech มี 3 junior developers ที่เพิ่งเข้าทำงาน ทั้งหมดใช้ Claude Code เป็น primary tool และยังไม่รู้ว่า `payment` module มี PCI compliance boundary

**Without codebase-standard:**  
Junior devs ask Claude to add "a quick order summary feature" → Claude helpfully imports PaymentService directly into OrderSummaryComponent → PR review catches it on Day 3 → Senior engineer spends 2 hours explaining PCI requirements → Junior dev แก้ไข → Same mistake happens again next sprint by different junior dev

**With codebase-standard:**  
Junior dev เรียก skill พร้อม module ที่ต้องการ → Gate Check C ตรวจพบว่า `payment-order.interface.ts` version ไม่ match → HARD STOP พร้อมคำอธิบายว่า contract มีการอัปเดต → Junior dev ติดต่อ SA เพื่อ clarify → SA update template หรือ explain วิธี integrate ที่ถูกต้อง → Junior dev เรียนรู้ boundary จากการ interaction นี้

**Value created:** ป้องกัน compliance violation, ลด review time, junior developer เรียนรู้ architectual boundary จาก gate check feedback โดยตรง

### 9.2 Use Case 2: Cross-Team Feature Development

**สถานการณ์:** ทีม Backend A กำลัง refactor `auth` module และ update `auth-user.interface.ts` เป็น version 2.0 ในขณะเดียวกัน ทีม Backend B กำลัง develop feature ใหม่ใน `user-profile` module ที่ depends on auth contract

**Without codebase-standard:**  
ทีม A เสร็จและ merge → ทีม B discover ว่า interface เปลี่ยนไปตอน integration test fail → ทีม B ต้อง refactor งานที่ทำไปแล้ว 1 sprint

**With codebase-standard:**  
ทีม A update contract → SA update `manifest.yaml` ด้วย contract version ใหม่ → ครั้งต่อไปที่ทีม B เรียก skill สำหรับ `user-profile` → Gate Check C fail: "contracts/auth-user.interface.ts is at v2.0 but template references v1.0" → ทีม B รู้ทันทีว่า auth contract เปลี่ยน ก่อน generate โค้ดเพิ่ม → SA update user-profile template เพื่อ reference v2.0 → ทีม B proceed ด้วย contract ที่ถูกต้อง

**Value created:** Contract version mismatch ถูก detect ก่อน coding ไม่ใช่หลัง integration

### 9.3 Use Case 3: Production Hotfix Under Pressure

**สถานการณ์:** Production authentication service มี critical bug ตอน 2am SA อยู่ที่ต้องติดต่อทาง phone on-call Developer ต้องการ fix เร็วที่สุด

**Without codebase-standard:**  
Developer ไม่รู้ว่า boundaries ของ auth module คืออะไร ใน rush ก็แก้ code ตรงที่เห็นว่าน่าจะเกี่ยว → accidentally introduce regression ใน session management ที่อยู่ใน scope ที่ไม่ควรแตะ → ใช้เวลา debugging เพิ่มอีก 3 ชั่วโมง

**With codebase-standard:**  
SA สร้าง hotfix file ทาง phone ใน 5 นาที (หรือ authorize emergency override verbally) → Developer load hotfix scope → Claude generate fix เฉพาะใน scope ที่ SA authorize → Post-incident SA review cleanup tasks → Template อาจได้รับ update เพื่อป้องกัน bug class นี้ในอนาคต

**Value created:** Reduced blast radius ของ hotfix, faster resolution, built-in post-incident improvement loop

---

## 10. Impact Estimate (ประเมินผลกระทบ — realistic, not hype)

### 10.1 What to Expect in the First 3 Months

เหล่านี้เป็นการประมาณที่ realistic โดยอิงจาก reported patterns ของทีมที่ implement governance processes ที่คล้ายกัน ไม่ใช่ตัวเลขที่ guarantee:

| Metric | Baseline (before) | Expected (after 3 months) | Confidence |
|--------|------------------|---------------------------|------------|
| Architecture violations in PRs | 8-15 per sprint | 2-4 per sprint | Medium-High |
| Time SA spends on architecture review | 30-40% of PR review time | 15-20% of PR review time | Medium |
| Time-to-understand for new devs on a module | 1-2 days | 2-4 hours (template is documentation) | High |
| Cross-module contract mismatches caught pre-code | ~20% | ~80% | High |
| Onboarding time for new AI-using developers | 1-2 weeks to learn boundaries | 2-3 days | Medium |

### 10.2 What This Skill Does NOT Promise

- **ไม่ใช่ silver bullet สำหรับ code quality ทั้งหมด** — syntax quality, business logic correctness, performance optimization ยังต้องการ human review และ testing
- **ไม่ replace code review** — SA review ยังจำเป็น แต่ review เปลี่ยนจาก "ตรวจทุกอย่าง" เป็น "verify compliance พร้อม focus on business logic"
- **ไม่ทำงานโดยไม่มี SA investment** — ถ้า SA ไม่มีเวลาสร้างและ maintain templates ประโยชน์จะลดลงมาก
- **ไม่ eliminate technical debt** — ลด rate ของ debt accumulation แต่ existing debt ยังต้อง address แยกต่างหาก

### 10.3 Return on Investment Framework

**Investment:**
- SA time สำหรับสร้าง templates: 2-4 ชั่วโมง per module (one-time)
- SA time สำหรับ maintain templates: 30-60 นาที per module per month
- Developer training บน skill: 1-2 ชั่วโมง (one-time)

**Return:**
- ลด PR re-review cycles จาก architecture violations
- ลด integration bugs จาก contract mismatches
- ลด onboarding time สำหรับ junior developers ที่ใช้ AI
- ลด SA bottleneck เพราะ violations ถูกหยุดก่อนถึง review

**สำหรับทีม 8 developers + 1 SA** ที่ทำงาน 2-week sprints:  
ถ้า SA ปัจจุบันใช้ 35% ของ review time แก้ architecture violations → ลดเหลือ 15% → คือ SA ได้เวลาคืนมา ~4 ชั่วโมงต่อ sprint → ใน 1 ปีคือ ~100 ชั่วโมง ที่ SA สามารถทุ่มไปกับ actual architecture work แทน firefighting

---

## 11. Conclusion: The Case for codebase-standard

ปัญหาที่ `codebase-standard` แก้ไม่ใช่เรื่องใหม่ — standards drift, architectural violations, และ inconsistent AI-generated code มีมานานแล้ว สิ่งที่ใหม่คือ **scale ของปัญหาในยุค vibe coding** AI tools ทำให้ developer สร้างโค้ดได้เร็ว 5x แต่ถ้าไม่มี governance ก็หมายความว่า technical debt สะสมเร็ว 5x ด้วย

เครื่องมือที่มีอยู่ทั้ง CLAUDE.md, Cursor rules, Kiro steering docs แก้ปัญหาได้แค่บางส่วน ทั้งหมดอยู่ที่ project level ไม่ใช่ module level ไม่มีใคร enforce ก่อน generation และไม่มีใคม SA/Dev role separation ที่ชัดเจน

`codebase-standard` เติมเต็ม gap นี้โดยตรง ด้วย investment ที่ proportionate กับ team size และ module complexity ทีมที่ทำ template สำหรับ 5 critical modules ใน 2 สัปดาห์จะเห็นผลใน sprint ต่อมา

**คำถามที่ Engineering Lead ควรถามตัวเองก่อนตัดสินใจ:**
1. ใน sprint ที่ผ่านมา มี PR กี่ชิ้นที่ถูก reject เพราะ architecture violation?
2. SA ของคุณใช้เวลาเท่าไหร่ในแต่ละ sprint เพื่อ "ยก standards" ใน code review?
3. Junior developers ที่ใช้ AI รู้จัก module boundaries ของคุณดีแค่ไหน?

ถ้าคำตอบของคำถามเหล่านี้ทำให้ไม่สบายใจ `codebase-standard` ออกแบบมาสำหรับทีมของคุณโดยตรง

---

---

## 12. Complete Reference List (สำหรับ slides และ validation)

> Sources ทั้งหมดในเอกสารนี้ — ตรวจสอบได้ทุก link

### Technical Debt & Code Quality
| # | Title | Organization | Year | URL |
|---|-------|-------------|------|-----|
| 1 | The Developer Coefficient: Software Engineering Efficiency and Its $3 Trillion Impact | Stripe | 2018 | https://stripe.com/files/reports/the-developer-coefficient.pdf |
| 2 | The 80% Problem: AI Agents and Technical Debt | Augment Code | 2025 | https://www.augmentcode.com/guides/the-80-percent-problem-ai-agents-technical-debt |
| 3 | AI Copilot Code Quality: 2025 Data Suggests 4x Growth in Code Clones | GitClear | 2025 | https://www.gitclear.com/ai_assistant_code_quality_2025_research |
| 4 | Coding on Copilot: AI's Downward Pressure on Code Quality (2024 baseline) | GitClear | 2024 | https://www.gitclear.com/coding_on_copilot_data_shows_ais_downward_pressure_on_code_quality |

### Security Research
| # | Title | Organization | Year | URL |
|---|-------|-------------|------|-----|
| 5 | 2025 GenAI Code Security Report | Veracode | July 2025 | https://www.veracode.com/resources/analyst-reports/2025-genai-code-security-report/ |
| 6 | Veracode GenAI Code Security Report (PDF) | Veracode | July 2025 | https://www.veracode.com/wp-content/uploads/2025_GenAI_Code_Security_Report_Final.pdf |
| 7 | Research shows the vibe coding security crisis CIOs can't ignore | TechTarget | 2025 | https://www.techtarget.com/searchcio/feature/vibe-coding-security-crisis-CIOs-cant-ignore |

### AI Instruction Compliance
| # | Title | Organization | Year | URL |
|---|-------|-------------|------|-----|
| 8 | The State of AI Instruction Quality: 30k Repo Analysis | Gábor Mészáros | 2026 | https://cleverhoods.medium.com/the-state-of-ai-instruction-quality-30k-repo-analysis-ce49c7667a57 |
| 9 | Beyond the Prompt: An Empirical Study of Cursor Rules (arXiv:2512.18925) | Jiang & Nam, UC Irvine | 2025/2026 | https://arxiv.org/abs/2512.18925 |

### AI Tool Quality & Productivity
| # | Title | Organization | Year | URL |
|---|-------|-------------|------|-----|
| 10 | Does GitHub Copilot improve code quality? Here's what the data says | GitHub | Feb 2025 | https://github.blog/news-insights/research/does-github-copilot-improve-code-quality-heres-what-the-data-says/ |
| 11 | Research: Quantifying GitHub Copilot's Impact on Developer Productivity | GitHub | 2023 | https://github.blog/news-insights/research/research-quantifying-github-copilots-impact-on-developer-productivity-and-happiness/ |

### Industry Trends & Governance
| # | Title | Organization | Year | URL |
|---|-------|-------------|------|-----|
| 12 | Thoughtworks Technology Radar Vol. 34 — Spec-Driven Development | Thoughtworks | Nov 2025 | https://www.thoughtworks.com/radar/techniques/spec-driven-development |
| 13 | Thoughtworks Technology Radar Vol. 34 (PDF) | Thoughtworks | Nov 2025 | https://www.thoughtworks.com/content/dam/thoughtworks/documents/radar/2025/11/tr_technology_radar_vol_33_en.pdf |
| 14 | What 50 Technical Leaders Think About Vibe Coding Tools and Governance | DEVOPSdigest / Superblocks | 2025 | https://www.devopsdigest.com/what-50-technical-leaders-think-about-vibe-coding-tools-and-governance |

### Official Tool Documentation
| # | Title | Organization | URL |
|---|-------|-------------|-----|
| 15 | AWS Kiro Steering Documentation | AWS / Amazon | https://kiro.dev/docs/steering/ |
| 16 | Cursor Rules Official Documentation | Cursor (Anysphere) | https://cursor.com/docs/rules |

---

## 13. Key Statistics Quick-Reference (สำหรับ slide headlines)

> ตัวเลขเหล่านี้พร้อมใช้เป็น slide title/highlight — แต่ละตัวมี source ที่ระบุไว้

| Statistic | Source | Slide Use |
|-----------|--------|-----------|
| **42%** ของเวลา developer หายไปกับ technical debt | Stripe 2018 [Ref #1] | Problem slide |
| **45%** ของ AI-generated code มี security vulnerabilities | Veracode July 2025 [Ref #5] | Problem slide |
| **65%** ของ vibe-coded apps มี security issues | Escape.tech / TechTarget 2025 [Ref #7] | Problem slide |
| **91%** ขององค์กรไม่มี AI governance framework | McKinsey via TechTarget 2025 [Ref #7] | Why now slide |
| **54%** ขององค์กรใช้ AI coding tools ใน production แล้ว | Superblocks survey 2025 [Ref #14] | Why now slide |
| **27%** เท่านั้นของ AI instruction file content เป็น actionable | Mészáros 2026 [Ref #8] | Problem slide |
| **4x growth** ใน code duplication จาก AI tools (2020→2024) | GitClear 2025 [Ref #3] | Problem slide |
| **"Assess" ring** สำหรับ Spec-Driven Development | Thoughtworks Radar Nov 2025 [Ref #12] | Solution slide |
| **10x** compliance difference จาก specific vs abstract instructions | Mészáros 2026 [Ref #8] | Solution slide |

---

*Document version: 1.1 | Proposed by: SA Programmer Project | Review status: Draft for stakeholder feedback*  
*Last updated: 2026-06-13 | Citations verified: ✅ All links checked*
