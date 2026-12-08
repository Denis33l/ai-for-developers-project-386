import { zErrorResponse, zValidationIssue } from "@app/api-client/zod";

export type ErrorResponse = ReturnType<typeof zErrorResponse.parse>;
export type ValidationIssue = ReturnType<typeof zValidationIssue.parse>;

export const VALIDATION_MESSAGE = "Проверьте заполнение формы";
export const NOT_FOUND_MESSAGE = "Тип встречи не найден";

export function notFoundError(): ErrorResponse {
  return {
    error: {
      code: "not_found",
      message: NOT_FOUND_MESSAGE,
    },
  };
}

export function validationError(details: ValidationIssue[] = []): ErrorResponse {
  return {
    error: {
      code: "validation_error",
      message: VALIDATION_MESSAGE,
      ...(details.length > 0 ? { details } : {}),
    },
  };
}
