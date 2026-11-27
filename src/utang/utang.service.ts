import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { toSkipTake } from '../common/dto/pagination-query.dto.js';
import { UtangStatus } from '../common/enums/utang-status.enum.js';
import { NotificationsService } from '../notifications/notifications.service.js';
import { QueryUtangDto } from './dto/query-utang.dto.js';
import { UpdateUtangDto } from './dto/update-utang.dto.js';
import { Utang } from './entities/utang.entity.js';

@Injectable()
export class UtangService {
  constructor(
    @InjectRepository(Utang)
    private readonly utangRepository: Repository<Utang>,
    private readonly notifications: NotificationsService,
  ) {}

  findAll(query: QueryUtangDto): Promise<Utang[]> {
    return this.utangRepository.find({
      where: {
        ...(query.status && { status: query.status }),
        ...(query.customerId && { customerId: query.customerId }),
      },
      order: { dueDate: 'ASC', utangId: 'ASC' },
      ...toSkipTake(query),
    });
  }

  async findOne(utangId: number): Promise<Utang> {
    const utang = await this.utangRepository.findOneBy({ utangId });
    if (!utang) throw this.notFound(utangId);
    return utang;
  }

  private notFound(utangId: number) {
    return new NotFoundException({
      message: 'Utang record not found.',
      errors: [`No utang record exists with ID ${utangId}.`],
    });
  }

  /** Records a payment. Status becomes Paid when amountPaid equals amountDue. */
  async recordPayment(utangId: number, dto: UpdateUtangDto): Promise<Utang> {
    const utang = await this.findOne(utangId);

    if (dto.amountPaid > utang.amountDue) {
      throw new BadRequestException({
        message: 'Invalid payment.',
        errors: ['amountPaid is more than amountDue.'],
      });
    }

    utang.amountPaid = dto.amountPaid;
    utang.status =
      dto.amountPaid === utang.amountDue
        ? UtangStatus.Paid
        : UtangStatus.Unpaid;
    return this.utangRepository.save(utang);
  }

  /** Sends an SMS reminder to the customer about the unpaid balance. */
  async sendReminder(utangId: number) {
    const utang = await this.utangRepository.findOne({
      where: { utangId },
      relations: { customer: true },
    });
    if (!utang) throw this.notFound(utangId);
    if (utang.status === UtangStatus.Paid) {
      throw new BadRequestException({
        message: 'Utang is already paid.',
        errors: ['No reminder is needed for a paid utang.'],
      });
    }

    const { customer } = utang;
    const balance = (utang.amountDue - utang.amountPaid).toFixed(2);
    const message =
      `Hi ${customer.customerName}, this is a reminder from the store. ` +
      `Your utang balance is PHP ${balance}, due on ${utang.dueDate}. Salamat po!`;
    this.notifications.sendUtangReminder(customer.phoneNumber, message);

    return {
      utangId: utang.utangId,
      phoneNumber: customer.phoneNumber,
      message,
      sent: true,
    };
  }
}
