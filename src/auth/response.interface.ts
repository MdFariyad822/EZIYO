

export interface AuthResponse {
  username: string;
  access_token: string;
  refresh_token: string;
}

export interface ApiResponse {
  success: boolean;
  message: string;
  data:AuthResponse;
}

export class UserDto {
  user_id: number;
  email: string;
  is_active: boolean;
}
