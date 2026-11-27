import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';

/**
 * Every route is protected by the JWT guard by default.
 * Put @Public() on a route that should work without a token (e.g. login).
 */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
