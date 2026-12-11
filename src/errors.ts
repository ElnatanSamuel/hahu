/**
 * Machine-readable error codes thrown by `hahu`.
 */
export type HahuErrorCode =
  | 'INVALID_INPUT'
  | 'UNSUPPORTED_NUMERAL'
  | 'MALFORMED_GEEZ_NUMERAL';

/**
 * Typed error class for all `hahu` runtime errors.
 */
export class HahuError extends Error {
  /** Machine-readable error code. */
  public readonly code: HahuErrorCode;

  constructor(code: HahuErrorCode, message: string) {
    super(message);
    this.name = 'HahuError';
    this.code = code;
    Object.setPrototypeOf(this, HahuError.prototype);
  }
}
