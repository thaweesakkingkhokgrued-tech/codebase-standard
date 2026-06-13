import { IAuthUser } from '../../../contracts/auth-user.interface';

export interface ILoginRequest {
  email: string;
  password: string;
}

export interface IAuthToken {
  accessToken: string;
  expiresAt: Date;
}

export class AuthService {
  async login(request: ILoginRequest): Promise<IAuthToken> {
    throw new Error('Not implemented');
  }

  async logout(userId: string): Promise<void> {
    throw new Error('Not implemented');
  }

  async refresh(expiredToken: string): Promise<IAuthToken> {
    throw new Error('Not implemented');
  }

  async validateToken(token: string): Promise<IAuthUser> {
    throw new Error('Not implemented');
  }
}
