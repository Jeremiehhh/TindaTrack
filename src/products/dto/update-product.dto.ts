import { PartialType } from '@nestjs/mapped-types';
import { CreateProductDto } from './create-product.dto.js';

/** Body of PATCH /api/v1/products/:id - send only the fields to change. */
export class UpdateProductDto extends PartialType(CreateProductDto) {}
