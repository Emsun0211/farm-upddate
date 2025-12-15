import { Module } from '@nestjs/common';
import { JwtModule, JwtModuleOptions } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { PasswordService } from './password.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { JwtStrategy } from './strategies/jwt.strategy';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { PermissionsGuard } from './guards/permissions.guard';

/**
 * Auth Module
 * 
 * Handles authentication and authorization:
 * - User registration and login
 * - JWT token generation
 * - Password hashing
 * - JWT Strategy for token validation
 * - Guards for route protection
 * 
 * Dependencies:
 * - PrismaModule (global) - for database access
 * - JwtModule - for JWT token handling
 * - PassportModule - for authentication strategies
 */
@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService): JwtModuleOptions => {
        const expiresIn = configService.get<string>('JWT_EXPIRES_IN') || '7d';
        return {
          secret: configService.get<string>('JWT_SECRET') || 'default-secret-change-in-production',
          signOptions: {
            expiresIn: expiresIn as any, // StringValue is a branded type, string values like "7d" are valid
          },
        };
      },
      inject: [ConfigService],
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    PasswordService,
    PrismaService,
    JwtStrategy, // JWT Strategy for Passport
    JwtAuthGuard, // Authentication guard
    RolesGuard, // Role-based authorization guard
    PermissionsGuard, // Permission-based authorization guard
  ],
  exports: [
    AuthService,
    PasswordService,
    JwtModule,
    JwtAuthGuard, // Export guards for use in other modules
    RolesGuard,
    PermissionsGuard,
  ],
})
export class AuthModule {}
