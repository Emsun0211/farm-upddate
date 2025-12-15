import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';

/**
 * JWT Strategy
 * 
 * Validates JWT tokens from the Authorization header.
 * Extracts user information and attaches it to the request.
 * 
 * This strategy:
 * 1. Extracts JWT from Authorization: Bearer <token> header
 * 2. Verifies token signature and expiration
 * 3. Calls validate() with decoded payload
 * 4. Returns user object that gets attached to request.user
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private configService: ConfigService,
    private prisma: PrismaService,
  ) {
    const secret = configService.get<string>('JWT_SECRET') || 'default-secret-change-in-production';
    
    // Log in development to help debug
    if (process.env.NODE_ENV === 'development') {
      console.log('JWT Strategy initialized with secret:', secret ? '***SET***' : '***NOT SET***');
    }
    
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: secret,
    });
  }

  /**
   * Validate method called by Passport after JWT is verified
   * 
   * This method:
   * 1. Receives the decoded JWT payload (contains sub: userId, email)
   * 2. Fetches the full user from database with roles and permissions
   * 3. Checks if user is active
   * 4. Returns user object that will be attached to request.user
   * 
   * @param payload - Decoded JWT payload (contains userId as 'sub', email)
   * @returns User object that will be attached to request.user
   * @throws UnauthorizedException if user not found or inactive
   */
  async validate(payload: { sub: string; email: string }) {
    // Log in development to help debug
    if (process.env.NODE_ENV === 'development') {
      console.log('✅ JWT Token validated successfully. Payload:', {
        userId: payload.sub,
        email: payload.email,
      });
    }
    
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      include: {
        userRoles: {
          include: {
            role: {
              include: {
                rolePermissions: {
                  include: {
                    permission: true,
                  },
                },
              },
            },
            farm: true, // Include farm info for farm-scoped roles
          },
        },
        employee: {
          include: {
            farm: true,
          },
        },
      },
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('User account is deactivated');
    }

    // Return user object (attached to request.user)
    // Exclude password from the returned object
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }
}

