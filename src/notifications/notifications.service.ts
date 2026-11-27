import { Injectable, Logger } from '@nestjs/common';
import { Product } from '../products/entities/product.entity.js';

/**
 * Stand-in for the external Email and SMS services from the Lab 03
 * architecture. In this prototype the messages are written to the server
 * log; a real email/SMS provider can be plugged in here later without
 * changing the rest of the code.
 */
@Injectable()
export class NotificationsService {
  private readonly logger = new Logger('Notifications');

  /** Email to the owner when products reach their reorder level. */
  sendLowStockAlert(products: Product[]) {
    if (products.length === 0) return;
    const list = products
      .map((p) => `${p.productName} (${p.stockQty} left)`)
      .join(', ');
    this.logger.warn(`[EMAIL to Owner] Low stock alert: ${list}`);
  }

  /** SMS to a customer about an unpaid utang. */
  sendUtangReminder(phoneNumber: string, message: string) {
    this.logger.warn(`[SMS to ${phoneNumber}] ${message}`);
  }
}
