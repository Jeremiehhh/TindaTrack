import { SetMetadata } from '@nestjs/common';
import { Role } from '../enums/role.enum.js';

export const ROLES_KEY = 'roles';

/**
 * Limits a route to the given roles, e.g. @Roles(Role.Owner).
 * Routes without @Roles() are open to any logged-in user.
 */
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
