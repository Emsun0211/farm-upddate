import { SetMetadata } from '@nestjs/common';

/**
 * Public Decorator
 * 
 * Marks a route as public (no authentication required).
 * Use this when you have a global JwtAuthGuard but want specific routes to be accessible without authentication.
 * 
 * Usage:
 * @Public()
 * @Get('public-endpoint')
 * async publicEndpoint() { ... }
 * 
 * This decorator works with JwtAuthGuard to bypass authentication.
 */
export const IS_PUBLIC_KEY = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

