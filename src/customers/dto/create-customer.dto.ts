import { IsNotEmpty, IsString, Matches, MaxLength } from 'class-validator';

/** Body of POST /api/v1/customers */
export class CreateCustomerDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  customerName: string;

  /** Philippine mobile number used for SMS reminders, e.g. 09123456789. */
  @IsString()
  @Matches(/^09\d{9}$/, {
    message: 'phoneNumber must be 11 digits and start with 09',
  })
  phoneNumber: string;
}
