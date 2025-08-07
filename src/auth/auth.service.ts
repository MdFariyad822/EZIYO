

import { Injectable, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { SignInDto } from './dtos/signin.dto';
import { CommonMessages } from './common/common-messages'
import { InjectRepository } from '@nestjs/typeorm';
import { UserEntity } from './entities/user.entity';
import { Repository } from 'typeorm';
import { AuthResponse, UserDto } from './response.interface';

@Injectable()
export class AuthService {
    constructor(
        @InjectRepository(UserEntity)
        private usersRepo: Repository<UserEntity>,
        private jwtService: JwtService,
    ) { }

    /**
        * Finds a user by email.
        * @param {string} email - The email of the user to search for.
        * @returns {Promise<UserEntity | undefined>} The user entity if found, otherwise undefined.
        */
    async findByEmail(email: string): Promise<UserEntity | undefined> {
        const user = await this.usersRepo.findOne({ where: { email, is_deleted: false } });
        return user ?? undefined;
    }


    /**
    * Validates user credentials for login.
    * @param {SingInDto} body - The sign-in DTO containing email and password.
    * @returns {Promise<any>} The user object without the password if credentials are valid.
    * @throws {UnauthorizedException} If the user is not found, password is incorrect, or the account is inactive.
    */
    async validateCredentials(body: SignInDto): Promise<UserDto> {
        const { username, password } = body;
        const user = await this.findByEmail(username);
        if (user && password === user.password) {
            if (!user.is_active) {
                throw new UnauthorizedException(CommonMessages.AccountDisabled);
            }
            const { password, ...result } = user;
            return result;
        }
        throw new UnauthorizedException(CommonMessages.InvalidCredentials);
    }

    /**
     * Generates a JWT access token for the authenticated user.
     * @param {any} user - The authenticated user object.
     * @returns {Promise<{ email: string; access_token: string; refresh_token: string }>} The signed JWT token and user email.
     */
    async signIn(user: UserDto): Promise<AuthResponse> {
        const payload = { email: user.email, sub: user.user_id };

        // Access Token (short expiry)
        const access_token = this.jwtService.sign(payload, {
            secret: process.env.JWT_SECRET,
            expiresIn: process.env.ACCESS_EXPIRES_IN, // access token expiry
        });

        // Refresh Token (long expiry)
        const refresh_token = this.jwtService.sign(payload, {
            secret: process.env.JWT_REFRESH_SECRET,
            expiresIn: process.env.REFRESH_EXPIRES_IN, // refresh token expiry
        });

        // await this.usersService.updateRefreshToken(user.user_id, refresh_token);

        return {
            username: user.email,
            access_token,
            refresh_token,
        };

    }

}


