// utils/ensureNotExists.ts
import { StatusFullError } from "../error/StatusFullError";
import { httpStatus } from "../interface/httpStatus";

export function ensureNotExists<T>(
  data: T | null | undefined,
  message = "Resource already exists",
  statusCode = httpStatus.CONFLICT
): asserts data is null | undefined {
  if (data) {
    throw new StatusFullError(false, 'CONFLICT', statusCode, message);
  }
}
