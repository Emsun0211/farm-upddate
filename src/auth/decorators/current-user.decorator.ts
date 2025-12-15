import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/**
 * Current User Decorator
 * 
 * Extracts the authenticated user from the request object.
 * The user is attached to request.user by JwtAuthGuard after token validation.
 * 
 * Usage:
 * @Get()
 * async getProfile(@CurrentUser() user: User) {
 *   return user;
 * }
 * 
 * The user object includes:
 * - Basic user info (id, email, firstName, lastName, etc.)
 * - userRoles: Array of user roles with role and permission details
 * - employee: Employee record if user is linked to a farm
 */
export const CurrentUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);

