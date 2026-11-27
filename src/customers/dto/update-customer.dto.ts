import { PartialType } from '@nestjs/mapped-types';
import { CreateCustomerDto } from './create-customer.dto.js';

/** Body of PATCH /api/v1/customers/:id - send only the fields to change. */
export class UpdateCustomerDto extends PartialType(CreateCustomerDto) {}
