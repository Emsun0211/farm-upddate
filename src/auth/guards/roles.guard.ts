import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

/**
 * Roles Guard
 * 
 * Checks if the authenticated user has one of the required roles.
 * 
 * Usage:
 * @Roles('OWNER', 'MANAGER')
 * @UseGuards(JwtAuthGuard, RolesGuard)
 * 
 * This guard:
 * 1. Extracts required roles from @Roles() decorator
 * 2. Gets user from request.user (set by JwtAuthGuard)
 * 3. Checks if user has at least one of the required roles
 * 4. Throws ForbiddenException if user doesn't have required role
 */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // Get required roles from @Roles() decorator
    const requiredRoles = this.reflector.getAllAndOverride<string[]>('roles', [
      context.getHandler(),
      context.getClass(),
    ]);

    // If no roles required, allow access
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    // User should be authenticated (JwtAuthGuard should run first)
    if (!user) {
      throw new ForbiddenException('User not authenticated');
    }

    // Get user's roles from userRoles relation
    const userRoles = user.userRoles || [];
    const roleNames = userRoles.map((ur: any) => ur.role?.name).filter(Boolean);

    // Check if user has at least one of the required roles
    const hasRequiredRole = requiredRoles.some((role) =>
      roleNames.includes(role),
    );

    if (!hasRequiredRole) {
      throw new ForbiddenException(
        `Access denied. Required roles: ${requiredRoles.join(', ')}`,
      );
    }

    return true;
  }
}

