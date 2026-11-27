import {
  IsEnum,
  IsNotEmpty,
  IsString,
  Length,
  Matches,
  MaxLength,
} from 'class-validator';
import { Role } from '../../common/enums/role.enum.js';

/** Body of POST /api/v1/auth/register (Owner creates a staff account). */
export class CreateUserDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  fullName: string;

  @IsString()
  @Length(4, 30)
  @Matches(/^[a-zA-Z0-9_.]+$/, {
    message: 'username can only contain letters, numbers, _ and .',
  })
  username: string;

  /** Plain password from the client. Only the bcrypt hash is saved. */
  @IsString()
  @Length(8, 72)
  password: string;

  @IsEnum(Role, { message: 'role must be Owner or Cashier' })
  role: Role;
}
