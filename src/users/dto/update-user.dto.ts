import { PartialType } from '@nestjs/mapped-types';
import { CreateUserDto } from './create-user.dto.js';

/** Body of PATCH /api/v1/users/:id - every field is optional. */
export class UpdateUserDto extends PartialType(CreateUserDto) {}
