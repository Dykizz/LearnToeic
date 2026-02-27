import { Role } from '@prisma/client';

export interface IJwtPayload {
  id: number;
  email: string;
  fullName: string;
  role: Role;
  iat?: number;
  exp?: number;
}
