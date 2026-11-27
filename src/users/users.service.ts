import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { User } from './entities/user.entity.js';

/** Number of bcrypt salt rounds (cost factor) used to hash passwords. */
export const SALT_ROUNDS = 10;

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  /** Creates an account. The password is hashed with bcrypt before saving. */
  async create(dto: CreateUserDto): Promise<User> {
    await this.ensureUsernameIsFree(dto.username);

    const user = this.usersRepository.create({
      fullName: dto.fullName,
      username: dto.username,
      role: dto.role,
      passwordHash: await bcrypt.hash(dto.password, SALT_ROUNDS),
    });
    const saved = await this.usersRepository.save(user);
    return this.findOne(saved.userId);
  }

  findAll(): Promise<User[]> {
    return this.usersRepository.find({ order: { userId: 'ASC' } });
  }

  /** Returns the user or null (used by the JWT guard). */
  findById(userId: number): Promise<User | null> {
    return this.usersRepository.findOneBy({ userId });
  }

  async findOne(userId: number): Promise<User> {
    const user = await this.findById(userId);
    if (!user) {
      throw new NotFoundException({
        message: 'User not found.',
        errors: [`No user exists with ID ${userId}.`],
      });
    }
    return user;
  }

  /** Includes passwordHash (normally hidden) so the login can compare it. */
  findByUsernameWithPassword(username: string): Promise<User | null> {
    return this.usersRepository
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .where('user.username = :username', { username })
      .getOne();
  }

  async update(
    userId: number,
    dto: UpdateUserDto,
    currentUserId: number,
  ): Promise<User> {
    const user = await this.findOne(userId);

    if (userId === currentUserId && dto.role && dto.role !== user.role) {
      throw new BadRequestException({
        message: 'Invalid update.',
        errors: ['You cannot change your own role.'],
      });
    }
    if (dto.username && dto.username !== user.username) {
      await this.ensureUsernameIsFree(dto.username);
      user.username = dto.username;
    }
    if (dto.fullName !== undefined) user.fullName = dto.fullName;
    if (dto.role !== undefined) user.role = dto.role;
    if (dto.password !== undefined) {
      user.passwordHash = await bcrypt.hash(dto.password, SALT_ROUNDS);
    }

    await this.usersRepository.save(user);
    return this.findOne(userId);
  }

  async remove(userId: number, currentUserId: number): Promise<void> {
    if (userId === currentUserId) {
      throw new BadRequestException({
        message: 'Invalid delete.',
        errors: ['You cannot delete your own account.'],
      });
    }
    const user = await this.findOne(userId);
    // A user who already recorded sales cannot be deleted (FK RESTRICT -> 409).
    await this.usersRepository.remove(user);
  }

  private async ensureUsernameIsFree(username: string) {
    const exists = await this.usersRepository.existsBy({ username });
    if (exists) {
      throw new ConflictException({
        message: 'Username already taken.',
        errors: [`${username} is already used by another account.`],
      });
    }
  }
}
