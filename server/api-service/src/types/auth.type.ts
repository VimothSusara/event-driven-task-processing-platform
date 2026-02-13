import { User as PrismaUser } from 'src/generated/prisma/client';

export type User = PrismaUser;

export type TokenPayload = {
  id: string;
  email: string;
  role: string;
};

export type TokenResponse = {
  accessToken: string;
  refreshToken: string;
};

export type AuthRequest = {
  user: User;
  cookies: {
    refreshToken?: string;
    accessToken?: string;
  };
};
