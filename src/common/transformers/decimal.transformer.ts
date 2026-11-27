import { ValueTransformer } from 'typeorm';

/**
 * MySQL returns DECIMAL columns as strings (e.g. "15.00") to avoid
 * precision loss. This transformer converts them to numbers so the
 * JSON responses match the API design (e.g. "price": 15).
 */
export const DecimalTransformer: ValueTransformer = {
  to: (value?: number | null) => value,
  from: (value?: string | null) =>
    value === null || value === undefined ? value : Number(value),
};
