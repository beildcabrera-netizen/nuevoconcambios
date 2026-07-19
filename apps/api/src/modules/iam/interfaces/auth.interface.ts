export interface IJwtPayload {
  sub: string; // user id
  email: string;
  ci: string;
  role?: string;
  roleId?: string;
}

export interface IAuthResponse {
  access_token: string;
  user: {
    id: string;
    ci: string;
    email: string;
    firstName: string;
    lastName: string;
    role?: any;
    hasSystemAccess: boolean;
  };
}

export interface ITokenRefreshResponse {
  access_token: string;
}
