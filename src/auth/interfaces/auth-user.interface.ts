import { Role } from '../../common/enums/role.enum.js';

/** Data stored inside the JWT token. "sub" (subject) is the userId. */
export interface JwtPayload {
  sub: number;
  username: string;
  role: Role;
}

/** The logged-in user attached to each request by JwtAuthGuard. */
export interface AuthUser {
  userId: number;
  username: string;
  fullName: string;
  role: Role;
}
