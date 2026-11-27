import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

/** Body of POST /api/v1/auth/login */
export class LoginDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  username: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(72)
  password: string;
}
