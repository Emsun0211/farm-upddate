import { Injectable, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

/**
 * JWT Authentication Guard
 * 
 * Protects routes by requiring a valid JWT token.
 * 
 * Usage:
 * - Apply to controller: @UseGuards(JwtAuthGuard)
 * - Apply to specific route: @UseGuards(JwtAuthGuard)
 * - Use @Public() decorator to bypass authentication
 * 
 * This guard:
 * 1. Checks if route is marked as public (@Public())
 * 2. If not public, validates JWT token via Passport
 * 3. Attaches authenticated user to request.user
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private reflector: Reflector) {
    super();
  }

  /**
   * Check if route can be activated
   * Allows public routes to bypass authentication
   */
  canActivate(context: ExecutionContext) {
    // Check if route is marked as public
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true; // Allow access without authentication
    }

    // Log request details in development
    if (process.env.NODE_ENV === 'development') {
      const request = context.switchToHttp().getRequest();
      const authHeader = request.headers?.authorization;
      console.log('🔐 JWT Guard - Request details:', {
        method: request.method,
        url: request.url,
        hasAuthHeader: !!authHeader,
        authHeaderPrefix: authHeader?.substring(0, 30) || 'none',
        allHeaders: Object.keys(request.headers || {}),
      });
    }

    // Otherwise, use default JWT authentication
    // super.canActivate() returns a Promise, so we need to handle it
    return super.canActivate(context);
  }

  /**
   * Handle authentication errors
   * Provides better error messages for debugging
   */
  handleRequest(err: any, user: any, info: any) {
    // You can log the error for debugging
    if (err || !user) {
      // Log the error for debugging (remove in production or use proper logger)
      if (process.env.NODE_ENV === 'development') {
        console.error('❌ JWT Auth Error Details:', {
          error: err?.message || err,
          errorType: err?.constructor?.name,
          info: info?.message || info?.name || info,
          infoType: info?.constructor?.name,
          infoFull: JSON.stringify(info, null, 2),
          user: user ? 'found' : 'not found',
        });
        
        // Common error messages with specific handling
        if (info?.name === 'TokenExpiredError') {
          console.error('⏰ Token has expired. Please login again.');
          throw new UnauthorizedException('Token has expired. Please login again.');
        }
        if (info?.name === 'JsonWebTokenError') {
          console.error('🔑 Invalid token. Check JWT_SECRET matches between token generation and validation.');
          console.error('   Error message:', info.message);
          throw new UnauthorizedException(`Invalid token: ${info.message}`);
        }
        if (info?.name === 'NotBeforeError') {
          console.error('⏳ Token not active yet.');
          throw new UnauthorizedException('Token not active yet.');
        }
        if (info?.message) {
          console.error('📝 Token Error:', info.message);
        }
      }
      
      // Throw proper NestJS exception
      if (err instanceof UnauthorizedException) {
        throw err;
      }
      throw new UnauthorizedException('Invalid or missing authentication token');
    }
    return user;
  }
}

