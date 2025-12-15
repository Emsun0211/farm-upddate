import { SetMetadata } from '@nestjs/common';

/**
 * Roles Decorator
 * 
 * Sets metadata for required roles on a route handler or controller.
 * 
 * Usage:
 * @Roles('OWNER', 'MANAGER')
 * @Get()
 * async getFarms() { ... }
 * 
 * Must be used with RolesGuard:
 * @UseGuards(JwtAuthGuard, RolesGuard)
 */
export const Roles = (...roles: string[]) => SetMetadata('roles', roles);

