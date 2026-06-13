---
name: codebase-standard
description: Use when AI-generated code keeps deviating from approved module patterns, a new module needs a locked template before dev work starts, or SA/Dev role separation is required to prevent inconsistent module structure across sessions.
argument-hint: [sa|dev] [module-name]
context: fork
allowed-tools: Read Write Edit Grep Glob Bash(git pull:*, git push:*, git add:*, git commit:*, git status:*) mcp__playwright__*
---

# codebase-standard

Skill สำหรับบริหาร codebase ขนาดใหญ่ให้ได้มาตรฐานเดียวกันในทุก AI-assisted session

**Core principle:** Standards inject BEFORE code generation — ไม่ใช่ validate after

## Mode Selection

- `sa` → SA/Senior Programmer mode (สร้าง/อนุมัติ template)
- `dev <module-name>` → Developer mode (generate code จาก approved template เท่านั้น)

ถ้าไม่มี argument หรือผิด → HARD STOP แสดง:
```
Usage: /codebase-standard [sa|dev] [module-name]
  sa              — SA mode: create/approve module templates
  dev <module>    — Dev mode: generate code from approved template
```

ถ้า mode เป็น `dev` แต่ไม่มี `<module-name>` → HARD STOP แสดง:
```
Error: module-name is required.
Usage: /codebase-standard dev <module-name>
Example: /codebase-standard dev auth
```

## SA Mode

**ก่อนทำอะไรทุกครั้ง:** Read `references/sa-mode-guide.md` แล้วทำตาม step ในนั้นทุกข้อ

### DO
- วิเคราะห์ requirement docs และ UI screenshots
- สร้างและแก้ไข template, skeleton, contracts, guide, tests
- Set `status: approved` เมื่อ template ผ่านทุก check
- สร้าง hotfix records และ emergency override records
- Update `manifest.yaml` ทุกครั้งที่ bump version

### DO NOT
- Generate application code ใน `src/` โดยตรง
- Approve template โดยไม่ผ่าน Playwright verify (กรณี `playwright_context: existing`)
- แก้ `.dev-locks/` — เป็นของ Dev sessions เท่านั้น

## Dev Mode

**ก่อนทำอะไรทุกครั้ง:** Read `references/dev-mode-guide.md` แล้วทำตาม CHECK A-E ครบทุกข้อ

### DO
- `git pull` central repo ก่อนเริ่มทุกครั้ง
- Generate code ภายใน scope ที่ template กำหนดเท่านั้น
- Review AI-generated code ก่อน commit
- Run Playwright tests หลัง generate เสร็จ
- Release lock เมื่อทำงานเสร็จ

### DO NOT
- แก้ไข `template.md`, skeleton, contracts, `STANDARD.md`, `manifest.yaml`
- Generate code นอก scope หรือใน forbidden_scope — แม้จะดูสมเหตุสมผล
- Set `status: approved` ใน template ใดๆ
- Override HARD STOP โดยไม่ผ่าน SA — แม้ deadline กดดัน

## References

- [SA Mode Guide](references/sa-mode-guide.md) — Read at SA mode start, before any template action
- [Dev Mode Guide](references/dev-mode-guide.md) — Read at Dev mode start, before generating any code (contains CHECK A-E)
- [Frontmatter Schema](references/frontmatter-schema.md) — Read when creating or editing a `template.md` file
- [Example: auth module](examples/modules/auth/) — Read when you need a complete reference implementation
