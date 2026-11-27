import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Like, Repository } from 'typeorm';
import { toSkipTake } from '../common/dto/pagination-query.dto.js';
import { Sale } from '../sales/entities/sale.entity.js';
import { Utang } from '../utang/entities/utang.entity.js';
import { CreateCustomerDto } from './dto/create-customer.dto.js';
import { QueryCustomerDto } from './dto/query-customer.dto.js';
import { UpdateCustomerDto } from './dto/update-customer.dto.js';
import { Customer } from './entities/customer.entity.js';

@Injectable()
export class CustomersService {
  constructor(
    @InjectRepository(Customer)
    private readonly customersRepository: Repository<Customer>,
  ) {}

  findAll(query: QueryCustomerDto): Promise<Customer[]> {
    return this.customersRepository.find({
      where: query.search ? { customerName: Like(`%${query.search}%`) } : {},
      order: { customerId: 'ASC' },
      ...toSkipTake(query),
    });
  }

  async findOne(customerId: number): Promise<Customer> {
    const customer = await this.customersRepository.findOneBy({ customerId });
    if (!customer) {
      throw new NotFoundException({
        message: 'Customer not found.',
        errors: [`No customer exists with ID ${customerId}.`],
      });
    }
    return customer;
  }

  async create(dto: CreateCustomerDto): Promise<Customer> {
    await this.ensurePhoneIsFree(dto.phoneNumber);
    const customer = this.customersRepository.create(dto);
    return this.customersRepository.save(customer);
  }

  async update(customerId: number, dto: UpdateCustomerDto): Promise<Customer> {
    const customer = await this.findOne(customerId);
    if (dto.phoneNumber && dto.phoneNumber !== customer.phoneNumber) {
      await this.ensurePhoneIsFree(dto.phoneNumber);
    }
    this.customersRepository.merge(customer, dto);
    return this.customersRepository.save(customer);
  }

  async remove(customerId: number): Promise<void> {
    const customer = await this.findOne(customerId);

    // Keep customers that have sales or utang so the history stays correct.
    const hasSales = await this.customersRepository.manager.existsBy(Sale, {
      customerId,
    });
    if (hasSales) {
      throw new ConflictException({
        message: 'Customer is in use.',
        errors: [
          `${customer.customerName} has recorded sales and cannot be deleted.`,
        ],
      });
    }

    await this.customersRepository.remove(customer);
  }

  /** All utang (debt) records of one customer, newest due date first. */
  async findUtang(customerId: number): Promise<Utang[]> {
    await this.findOne(customerId);
    return this.customersRepository.manager.find(Utang, {
      where: { customerId },
      order: { dueDate: 'DESC', utangId: 'DESC' },
    });
  }

  private async ensurePhoneIsFree(phoneNumber: string) {
    const exists = await this.customersRepository.existsBy({ phoneNumber });
    if (exists) {
      throw new ConflictException({
        message: 'Phone number already used.',
        errors: [`${phoneNumber} is already saved.`],
      });
    }
  }
}
