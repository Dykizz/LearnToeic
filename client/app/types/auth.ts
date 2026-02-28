export enum Role {
  USER = "USER",
  ADMIN = "ADMIN",
}

export interface IJwtPayload {
  id: number;
  email: string;
  fullName: string;
  role: Role;
  iat?: number;
  exp?: number;
}

export interface IAuthResponse {
  accessToken: string;
  user: IJwtPayload & {
    avatarUrl: string;
  };
}
