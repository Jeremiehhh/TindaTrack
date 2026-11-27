import { IsNumber, Min } from 'class-validator';

/**
 * Body of PATCH /api/v1/utang/:id - records a payment.
 * amountPaid is the TOTAL paid so far (not just today's payment).
 * Example: owes 120, paid 50 before, pays 70 today -> send 120.
 */
export class UpdateUtangDto {
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  amountPaid: number;
}
