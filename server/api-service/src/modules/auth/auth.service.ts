import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Prisma } from 'src/generated/prisma/client';
import { userWithRole } from 'src/selects/user.select';
import * as bcrypt from 'bcrypt';
import { UserDto } from 'src/dtos/auth.dto';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { TokenPayload, TokenResponse } from 'src/types/auth.type';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  private async findUser(where: Prisma.UserWhereUniqueInput) {
    return this.prisma.user.findUnique({
      where,
      select: userWithRole,
    });
  }

  async validateUser(email: string, password: string) {
    if (!email || !password) {
      throw new BadRequestException('Email and password are required');
    }
    const user = await this.findUser({ email });

    if (!user || !user.active) {
      throw new UnauthorizedException('Invalid Credentials');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid Credentials');
    }

    return user;
  }

  async login(user: UserDto) {
    const tokens = await this.generateTokens(user);

    const hashedRefreshToken = await bcrypt.hash(tokens.refreshToken, 10);

    await this.prisma.user.update({
      where: { id: user.id },
      data: { refreshToken: hashedRefreshToken },
    });

    return tokens;
  }

  private async generateTokens(user: UserDto): Promise<TokenResponse> {
    const payload: TokenPayload = {
      id: user.id,
      email: user.email,
      role: user.role ?? 'USER',
    };

    const jwtSecret = this.configService.get<string>('JWT_SECRET');
    const jwtExpiry = this.configService.get<string>('JWT_EXPIRY');
    const refreshSecret = this.configService.get<string>('JWT_REFRESH_SECRET');
    const refreshExpiry = this.configService.get<string>(
      'REFRESH_TOKEN_EXPIRY',
    );

    // Validate required config
    if (!jwtSecret || !jwtExpiry || !refreshSecret || !refreshExpiry) {
      throw new InternalServerErrorException('JWT configuration is missing');
    }

    const accessToken = await this.jwtService.signAsync(payload, {
      secret: jwtSecret,
      expiresIn: jwtExpiry as `${number}${'s' | 'm' | 'h' | 'd' | 'w' | 'y'}`,
    });

    const refreshToken = await this.jwtService.signAsync(payload, {
      secret: refreshSecret,
      expiresIn:
        refreshExpiry as `${number}${'s' | 'm' | 'h' | 'd' | 'w' | 'y'}`,
    });

    return { accessToken, refreshToken };
  }

  async createUser(email: string, password: string) {
    const hashedPassword = await bcrypt.hash(password, 10);
    return this.prisma.user.create({
      data: {
        email,
        password: hashedPassword,
      },
      select: userWithRole,
    });
  }

  async findUserByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }

  async findUserById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
    });
  }

  async refreshTokens(refreshToken: string): Promise<TokenResponse> {
    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token is required');
    }

    const refreshSecret = this.configService.get<string>('JWT_REFRESH_SECRET');
    if (!refreshSecret) {
      throw new InternalServerErrorException('JWT configuration is missing');
    }

    // Verify and decode the refresh token
    let payload: TokenPayload;
    try {
      payload = await this.jwtService.verifyAsync<TokenPayload>(refreshToken, {
        secret: refreshSecret,
      });
    } catch (error) {
      console.error('Refresh token verification failed:', error);
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    // Find user and verify stored refresh token
    const user = await this.prisma.user.findUnique({
      where: { id: payload.id },
      select: { ...userWithRole, refreshToken: true },
    });

    if (!user || !user.active || !user.refreshToken) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    // Verify the refresh token matches the stored hash
    const isTokenValid = await bcrypt.compare(refreshToken, user.refreshToken);
    if (!isTokenValid) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    // Generate new tokens (refresh token rotation)
    const tokens = await this.generateTokens(user);

    // Update stored refresh token
    const hashedRefreshToken = await bcrypt.hash(tokens.refreshToken, 10);
    await this.prisma.user.update({
      where: { id: user.id },
      data: { refreshToken: hashedRefreshToken },
    });

    return tokens;
  }

  async logout(userId: string): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: { refreshToken: null },
    });
  }

  async verifyRefreshToken(refreshToken: string): Promise<TokenPayload | null> {
    try {
      const refreshSecret =
        this.configService.get<string>('JWT_REFRESH_SECRET');
      if (!refreshSecret) {
        return null;
      }
      return await this.jwtService.verifyAsync<TokenPayload>(refreshToken, {
        secret: refreshSecret,
      });
    } catch (error) {
      console.error('Refresh token verification failed:', error);
      return null;
    }
  }
}
