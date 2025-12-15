import { SetMetadata } from '@nestjs/common';

/**
 * Permissions Decorator
 * 
 * Sets metadata for required permissions on a route handler or controller.
 * 
 * Usage:
 * @Permissions('farms.read', 'farms.create')
 * @Get()
 * async getFarms() { ... }
 * 
 * Must be used with PermissionsGuard:
 * @UseGuards(JwtAuthGuard, PermissionsGuard)
 */
export const Permissions = (...permissions: string[]) =>
  SetMetadata('permissions', permissions);

