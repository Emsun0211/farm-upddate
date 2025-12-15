import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

/**
 * Permissions Guard
 * 
 * Checks if the authenticated user has the required permissions.
 * 
 * Usage:
 * @Permissions('farms.read', 'farms.create')
 * @UseGuards(JwtAuthGuard, PermissionsGuard)
 * 
 * This guard:
 * 1. Extracts required permissions from @Permissions() decorator
 * 2. Gets user from request.user (set by JwtAuthGuard)
 * 3. Collects all permissions from user's roles
 * 4. Checks if user has ALL required permissions
 * 5. Throws ForbiddenException if user doesn't have required permissions
 */
@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // Get required permissions from @Permissions() decorator
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
      'permissions',
      [context.getHandler(), context.getClass()],
    );

    // If no permissions required, allow access
    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    // User should be authenticated (JwtAuthGuard should run first)
    if (!user) {
      throw new ForbiddenException('User not authenticated');
    }

    // Extract all permissions from user's roles
    const userPermissions = new Set<string>();
    const userRoles = user.userRoles || [];

    userRoles.forEach((userRole: any) => {
      const rolePermissions = userRole.role?.rolePermissions || [];
      rolePermissions.forEach((rp: any) => {
        if (rp.permission?.name) {
          userPermissions.add(rp.permission.name);
        }
      });
    });

    // Check if user has ALL required permissions
    const hasAllPermissions = requiredPermissions.every((permission) =>
      userPermissions.has(permission),
    );

    if (!hasAllPermissions) {
      const missing = requiredPermissions.filter(
        (p) => !userPermissions.has(p),
      );
      throw new ForbiddenException(
        `Access denied. Missing permissions: ${missing.join(', ')}`,
      );
    }

    return true;
  }
}

