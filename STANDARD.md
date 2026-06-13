# Codebase Standard

## template_repo_path
<!-- SA กำหนด path ที่ Dev ต้อง clone central repo ไว้ -->
template_repo_path: ../codebase-standard-repo

## Naming Conventions
- Files: kebab-case (auth-service.ts, not authService.ts)
- Classes: PascalCase
- Functions/variables: camelCase
- Constants: SCREAMING_SNAKE_CASE
- Interfaces: prefix I (IAuthService)

## Error Handling
- ทุก async function ต้อง try/catch หรือ propagate error ขึ้นไป
- ใช้ custom error class ที่ extend BaseError จาก shared/
- ห้าม swallow error โดยไม่ log

## Logging
- ใช้ Logger จาก shared/skeleton/logger.ts เท่านั้น
- ห้าม console.log ใน production code
- Log level: error > warn > info > debug

## Code Organization
- 1 class per file
- Max file length: 300 lines (ถ้าเกิน = ควรแตก module)
- Export จาก index.ts ของแต่ละ module
