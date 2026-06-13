# codebase-standard

> Claude Code skill for module-level codebase governance in AI-assisted development teams.

**Standards injected before generation — not validated after.**

---

## The Problem

Every AI coding session starts from zero. Claude doesn't know:
- Which modules have PCI compliance boundaries
- Which service contracts are at v2.0 while your template still references v1.0
- That the SA decided auth must use stateless JWT only — not sessions

Result: every developer (especially juniors using AI) generates code based on *their understanding + what AI thinks is right* — not actual architectural decisions.

## The Solution

`codebase-standard` is a Claude Code skill with two modes in one:

| Mode | Command | Purpose |
|------|---------|---------|
| **SA Mode** | `/codebase-standard sa` | Create/approve module templates, define scope, manage versions |
| **Dev Mode** | `/codebase-standard dev <module>` | Generate code only within approved templates, with 5 gate checks |

**Core principle:** SA initiates ALL changes. Dev cannot request changes. Dev is a reviewer of AI-generated code, not a writer of standards.

---

## Quick Start

### Installation

1. Clone or copy this repo into your project:
   ```bash
   git clone https://github.com/thaweesakkingkhokgrued-tech/codebase-standard .codebase-standard
   ```

2. Add to your project's `CLAUDE.md`:
   ```markdown
   ## Skills
   /codebase-standard — See .codebase-standard/SKILL.md
   ```

3. In Claude Code, type:
   ```
   /codebase-standard sa
   ```

### First-Time SA Setup

```
/codebase-standard sa
```

Claude will:
1. Read `references/sa-mode-guide.md`
2. Check `manifest.yaml` for consistency
3. Guide you through creating your first module template

### Developer Usage

```
/codebase-standard dev auth
```

Claude will:
1. `git pull` the central repo
2. Run CHECK A–E (5 gate checks)
3. HARD STOP if any gate fails
4. Generate code only within template scope

---

## 5 Gate Checks (Pre-Generation)

Before generating any code, Claude runs these natively via Read/Glob tools — no external scripts, no CI dependency:

| Gate | What It Checks | On Fail |
|------|---------------|---------|
| **A** | `template.md` has `status: approved` | HARD STOP |
| **B** | Template version matches `manifest.yaml` | HARD STOP |
| **C** | Contract files exist + version matches | HARD STOP |
| **D** | No concurrent dev lock on this module | HARD STOP |
| **E** | No active hotfix notice | WARNING only |

**HARD STOP means:** Claude stops generating and explains what must be fixed first — not generate-then-warn.

---

## Repository Structure

```
.codebase-standard/
├── SKILL.md                    # Claude Code skill definition
├── STANDARD.md                 # Global coding conventions
├── manifest.yaml               # Module registry + version source of truth
│
├── references/
│   ├── sa-mode-guide.md        # SA workflows A–D
│   ├── dev-mode-guide.md       # Dev CHECK A–E + scope enforcement
│   └── frontmatter-schema.md   # Template field reference
│
├── modules/                    # Created by SA per project
│   └── <module>/
│       ├── template.md         # YAML frontmatter + implementation guide
│       ├── skeleton/           # Code stubs (Not Implemented)
│       ├── tests/
│       │   └── critical.spec.ts
│       └── guide.md
│
├── contracts/                  # TypeScript interface files with version comments
├── .dev-locks/                 # Active dev session locks (manual release)
├── hotfixes/                   # Emergency scope overrides
└── emergency-override/         # Verbal SA approval records
```

---

## Template Format

Templates are YAML frontmatter + Markdown — machine-readable config and human-readable documentation in one file:

```yaml
---
module: auth
status: approved          # GATE A: Dev HARD STOPs if draft/deprecated
version: "1.2"            # GATE B: Must match manifest.yaml
scope:
  - src/modules/auth/**
forbidden_scope:
  - src/modules/payment/**
depends_on:
  - module: user
    contract: contracts/auth-user.interface.ts
    contract_version: "1.0"   # GATE C: Contract must exist + version match
playwright_context: existing  # or: greenfield
approved_by: "architect@company.com"
approved_at: "2026-06-13"
---

# Auth Module — Implementation Skeleton

## Architecture Constraints
- JWT strategy: stateless RS256 only
- Session storage: Redis with TTL, never in-memory
- Password hashing: bcrypt rounds >= 12
```

---

## Emergency Flows

### Hotfix Fast-Track (SA creates)
When a production incident requires scope override:

```yaml
# hotfixes/auth-HF-001.md
---
module: auth
hotfix_id: HF-001
issue: "null token crash on expired session"
approved_date: 2026-06-13
status: active
scope_override:
  - src/middleware/auth-guard.ts
---
```

### Emergency Override (when SA is unreachable)
Dev documents verbal SA approval:

```yaml
# emergency-override/auth-2026-06-13T0215.md
---
module: auth
override_by: "dev@company.com"
sa_verbal_approval: "sa@company.com via Slack at 02:15"
reason: "Production crash — null token bug"
review_deadline: 2026-06-14
status: pending-review
---
```

---

## Comparison with Existing Tools

| Feature | CLAUDE.md | Cursor .mdc | AWS Kiro | **codebase-standard** |
|---------|-----------|-------------|----------|----------------------|
| Module-level standards | ❌ Project | ⚠ Glob (advisory) | ❌ Project | ✅ Per-module |
| SA/Dev role separation | ❌ | ❌ | ❌ | ✅ Dual-mode |
| Version locking | ❌ | ❌ | ❌ | ✅ Manifest + gate |
| Pre-generation enforcement | ⚠ Advisory | ⚠ Advisory | ⚠ Advisory | ✅ HARD STOP |
| Hotfix override protocol | ❌ | ❌ | ❌ | ✅ Structured |
| Contract versioning | ❌ | ❌ | ❌ | ✅ Gate check |
| Works without CI/CD | ✅ | ✅ | ✅ | ✅ |

---

## Research Foundation

| Statistic | Source |
|-----------|--------|
| 42% of dev time lost to technical debt | [Stripe Developer Coefficient Report, 2018](https://stripe.com/files/reports/the-developer-coefficient.pdf) |
| 45% of AI-generated code has security vulnerabilities | [Veracode GenAI Code Security Report, July 2025](https://www.veracode.com/resources/analyst-reports/2025-genai-code-security-report/) |
| 65% of vibe-coded apps have security issues | [Escape.tech / TechTarget, 2025](https://www.techtarget.com/searchcio/feature/vibe-coding-security-crisis-CIOs-cant-ignore) |
| Only 27% of AI instruction file content is actionable | [Mészáros, 2026 — 28,721 repos](https://cleverhoods.medium.com/the-state-of-ai-instruction-quality-30k-repo-analysis-ce49c7667a57) |
| Spec-Driven Development in "Assess" ring | [Thoughtworks Tech Radar Vol.34, Nov 2025](https://www.thoughtworks.com/radar/techniques/spec-driven-development) |
| 4× growth in code duplication from AI tools (2020→2024) | [GitClear AI Copilot Code Quality 2025](https://www.gitclear.com/ai_assistant_code_quality_2025_research) |

---

## Known Limitations

- **Behavioral HARD STOPs** — Claude instructions, not OS-level interceptions. A determined user can override under pressure. Mitigate with SA review process.
- **SA single point of failure** — Emergency override path built in. SA must designate backup approvers.
- **Manual lock release** — No auto-expiry. Timestamps allow easy escalation.
- **Initial setup investment** — Start with 5 critical modules. Use `status: draft` as placeholder for the rest.

---

## Documentation

| File | Purpose |
|------|---------|
| [`SKILL.md`](SKILL.md) | Claude Code skill definition (entry point) |
| [`references/sa-mode-guide.md`](references/sa-mode-guide.md) | SA workflows A–D |
| [`references/dev-mode-guide.md`](references/dev-mode-guide.md) | Dev CHECK A–E + scope rules |
| [`references/frontmatter-schema.md`](references/frontmatter-schema.md) | All template fields |
| [`examples/modules/auth/`](examples/modules/auth/) | Complete reference implementation |
| [`docs/codebase-standard-user-guide.md`](docs/codebase-standard-user-guide.md) | Full user guide |
| [`docs/codebase-standard-pitch.md`](docs/codebase-standard-pitch.md) | Pitch deck with research citations |
| [`docs/codebase-standard-slides.html`](docs/codebase-standard-slides.html) | HTML presentation (open in browser) |

---

## License

MIT

---

*Proposed by SA Programmer Project · 2026-06-13 · Built with Claude Code*
