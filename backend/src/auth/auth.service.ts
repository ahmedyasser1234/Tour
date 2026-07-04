import { Injectable, UnauthorizedException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { LoginDto, RegisterDto } from './auth.dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existing) throw new ConflictException('Email already in use');

    const hashedPassword = await bcrypt.hash(dto.password, 10);
    
    // Generate secure random token
    const token = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 1); // 1 hour expiration

    // Transaction for Outbox Pattern
    const user = await this.prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          email: dto.email,
          password: hashedPassword,
          firstName: dto.firstName,
          lastName: dto.lastName,
          isVerified: false,
          activationTokenHash: tokenHash,
          activationExpiresAt: expiresAt,
          lastEmailSentAt: new Date(),
        },
      });

      await tx.outboxMessage.create({
        data: {
          type: 'EMAIL_ACTIVATION',
          payload: JSON.stringify({ email: newUser.email, token }),
        }
      });

      return newUser;
    });

    // We don't generate JWT token yet if they are not verified, 
    // or maybe we do but mark them unverified. Let's return a success message.
    return { message: 'Registration successful. Please check your email to activate your account.' };
  }

  async activate(token: string) {
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const user = await this.prisma.user.findFirst({ where: { activationTokenHash: tokenHash } });

    if (!user) {
      throw new BadRequestException('Invalid or expired activation token');
    }

    if (user.isVerified) {
      return { message: 'Account is already activated' };
    }

    if (user.activationExpiresAt && user.activationExpiresAt < new Date()) {
      throw new BadRequestException('Activation token has expired');
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        isVerified: true,
        activationTokenHash: null,
        activationExpiresAt: null,
      }
    });

    return { message: 'Account activated successfully' };
  }

  async resendActivation(email: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    
    // Prevent Email Enumeration: Always return a generic success message
    if (!user) {
      return { message: 'If your email is registered, you will receive an activation link.' };
    }

    if (user.isVerified) {
      return { message: 'If your email is registered, you will receive an activation link.' };
    }

    // Cooldown check (60 seconds)
    if (user.lastEmailSentAt) {
      const diff = new Date().getTime() - user.lastEmailSentAt.getTime();
      if (diff < 60000) {
        throw new BadRequestException('Please wait 60 seconds before requesting another email');
      }
    }

    const token = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 1);

    await this.prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: user.id },
        data: {
          activationTokenHash: tokenHash,
          activationExpiresAt: expiresAt,
          lastEmailSentAt: new Date(),
        }
      });

      await tx.outboxMessage.create({
        data: {
          type: 'EMAIL_ACTIVATION',
          payload: JSON.stringify({ email: user.email, token }),
        }
      });
    });

    return { message: 'If your email is registered, you will receive an activation link.' };
  }

  async forgotPassword(email: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      return { message: 'If your email is registered, you will receive a password reset link.' };
    }

    const token = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 1);

    await this.prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: user.id },
        data: {
          resetTokenHash: tokenHash,
          resetTokenExpiresAt: expiresAt,
        }
      });

      await tx.outboxMessage.create({
        data: {
          type: 'PASSWORD_RESET',
          payload: JSON.stringify({ email: user.email, token }),
        }
      });
    });

    return { message: 'If your email is registered, you will receive a password reset link.' };
  }

  async resetPassword(dto: import('./auth.dto').ResetPasswordDto) {
    const tokenHash = crypto.createHash('sha256').update(dto.token).digest('hex');
    const user = await this.prisma.user.findFirst({ where: { resetTokenHash: tokenHash } });

    if (!user) {
      throw new BadRequestException('Invalid or expired password reset token');
    }

    if (user.resetTokenExpiresAt && user.resetTokenExpiresAt < new Date()) {
      throw new BadRequestException('Password reset token has expired');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        resetTokenHash: null,
        resetTokenExpiresAt: null,
      }
    });

    return { message: 'Password has been reset successfully' };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user) throw new UnauthorizedException('Invalid credentials');

    if (!user.isVerified) {
      throw new UnauthorizedException('Please activate your account first');
    }

    const isMatch = await bcrypt.compare(dto.password, user.password);
    if (!isMatch) throw new UnauthorizedException('Invalid credentials');

    return this.generateTokens(user);
  }

  async refresh(refreshToken: string) {
    if (!refreshToken) throw new UnauthorizedException('No refresh token provided');

    const hash = crypto.createHash('sha256').update(refreshToken).digest('hex');
    const user = await this.prisma.user.findFirst({ where: { refreshTokenHash: hash } });

    if (!user) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    // Refresh Token Rotation: issue a new set of tokens and invalidate the old one
    return this.generateTokens(user);
  }

  async logout(userId: number) {
    await this.prisma.user.update({
      where: { id: userId },
      data: { refreshTokenHash: null }
    });
    return { message: 'Logged out successfully' };
  }

  private async generateTokens(user: any) {
    const payload = { sub: user.id, email: user.email, role: user.role };
    
    // Short-lived access token
    const accessToken = this.jwtService.sign(payload, { expiresIn: '15m' });
    
    // Long-lived refresh token
    const refreshToken = crypto.randomBytes(40).toString('hex');
    const refreshTokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');

    await this.prisma.user.update({
      where: { id: user.id },
      data: { refreshTokenHash }
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      }
    };
  }
}
