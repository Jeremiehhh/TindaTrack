import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
} from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { Role } from '../common/enums/role.enum.js';
import type { AuthUser } from '../auth/interfaces/auth-user.interface.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { UsersService } from './users.service.js';

/**
 * /api/v1/users - manage owner and cashier accounts (Owner only).
 * New accounts are created through POST /api/v1/auth/register.
 */
@Controller('users')
@Roles(Role.Owner)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  /** GET /api/v1/users */
  @Get()
  findAll() {
    return this.usersService.findAll();
  }

  /** GET /api/v1/users/:id */
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.findOne(id);
  }

  /** PATCH /api/v1/users/:id - change name, username, password, or role. */
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateUserDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.usersService.update(id, dto, user.userId);
  }

  /** DELETE /api/v1/users/:id */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthUser) {
    return this.usersService.remove(id, user.userId);
  }
}
