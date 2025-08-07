import { Controller, Post, Body, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { SignInDto} from './dtos/signin.dto';
import { ApiResponse } from './response.interface';
import { CommonMessages } from './common/common-messages';

@Controller('api/auth')
export class AuthController {
    constructor(private authService: AuthService) { }

    /**
 * Handles user sign-in.
 * @route POST /auth/signin
 * @param {SingInDto} body - The login credentials including email and password.
 * @returns {Promise<{ access_token: string }>} A JWT access token if credentials are valid.
 * @throws {UnauthorizedException} If the credentials are invalid.
 */
    @Post('/signin')
    async signIn(@Body() body: SignInDto): Promise<ApiResponse> {
        const user = await this.authService.validateCredentials(
            body
        );
        if (!user) {
            throw new UnauthorizedException(CommonMessages.InvalidCredentials);
        }

        const tokens = await this.authService.signIn(user);

        return {
            success: true,
            message: CommonMessages.UserSignedInsuccessfully,
            data: {
                username: user.email,
                access_token: tokens.access_token,
                refresh_token: tokens.refresh_token,
            },
        };

    }

}
