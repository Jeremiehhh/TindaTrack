import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { toSkipTake } from '../common/dto/pagination-query.dto.js';
import { SaleItem } from '../sales/entities/sale-item.entity.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { QueryProductDto } from './dto/query-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { Product } from './entities/product.entity.js';

/** Business logic for products. Talks to MySQL through the Product repository. */
@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productsRepository: Repository<Product>,
  ) {}

  findAll(query: QueryProductDto): Promise<Product[]> {
    const qb = this.productsRepository
      .createQueryBuilder('product')
      .orderBy('product.productId', 'ASC');

    if (query.lowStock === true) {
      qb.where('product.stockQty <= product.reorderLevel');
    } else if (query.lowStock === false) {
      qb.where('product.stockQty > product.reorderLevel');
    }

    const { skip, take } = toSkipTake(query);
    if (take) qb.skip(skip).take(take);

    return qb.getMany();
  }

  async findOne(productId: number): Promise<Product> {
    const product = await this.productsRepository.findOneBy({ productId });
    if (!product) {
      throw new NotFoundException({
        message: 'Product not found.',
        errors: [`No product exists with ID ${productId}.`],
      });
    }
    return product;
  }

  async create(dto: CreateProductDto): Promise<Product> {
    await this.ensureNameIsFree(dto.productName);
    const product = this.productsRepository.create(dto);
    return this.productsRepository.save(product);
  }

  /** PATCH: only the fields that were sent are changed. */
  async update(productId: number, dto: UpdateProductDto): Promise<Product> {
    const product = await this.findOne(productId);
    if (dto.productName && dto.productName !== product.productName) {
      await this.ensureNameIsFree(dto.productName);
    }
    this.productsRepository.merge(product, dto);
    return this.productsRepository.save(product);
  }

  async remove(productId: number): Promise<void> {
    const product = await this.findOne(productId);

    // Products that were already sold stay, so past sales keep their items.
    const usedInSales = await this.productsRepository.manager.existsBy(
      SaleItem,
      { productId },
    );
    if (usedInSales) {
      throw new ConflictException({
        message: 'Product is in use.',
        errors: [
          `${product.productName} appears in recorded sales and cannot be deleted.`,
        ],
      });
    }

    await this.productsRepository.remove(product);
  }

  private async ensureNameIsFree(productName: string) {
    const exists = await this.productsRepository.existsBy({ productName });
    if (exists) {
      throw new ConflictException({
        message: 'Product already exists.',
        errors: [`${productName} is already saved.`],
      });
    }
  }
}
