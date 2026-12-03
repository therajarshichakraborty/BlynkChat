export type ActionErrorCode =
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "VALIDATION"
  | "CONFLICT"
  | "RATE_LIMITED"
  | "UNAVAILABLE"
  | "INTERNAL";

export type ActionError = {
  code: ActionErrorCode;
  message: string;
  fields?: Record<string, string>;
};

export type ActionResult<T> =
  { ok: true; data: T } | { ok: false; error: ActionError };
