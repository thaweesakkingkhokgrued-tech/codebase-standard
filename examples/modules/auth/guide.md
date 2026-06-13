# Auth Module — Dev Guide

## Environment Variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `AUTH_SECRET` | ✅ | — | JWT signing secret (min 32 chars) |
| `JWT_EXPIRY` | — | `24h` | Token lifetime |
| `BCRYPT_COST` | — | `12` | bcrypt cost factor |

## Dependencies

```bash
npm install bcrypt jsonwebtoken
npm install --save-dev @types/bcrypt @types/jsonwebtoken
```

## การใช้งาน AuthGuard

เพิ่ม guard ใน route ที่ต้องการ protect:
```typescript
// ตัวอย่างเท่านั้น — ดู skeleton/auth-guard.ts สำหรับ implementation
app.use('/api/protected', authGuard);
```

## Error Codes

| Code | HTTP | Description |
|---|---|---|
| `AUTH_001` | 401 | Invalid credentials |
| `AUTH_002` | 401 | Token expired |
| `AUTH_003` | 401 | Token invalid |
| `AUTH_004` | 403 | Insufficient permissions |

ห้ามเพิ่ม error code โดยไม่แจ้ง SA — error codes ต้อง consistent ทั้ง codebase

## Rollback Procedure

ถ้า deploy แล้วมีปัญหา:
1. Set `AUTH_SECRET` กลับเป็น secret เก่า → tokens เก่า valid อีกครั้ง
2. Revert migration ด้วย `npm run migrate:down`
3. แจ้ง SA ทันที
