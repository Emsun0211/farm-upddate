import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PasswordService } from './password.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtService } from '@nestjs/jwt';

/**
 * Auth Service
 * 
 * Handles user authentication including:
 * - User registration
 * - User login
 * - JWT token generation
 * - User validation
 */
@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private passwordService: PasswordService,
    private jwtService: JwtService,
  ) {}

  /**
   * Register a new user
   * @param registerDto - Registration data
   * @returns User information and access token
   */
  async register(registerDto: RegisterDto) {
    // Check if user already exists
    const existingUser = await this.prisma.user.findUnique({
      where: { email: registerDto.email,  },
    });
    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    const existingPhone = await this.prisma.user.findFirst({
      where: { phone: registerDto.phone  },
    });
    if (existingPhone) {
      throw new ConflictException('User with this phone number already exists');
    }

    const existingFarm = await this.prisma.farm.findFirst({
      where: { name: registerDto.farmName  },
    });

    if (existingFarm) {
      throw new ConflictException('Farm with this name already exists');
    }

    // Hash the password
    const hashedPassword = await this.passwordService.hashPassword(
      registerDto.password,
    );

    // Use transaction to ensure all-or-nothing creation
    const result = await this.prisma.$transaction(async (tx) => {
      // Create the user
      const user = await tx.user.create({
        data: {
          email: registerDto.email,
          password: hashedPassword,
          firstName: registerDto.firstName,
          lastName: registerDto.lastName,
          phone: registerDto.phone,
        },
      });

      // Create the farm
      const ownerName = registerDto.firstName
        ? `${registerDto.firstName} ${registerDto.lastName || ''}`.trim()
        : null;

      const farm = await tx.farm.create({
        data: {
          name: registerDto.farmName,
          ownerName: ownerName,
          ownerEmail: user.email,
          ownerPhone: registerDto.phone,
          // isActive defaults to true in schema, so we don't need to set it explicitly
        },
      });

      // Create Employee record linking user to farm as owner
      await tx.employee.create({
        data: {
          farmId: farm.id,
          userId: user.id,
          role: 'Owner',
          isActive: true,
        },
      });

      // Assign OWNER role to user for this farm
      const ownerRole = await tx.role.findUnique({
        where: { name: 'OWNER' },
      });

      if (ownerRole) {
        await tx.userRole.create({
          data: {
            userId: user.id,
            roleId: ownerRole.id,
            farmId: farm.id,
          },
        });
      }

      return { user, farm };
    });

    // Generate JWT token
    const accessToken = await this.generateToken(result.user.id, result.user.email);

    // Update last login
    await this.prisma.user.update({
      where: { id: result.user.id },
      data: { lastLoginAt: new Date() },
    });

    // Return user info, token, and farm info (exclude password)
    const { password, ...userWithoutPassword } = result.user;
    return {
      accessToken,
      user: userWithoutPassword,
      farm: {
        id: result.farm.id,
        name: result.farm.name,
        isActive: (result.farm as any).isActive ?? true, // Type assertion until TypeScript picks up regenerated types
      },
    };
  }

  /**
   * Login an existing user
   * @param loginDto - Login credentials
   * @returns User information and access token
   */
  async login(loginDto: LoginDto) {
    // Find user by email
    const user = await this.prisma.user.findUnique({
      where: { email: loginDto.email },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Check if user is active
    if (!user.isActive) {
      throw new UnauthorizedException('Account is deactivated');
    }

    // Verify password
    const isPasswordValid = await this.passwordService.comparePassword(
      loginDto.password,
      user.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // Generate JWT token
    const accessToken = await this.generateToken(user.id, user.email);

    // Update last login
    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    // Return user info and token (exclude password)
    const { password, ...userWithoutPassword } = user;
    return {
      accessToken,
      user: userWithoutPassword,
    };
  }


  



 /**
  * Forgot password
  * @param email - User email
  * @returns User information and access token
  */
  async forgotPassword(email: string) {
    const user = await this.prisma.user.findUnique({
      where: { email: email },
    });
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }
    // Send email to user with password reset link
    const resetToken = await this.generateToken(user.id, user.email);
    const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
    console.log(resetLink);
    // Password reset link will be sent to user's email
    // await this.emailService.sendResetPasswordEmail(user.email, resetLink);
    return { message: 'Password reset email sent' };
  }

  /**
   * Reset password
   * @param token - Password reset token
   * @param password - New password
   * @returns User information and access token
   */
  async resetPassword(token: string, password: string) {
    const decodedToken = this.jwtService.verify(token);
    if (!decodedToken) {
      throw new UnauthorizedException('Invalid token');
    }
    const user = await this.prisma.user.findUnique({
      where: { id: decodedToken.sub },
    });
    if (!user) {
      throw new UnauthorizedException('Invalid token');
    }
    const isPasswordValid = await this.passwordService.comparePassword(password, user.password);
    if (isPasswordValid) {
      throw new ConflictException('New password cannot be the same as the old password');
    }
    const hashedPassword = await this.passwordService.hashPassword(password);
    await this.prisma.user.update({
      where: { id: user.id },
      data: { password: hashedPassword },
    });
    return { message: 'Password reset successful' };
  }

  /**
   * Validate user by ID (used by JWT strategy)
   * @param userId - User ID
   * @returns User information or null
   */
  async validateUser(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        lastLoginAt: true,
      },
    });

    if (!user || !user.isActive) {
      return null;
    }

    return user;
  }

  /**
   * Generate JWT token
   * @param userId - User ID
   * @param email - User email
   * @returns JWT access token
   */
  private async generateToken(userId: string, email: string): Promise<string> {
    const payload = { sub: userId, email };
    return this.jwtService.signAsync(payload);
  }
}
