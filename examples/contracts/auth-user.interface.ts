// contracts/auth-user.interface.ts
// contract_version: "1.0"
// owner: sa@company.com
// ห้ามแก้ไข contract นี้โดยไม่ผ่าน SA — เปลี่ยน version ด้วยทุกครั้งที่แก้

export interface IAuthUser {
  id: string;
  email: string;
  roles: string[];
  isActive: boolean;
}
