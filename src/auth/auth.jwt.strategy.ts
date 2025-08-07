

import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import {ConfigService } from '@nestjs/config';
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET') || 'default_secret_key',
    });
  }

  /**
   * Validates the JWT payload and attaches user info to the request object.
   * @param {{ sub: number, email: string }} payload - The decoded JWT payload.
   * @returns {Promise<{ userId: number, email: string }>} The validated user information.
   */
  async validate(payload: { sub: number, email: string }): Promise<{ userId: number, email: string }> {
    return { userId: payload.sub, email: payload.email };
  }
}
